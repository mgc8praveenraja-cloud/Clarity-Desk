import { useState, useEffect } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import type { CompanyProfile, CompanyPreset } from '../types/support';

interface CompanyProfileViewProps {
  company: CompanyProfile;
  presets: CompanyPreset[];
  onSaveCompany: (updated: CompanyProfile) => void;
  onSelectPreset: (presetId: string) => void;
}

export function CompanyProfileView({
  company,
  presets,
  onSaveCompany,
  onSelectPreset,
}: CompanyProfileViewProps) {
  const [form, setForm] = useState<CompanyProfile>(company);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(company);
  }, [company]);

  const handleChange = (field: keyof CompanyProfile, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSavedNotice(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.overview.trim() || !form.supportEmail.trim()) return;
    onSaveCompany({
      ...form,
      name: form.name.trim(),
      overview: form.overview.trim(),
      supportEmail: form.supportEmail.trim(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Preset Switcher */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Sample Company Profiles</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Load a complete sample company and FAQ set, or customize the fields below for your own business.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  company.id === preset.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Editable Company Information Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-6"
      >
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Company Information & Policies
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Every detail below is used directly to ground the AI customer support chatbox.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Company Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Industry
            </label>
            <input
              type="text"
              value={form.industry}
              onChange={(e) => handleChange('industry', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => handleChange('tagline', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Company Overview
          </label>
          <textarea
            rows={3}
            required
            value={form.overview}
            onChange={(e) => handleChange('overview', e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Support Email
            </label>
            <input
              type="email"
              required
              value={form.supportEmail}
              onChange={(e) => handleChange('supportEmail', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Support Phone
            </label>
            <input
              type="text"
              value={form.supportPhone}
              onChange={(e) => handleChange('supportPhone', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Support Hours
            </label>
            <input
              type="text"
              value={form.supportHours}
              onChange={(e) => handleChange('supportHours', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Website
            </label>
            <input
              type="text"
              value={form.website}
              onChange={(e) => handleChange('website', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Return / Refund Policy
            </label>
            <textarea
              rows={3}
              value={form.returnPolicy}
              onChange={(e) => handleChange('returnPolicy', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Shipping / Service Policy
            </label>
            <textarea
              rows={3}
              value={form.shippingOrServicePolicy}
              onChange={(e) => handleChange('shippingOrServicePolicy', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Assistant Tone & Voice
            </label>
            <input
              type="text"
              value={form.brandTone}
              onChange={(e) => handleChange('brandTone', e.target.value)}
              placeholder="Warm, concise, helpful"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Chatbox Welcome Greeting
            </label>
            <input
              type="text"
              value={form.welcomeMessage}
              onChange={(e) => handleChange('welcomeMessage', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div className="text-xs text-emerald-700 font-medium">
            {savedNotice ? 'Company profile saved and synced to the chatbox.' : ''}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setForm(company)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Revert
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              <Check className="h-3.5 w-3.5" />
              Save Company Info
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
