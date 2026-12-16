import { useState } from 'react';
import { X, Loader2, Check } from 'lucide-react';

interface ExtractedFaq {
  category: string;
  question: string;
  answer: string;
  selected: boolean;
}

interface ImportFaqsModalProps {
  isOpen: boolean;
  companyName: string;
  onClose: () => void;
  onImport: (items: Array<{ category: string; question: string; answer: string }>) => void;
}

export function ImportFaqsModal({
  isOpen,
  companyName,
  onClose,
  onImport,
}: ImportFaqsModalProps) {
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [extracted, setExtracted] = useState<ExtractedFaq[]>([]);

  if (!isOpen) return null;

  const handleExtract = async () => {
    if (rawText.trim().length < 20) {
      setError('Paste at least a short paragraph of company help text or policies.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/support/extract-faqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText, companyName }),
      });
      const data = (await response.json()) as {
        faqs?: Array<{ category: string; question: string; answer: string }>;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || 'Failed to extract FAQs.');
      }
      const list = (data.faqs || []).map((item) => ({ ...item, selected: true }));
      if (list.length === 0) {
        setError('No clear FAQ pairs were detected in the provided text.');
      }
      setExtracted(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to extract FAQs.');
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (idx: number) => {
    setExtracted((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, selected: !item.selected } : item))
    );
  };

  const handleConfirmImport = () => {
    const chosen = extracted
      .filter((item) => item.selected)
      .map(({ category, question, answer }) => ({ category, question, answer }));
    if (chosen.length === 0) return;
    onImport(chosen);
    setRawText('');
    setExtracted([]);
    setError('');
    onClose();
  };

  const selectedCount = extracted.filter((x) => x.selected).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-faqs-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="import-faqs-title" className="text-base font-semibold text-slate-900">
              Import FAQs from Company Documentation
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Paste help center notes, shipping terms, or product policies to generate structured Q&A entries.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {extracted.length === 0 ? (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Company Policy or Help Text
              </label>
              <textarea
                rows={8}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste shipping rules, return windows, warranty coverage, pricing tiers, or onboarding notes..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-600 tabular-nums">
                  {selectedCount} of {extracted.length} extracted entries selected
                </p>
                <button
                  type="button"
                  onClick={() => setExtracted([])}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  Paste different text
                </button>
              </div>
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                {extracted.map((item, idx) => (
                  <label
                    key={idx}
                    className="flex cursor-pointer items-start gap-3 p-4 hover:bg-slate-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={item.selected}
                      onChange={() => toggleItem(idx)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-xs text-slate-500">{item.category}</div>
                      <div className="text-sm font-medium text-slate-900">{item.question}</div>
                      <div className="text-xs leading-relaxed text-slate-600">{item.answer}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          {extracted.length === 0 ? (
            <button
              type="button"
              onClick={handleExtract}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? 'Extracting FAQs...' : 'Extract FAQs'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirmImport}
              disabled={selectedCount === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Check className="h-4 w-4" />
              Add {selectedCount} {selectedCount === 1 ? 'FAQ' : 'FAQs'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
