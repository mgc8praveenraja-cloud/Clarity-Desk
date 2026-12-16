import { useState, useEffect, useCallback } from 'react';
import {
  MessageSquare,
  BookOpen,
  Building2,
  Inbox,
  Menu,
  X,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { COMPANY_PRESETS } from './data/presets';
import type {
  WorkspaceTab,
  CompanyProfile,
  FaqItem,
  ChatMessage,
  SupportTicket,
} from './types/support';
import { SupportChatView } from './components/SupportChatView';
import { FaqManagerView } from './components/FaqManagerView';
import { CompanyProfileView } from './components/CompanyProfileView';
import { TicketsView } from './components/TicketsView';
import { TicketModal } from './components/TicketModal';
import { ImportFaqsModal } from './components/ImportFaqsModal';

const STORAGE_KEYS = {
  company: 'clarity_desk_company_v2',
  faqs: 'clarity_desk_faqs_v2',
  messages: 'clarity_desk_messages_v2',
  tickets: 'clarity_desk_tickets_v2',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const defaultPreset = COMPANY_PRESETS[0];

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('chat');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [company, setCompany] = useState<CompanyProfile>(() =>
    loadFromStorage(STORAGE_KEYS.company, defaultPreset.company)
  );
  const [faqs, setFaqs] = useState<FaqItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.faqs, defaultPreset.faqs)
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadFromStorage(STORAGE_KEYS.messages, [])
  );
  const [tickets, setTickets] = useState<SupportTicket[]>(() =>
    loadFromStorage(STORAGE_KEYS.tickets, [])
  );

  const [isStreaming, setIsStreaming] = useState(false);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketInitialQuestion, setTicketInitialQuestion] = useState<string | undefined>(undefined);
  const [importModalOpen, setImportModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.company, JSON.stringify(company));
  }, [company]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.faqs, JSON.stringify(faqs));
  }, [faqs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tickets, JSON.stringify(tickets));
  }, [tickets]);

  const handleSelectPreset = (presetId: string) => {
    const found = COMPANY_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setCompany(found.company);
    setFaqs(found.faqs);
    setMessages([]);
  };

  const handleSendMessage = useCallback(
    async (rawQuestion: string) => {
      const question = rawQuestion.trim();
      if (!question || isStreaming) return;

      const userMsg: ChatMessage = {
        id: `usr-${Date.now()}`,
        role: 'user',
        content: question,
        timestamp: formatTimeNow(),
      };

      const assistantId = `ast-${Date.now() + 1}`;
      const assistantPlaceholder: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        timestamp: formatTimeNow(),
      };

      const priorHistory = messages
        .filter((m) => !m.error && m.content.trim())
        .map((m) => ({ role: m.role, content: m.content }));

      setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
      setIsStreaming(true);

      try {
        const response = await fetch('/api/support/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question,
            company,
            faqs,
            history: priorHistory,
          }),
        });

        if (!response.ok) {
          const errBody = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(errBody.error || `Request failed with status ${response.status}`);
        }

        if (!response.body) {
          throw new Error('Streaming response body unavailable.');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let sseBuffer = '';

        const processEventBlock = (block: string) => {
          const lines = block.split('\n');
          let eventType = 'message';
          let dataStr = '';
          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventType = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataStr += line.slice(5).trim();
            }
          }
          if (!dataStr) return;

          const payload = JSON.parse(dataStr) as {
            text?: string;
            citedFaqIds?: string[];
            needsEscalation?: boolean;
            suggestedFollowUps?: string[];
            error?: string;
          };

          if (eventType === 'delta' && payload.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: m.content + payload.text } : m
              )
            );
          } else if (eventType === 'meta') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      citedFaqIds: payload.citedFaqIds || [],
                      needsEscalation: Boolean(payload.needsEscalation),
                      suggestedFollowUps: payload.suggestedFollowUps || [],
                    }
                  : m
              )
            );
          } else if (eventType === 'error') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, error: payload.error || 'Unable to generate answer.' }
                  : m
              )
            );
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          sseBuffer += decoder.decode(value, { stream: true });
          const blocks = sseBuffer.split('\n\n');
          sseBuffer = blocks.pop() || '';
          for (const block of blocks) {
            if (block.trim()) processEventBlock(block);
          }
        }
        if (sseBuffer.trim()) {
          processEventBlock(sseBuffer);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to reach the support server.';
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, error: message } : m))
        );
      } finally {
        setIsStreaming(false);
      }
    },
    [company, faqs, isStreaming, messages]
  );

  const handleFeedback = (messageId: string, feedback: 'helpful' | 'unhelpful') => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? { ...m, feedback: m.feedback === feedback ? null : feedback }
          : m
      )
    );
  };

  const handleAddFaq = (item: {
    category: string;
    question: string;
    answer: string;
    active: boolean;
  }) => {
    const newFaq: FaqItem = {
      id: `faq-${Date.now()}`,
      category: item.category,
      question: item.question,
      answer: item.answer,
      active: item.active,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setFaqs((prev) => [newFaq, ...prev]);
  };

  const handleImportFaqs = (
    items: Array<{ category: string; question: string; answer: string }>
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const created: FaqItem[] = items.map((item, idx) => ({
      id: `faq-${Date.now()}-${idx}`,
      category: item.category,
      question: item.question,
      answer: item.answer,
      active: true,
      updatedAt: today,
    }));
    setFaqs((prev) => [...created, ...prev]);
  };

  const handleUpdateFaq = (id: string, patch: Partial<FaqItem>) => {
    setFaqs((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const handleDeleteFaq = (id: string) => {
    setFaqs((prev) => prev.filter((f) => f.id !== id));
  };

  const handleTestQuestion = (question: string) => {
    setActiveTab('chat');
    handleSendMessage(question);
  };

  const handleOpenTicketModal = (question?: string) => {
    setTicketInitialQuestion(question);
    setTicketModalOpen(true);
  };

  const handleCreateTicket = (payload: {
    customerName: string;
    customerEmail: string;
    subject: string;
    details: string;
    relatedQuestion?: string;
  }) => {
    const newTicket: SupportTicket = {
      id: `TKT-${String(1040 + tickets.length + 1)}`,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      subject: payload.subject,
      details: payload.details,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
      relatedQuestion: payload.relatedQuestion,
    };
    setTickets((prev) => [newTicket, ...prev]);
  };

  const handleUpdateTicketStatus = (id: string, status: SupportTicket['status']) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const handleDeleteTicket = (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
  };

  const openTicketCount = tickets.filter((t) => t.status !== 'Resolved').length;
  const activeFaqCount = faqs.filter((f) => f.active).length;

  const pageLabel =
    activeTab === 'chat'
      ? 'Live Customer Chatbox'
      : activeTab === 'faqs'
      ? 'FAQ Knowledge Base'
      : activeTab === 'company'
      ? 'Company Profile'
      : 'Escalated Tickets';

  const navItems: Array<{
    id: WorkspaceTab;
    label: string;
    icon: typeof MessageSquare;
    count?: number;
  }> = [
    { id: 'chat', label: 'Live Chatbox', icon: MessageSquare },
    { id: 'faqs', label: 'FAQ Knowledge Base', icon: BookOpen, count: activeFaqCount },
    { id: 'company', label: 'Company Profile', icon: Building2 },
    { id: 'tickets', label: 'Escalated Tickets', icon: Inbox, count: openTicketCount },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:border-r md:border-slate-200 md:bg-white shrink-0">
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Clarity Desk
          </span>
        </div>

        <div className="p-4 border-b border-slate-200">
          <label
            htmlFor="company-preset-select"
            className="block text-[11px] font-medium text-slate-500 mb-1.5"
          >
            Active Company
          </label>
          <select
            id="company-preset-select"
            value={COMPANY_PRESETS.some((p) => p.id === company.id) ? company.id : 'custom'}
            onChange={(e) => handleSelectPreset(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            {COMPANY_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
            {!COMPANY_PRESETS.some((p) => p.id === company.id) && (
              <option value="custom">{company.name}</option>
            )}
          </select>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 text-xs text-slate-500">
          <div className="font-medium text-slate-700 truncate">{company.name}</div>
          <div className="mt-0.5 truncate">{company.supportEmail}</div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-white border-r border-slate-200">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5">
              <span className="font-display text-base font-bold text-slate-900">
                Clarity Desk
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 border-b border-slate-200">
              <label className="block text-[11px] font-medium text-slate-500 mb-1.5">
                Active Company
              </label>
              <select
                value={COMPANY_PRESETS.some((p) => p.id === company.id) ? company.id : 'custom'}
                onChange={(e) => {
                  handleSelectPreset(e.target.value);
                  setMobileNavOpen(false);
                }}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-900"
              >
                {COMPANY_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && (
                      <span className="font-mono text-xs tabular-nums">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract */}
        <header className="flex h-16 items-center justify-between gap-6 border-b border-slate-200 bg-white px-4 sm:px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="font-medium text-slate-500 hidden sm:inline truncate">
                {company.name}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-slate-900 truncate">{pageLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeTab === 'chat' ? (
              <button
                type="button"
                onClick={() => setMessages([])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                New Chat
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Open Chatbox
              </button>
            )}
            {activeTab === 'chat' && (
              <button
                type="button"
                onClick={() => setActiveTab('faqs')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Manage FAQs
              </button>
            )}
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {activeTab === 'chat' && (
            <SupportChatView
              company={company}
              faqs={faqs}
              messages={messages}
              isStreaming={isStreaming}
              onSendMessage={handleSendMessage}
              onResetChat={() => setMessages([])}
              onFeedback={handleFeedback}
              onOpenTicketModal={handleOpenTicketModal}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'faqs' && (
            <FaqManagerView
              faqs={faqs}
              onAddFaq={handleAddFaq}
              onUpdateFaq={handleUpdateFaq}
              onDeleteFaq={handleDeleteFaq}
              onOpenImportModal={() => setImportModalOpen(true)}
              onTestQuestion={handleTestQuestion}
            />
          )}

          {activeTab === 'company' && (
            <CompanyProfileView
              company={company}
              presets={COMPANY_PRESETS}
              onSaveCompany={setCompany}
              onSelectPreset={handleSelectPreset}
            />
          )}

          {activeTab === 'tickets' && (
            <TicketsView
              company={company}
              tickets={tickets}
              onOpenNewTicket={() => handleOpenTicketModal()}
              onUpdateStatus={handleUpdateTicketStatus}
              onDeleteTicket={handleDeleteTicket}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <TicketModal
        isOpen={ticketModalOpen}
        companyName={company.name}
        supportEmail={company.supportEmail}
        initialQuestion={ticketInitialQuestion}
        onClose={() => setTicketModalOpen(false)}
        onSubmit={handleCreateTicket}
      />

      <ImportFaqsModal
        isOpen={importModalOpen}
        companyName={company.name}
        onClose={() => setImportModalOpen(false)}
        onImport={handleImportFaqs}
      />
    </div>
  );
}
