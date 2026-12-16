import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  FileText,
  Pencil,
  Trash2,
  ArrowUpRight,
  Check,
  X,
} from 'lucide-react';
import type { FaqItem } from '../types/support';

interface FaqManagerViewProps {
  faqs: FaqItem[];
  onAddFaq: (item: { category: string; question: string; answer: string; active: boolean }) => void;
  onUpdateFaq: (id: string, patch: Partial<FaqItem>) => void;
  onDeleteFaq: (id: string) => void;
  onOpenImportModal: () => void;
  onTestQuestion: (question: string) => void;
}

export function FaqManagerView({
  faqs,
  onAddFaq,
  onUpdateFaq,
  onDeleteFaq,
  onOpenImportModal,
  onTestQuestion,
}: FaqManagerViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formCategory, setFormCategory] = useState('General');
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [formActive, setFormActive] = useState(true);
  const [formError, setFormError] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const f of faqs) {
      if (f.category.trim()) set.add(f.category.trim());
    }
    return ['All', ...Array.from(set).sort()];
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((f) => {
      const catMatch = selectedCategory === 'All' || f.category === selectedCategory;
      const queryMatch =
        !q ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [faqs, selectedCategory, search]);

  const startCreate = () => {
    setEditingId(null);
    setFormCategory('General');
    setFormQuestion('');
    setFormAnswer('');
    setFormActive(true);
    setFormError('');
    setIsCreating(true);
  };

  const startEdit = (faq: FaqItem) => {
    setIsCreating(false);
    setEditingId(faq.id);
    setFormCategory(faq.category);
    setFormQuestion(faq.question);
    setFormAnswer(faq.answer);
    setFormActive(faq.active);
    setFormError('');
  };

  const cancelForm = () => {
    setIsCreating(false);
    setEditingId(null);
    setFormError('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCategory.trim() || !formQuestion.trim() || !formAnswer.trim()) {
      setFormError('Category, question, and answer are all required.');
      return;
    }
    if (editingId) {
      onUpdateFaq(editingId, {
        category: formCategory.trim(),
        question: formQuestion.trim(),
        answer: formAnswer.trim(),
        active: formActive,
        updatedAt: new Date().toISOString().slice(0, 10),
      });
      setEditingId(null);
    } else {
      onAddFaq({
        category: formCategory.trim(),
        question: formQuestion.trim(),
        answer: formAnswer.trim(),
        active: formActive,
      });
      setIsCreating(false);
    }
    setFormError('');
  };

  const activeCount = faqs.filter((f) => f.active).length;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">FAQ Knowledge Base</h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {activeCount} active · {faqs.length} total entries used automatically by the chatbox
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenImportModal}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <FileText className="h-3.5 w-3.5 text-slate-500" />
            Import from Text
          </button>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add FAQ
          </button>
        </div>
      </div>

      {/* Add / Edit Drawer */}
      {(isCreating || editingId) && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {editingId ? 'Edit FAQ Entry' : 'New FAQ Entry'}
            </h3>
            <button
              type="button"
              onClick={cancelForm}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Cancel editing"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Category
              </label>
              <input
                type="text"
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                placeholder="Shipping, Returns, Billing..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Customer Question
              </label>
              <input
                type="text"
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
                placeholder="How long does express shipping take?"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Official Answer
            </label>
            <textarea
              rows={4}
              value={formAnswer}
              onChange={(e) => setFormAnswer(e.target.value)}
              placeholder="Write the exact policy, timeline, or troubleshooting steps..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formActive}
                onChange={(e) => setFormActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              Active in customer chatbox
            </label>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={cancelForm}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
              >
                <Check className="h-3.5 w-3.5" />
                Save FAQ
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Search & Category Filter Tabs */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === category
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions or answers..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* FAQ List */}
        {filteredFaqs.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm font-medium text-slate-900">
              {faqs.length === 0 ? 'No FAQs added yet' : 'No matching FAQ entries'}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Add your company’s most common questions or paste policy text so the AI chatbox can answer customers accurately.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={startCreate}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Add First FAQ
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredFaqs.map((faq) => (
              <div
                key={faq.id}
                className="flex flex-col gap-4 p-5 hover:bg-slate-50/60 transition-colors sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{faq.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">Updated {faq.updatedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className={faq.active ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
                      {faq.active ? 'Active' : 'Draft'}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {faq.question}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 max-w-3xl">
                    {faq.answer}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTestQuestion(faq.question)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    Test in Chat
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateFaq(faq.id, { active: !faq.active })}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    {faq.active ? 'Pause' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(faq)}
                    aria-label={`Edit ${faq.question}`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteFaq(faq.id)}
                    aria-label={`Delete ${faq.question}`}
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
