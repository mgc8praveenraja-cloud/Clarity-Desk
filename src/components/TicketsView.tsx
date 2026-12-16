import { useState, useMemo } from 'react';
import { Plus, Trash2, User } from 'lucide-react';
import type { CompanyProfile, SupportTicket } from '../types/support';

interface TicketsViewProps {
  company: CompanyProfile;
  tickets: SupportTicket[];
  onOpenNewTicket: () => void;
  onUpdateStatus: (id: string, status: SupportTicket['status']) => void;
  onDeleteTicket: (id: string) => void;
}

export function TicketsView({
  company,
  tickets,
  onOpenNewTicket,
  onUpdateStatus,
  onDeleteTicket,
}: TicketsViewProps) {
  const [filter, setFilter] = useState<'All' | SupportTicket['status']>('All');
  const [avatarFailed, setAvatarFailed] = useState(false);

  const filtered = useMemo(() => {
    if (filter === 'All') return tickets;
    return tickets.filter((t) => t.status === filter);
  }, [tickets, filter]);

  return (
    <div className="space-y-6">
      {/* Human Support Team Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {!avatarFailed ? (
            <img
              src="/src/assets/images/support_lead_avatar_1797395669012.jpg"
              alt="Customer Support Team Lead"
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-12 w-12 rounded-full object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-600 shrink-0">
              <User className="h-5 w-5" />
            </div>
          )}
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Escalated Support Tickets
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Questions escalated from the {company.name} chatbox route to {company.supportEmail} ({company.supportHours}).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenNewTicket}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          New Support Ticket
        </button>
      </div>

      {/* Filter & List */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['All', 'Open', 'In Review', 'Resolved'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === status
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500 tabular-nums">
            Showing {filtered.length} of {tickets.length} tickets
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2.5">
            <p className="text-sm font-medium text-slate-900">
              {tickets.length === 0 ? 'No escalated tickets yet' : 'No tickets in this status'}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              When a customer asks a question not covered by your FAQs or clicks Contact Human in the chatbox, their ticket appears here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filtered.map((ticket) => (
              <div
                key={ticket.id}
                className="flex flex-col gap-4 p-5 hover:bg-slate-50/50 transition-colors sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums text-slate-700">{ticket.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ticket.customerName} ({ticket.customerEmail})</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{ticket.createdAt}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{ticket.subject}</h3>
                  <p className="text-xs leading-relaxed text-slate-600 whitespace-pre-line">
                    {ticket.details}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Ticket status for ${ticket.subject}`}
                    value={ticket.status}
                    onChange={(e) =>
                      onUpdateStatus(ticket.id, e.target.value as SupportTicket['status'])
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="Open">Open</option>
                    <option value="In Review">In Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onDeleteTicket(ticket.id)}
                    aria-label={`Delete ticket ${ticket.id}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
