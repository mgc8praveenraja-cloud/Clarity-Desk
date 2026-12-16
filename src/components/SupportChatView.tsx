import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Send,
  RotateCcw,
  Search,
  ThumbsUp,
  ThumbsDown,
  ArrowUpRight,
  LifeBuoy,
  BookOpen,
  ChevronDown,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import type { ChatMessage, CompanyProfile, FaqItem } from '../types/support';
import { MessageContent } from './MessageContent';

interface SupportChatViewProps {
  company: CompanyProfile;
  faqs: FaqItem[];
  messages: ChatMessage[];
  isStreaming: boolean;
  onSendMessage: (question: string) => void;
  onResetChat: () => void;
  onFeedback: (messageId: string, feedback: 'helpful' | 'unhelpful') => void;
  onOpenTicketModal: (question?: string) => void;
  onNavigateTab: (tab: 'faqs' | 'company') => void;
}

export function SupportChatView({
  company,
  faqs,
  messages,
  isStreaming,
  onSendMessage,
  onResetChat,
  onFeedback,
  onOpenTicketModal,
  onNavigateTab,
}: SupportChatViewProps) {
  const [input, setInput] = useState('');
  const [faqQuery, setFaqQuery] = useState('');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeFaqs = useMemo(() => faqs.filter((f) => f.active), [faqs]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return activeFaqs;
    return activeFaqs.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [activeFaqs, faqQuery]);

  const latestCitedIds = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.role === 'assistant' && m.citedFaqIds && m.citedFaqIds.length > 0) {
        return new Set(m.citedFaqIds);
      }
    }
    return new Set<string>();
  }, [messages]);

  const suggestedQuestions = useMemo(() => {
    return activeFaqs.slice(0, 4).map((f) => f.question);
  }, [activeFaqs]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const submitCurrentInput = () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setInput('');
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitCurrentInput();
    }
  };

  const faqById = useMemo(() => {
    const map = new Map<string, FaqItem>();
    for (const f of faqs) map.set(f.id, f);
    return map;
  }, [faqs]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-stretch h-full">
      {/* Primary Interactive Customer Support Chatbox */}
      <section
        aria-label="Customer Support Chatbox"
        className="flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden min-h-[600px] lg:h-[calc(100vh-128px)]"
      >
        {/* Chatbox Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 truncate">
              {company.name} Support
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 truncate">
              {company.supportHours} · {company.supportEmail}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenTicketModal()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <LifeBuoy className="h-3.5 w-3.5 text-slate-500" />
              Contact Human
            </button>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onResetChat}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                Reset Chat
              </button>
            )}
          </div>
        </div>

        {/* Messages Viewport */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 bg-slate-50/40">
          {/* Welcome Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">
              {company.name} · Automated Help Desk
            </div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-800">
              {company.welcomeMessage}
            </p>

            {messages.length === 0 && suggestedQuestions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="text-xs font-medium text-slate-500 mb-2.5">
                  Common customer questions
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {suggestedQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onSendMessage(q)}
                      disabled={isStreaming}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 hover:text-slate-900 transition-colors"
                    >
                      <span className="line-clamp-2">{q}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Conversation History */}
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            const citedItems = (msg.citedFaqIds || [])
              .map((id) => faqById.get(id))
              .filter((item): item is FaqItem => Boolean(item));
            const isLastAssistant =
              !isUser && index === messages.length - 1;
            const prevUserMsg =
              index > 0 && messages[index - 1].role === 'user'
                ? messages[index - 1].content
                : undefined;

            if (isUser) {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[82%] rounded-xl bg-slate-900 px-4 py-3 text-white">
                    <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </p>
                    <div className="mt-1.5 text-right text-[11px] text-slate-400 font-mono tabular-nums">
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex justify-start">
                <div className="w-full max-w-[88%] rounded-xl border border-slate-200 bg-white px-5 py-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{company.name} Assistant</span>
                    <span className="font-mono tabular-nums text-[11px]">{msg.timestamp}</span>
                  </div>

                  {msg.error ? (
                    <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <div>{msg.error}</div>
                    </div>
                  ) : msg.content ? (
                    <MessageContent content={msg.content} />
                  ) : (
                    <div className="py-1 text-sm text-slate-500">
                      Checking {company.name} FAQs...
                    </div>
                  )}

                  {/* Cited FAQ Sources */}
                  {citedItems.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-100">
                      <div className="text-xs font-medium text-slate-500 mb-1.5">
                        Answered using
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                        {citedItems.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setExpandedFaqId(item.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline text-left"
                          >
                            <BookOpen className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {item.category}: {item.question}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Escalation Suggestion */}
                  {msg.needsEscalation && !isStreaming && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5">
                      <span className="text-xs text-amber-900">
                        Need help beyond our published FAQs? Our support team can review your request directly.
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenTicketModal(prevUserMsg)}
                        className="rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-800 whitespace-nowrap shrink-0"
                      >
                        Open Support Ticket
                      </button>
                    </div>
                  )}

                  {/* Follow-ups & Feedback */}
                  {!msg.error && msg.content && !(isStreaming && isLastAssistant) && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <div className="flex flex-wrap items-center gap-2">
                        {isLastAssistant &&
                          msg.suggestedFollowUps &&
                          msg.suggestedFollowUps.map((followUp, fIdx) => (
                            <button
                              key={fIdx}
                              type="button"
                              onClick={() => onSendMessage(followUp)}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-slate-900 transition-colors"
                            >
                              {followUp}
                            </button>
                          ))}
                      </div>

                      <div className="flex items-center gap-1 ml-auto">
                        <button
                          type="button"
                          onClick={() => onFeedback(msg.id, 'helpful')}
                          aria-label="Mark answer helpful"
                          className={`rounded-md p-1.5 transition-colors ${
                            msg.feedback === 'helpful'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onFeedback(msg.id, 'unhelpful')}
                          aria-label="Mark answer not helpful"
                          className={`rounded-md p-1.5 transition-colors ${
                            msg.feedback === 'unhelpful'
                              ? 'bg-red-50 text-red-700'
                              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                          }`}
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Composer */}
        <div className="border-t border-slate-200 bg-white px-5 py-4">
          <div className="flex items-end gap-3">
            <textarea
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask ${company.name} about pricing, GST, setup, or policies...`}
              className="flex-1 resize-none rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={submitCurrentInput}
              disabled={!input.trim() || isStreaming}
              className="inline-flex h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap shrink-0 transition-colors"
            >
              <Send className="h-4 w-4" />
              {isStreaming ? 'Answering...' : 'Send'}
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Press Enter to send · Shift+Enter for new line</span>
            <span className="tabular-nums">
              {activeFaqs.length} active {activeFaqs.length === 1 ? 'FAQ' : 'FAQs'} loaded
            </span>
          </div>
        </div>
      </section>

      {/* Right Context Drawer: Company Info & Grounded FAQ Reference */}
      <aside
        aria-label="Active Company Knowledge Context"
        className="flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden lg:h-[calc(100vh-128px)]"
      >
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">Knowledge Context</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('company')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
            >
              Edit Company
            </button>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-3">
            {company.overview}
          </p>
          <div className="mt-2.5 text-xs text-slate-500">
            <span>{company.industry}</span>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{activeFaqs.length} active FAQs</span>
          </div>
        </div>

        <div className="border-b border-slate-200 px-5 py-3 bg-slate-50/60">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Filter company FAQs..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredFaqs.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <p className="text-xs text-slate-500">
                {activeFaqs.length === 0
                  ? 'No active FAQs are enabled yet.'
                  : 'No FAQs match your filter.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('faqs')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                Manage FAQs
              </button>
            </div>
          ) : (
            filteredFaqs.map((faq) => {
              const isExpanded = expandedFaqId === faq.id;
              const isCited = latestCitedIds.has(faq.id);
              return (
                <div
                  key={faq.id}
                  className={`px-5 py-3.5 transition-colors ${
                    isCited ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaqId(isExpanded ? null : faq.id)}
                    className="flex w-full items-start justify-between gap-2 text-left"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-medium text-slate-500">
                        {faq.category}
                        {isCited && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-blue-700">Cited in last reply</span>
                          </>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-slate-900 leading-snug">
                        {faq.question}
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="mt-2.5 space-y-2.5">
                      <p className="text-xs leading-relaxed text-slate-600">
                        {faq.answer}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSendMessage(faq.question)}
                        disabled={isStreaming}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                      >
                        Test this question in chat
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-slate-200 px-5 py-3 bg-slate-50/60 flex items-center justify-between">
          <span className="text-xs text-slate-500">Need to add a new answer?</span>
          <button
            type="button"
            onClick={() => onNavigateTab('faqs')}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
          >
            Open FAQ Manager
          </button>
        </div>
      </aside>
    </div>
  );
}
