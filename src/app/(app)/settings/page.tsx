'use client';

import { useState } from 'react';
import { Save, Globe2, Bot, Bell, KeyRound } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export default function SettingsPage() {
  const { t } = useI18n();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    website: '',
    email: '',
    language: 'English',
    timezone: 'UTC+08:00 (Beijing)',
    notifyFollowup: true,
    notifyReply: true,
    notifyReport: false,
    aiAutoApprove: false,
    apiKey: '',
  });

  const save = () => {
    localStorage.setItem('agc_settings', JSON.stringify(form));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inputCls =
    'w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Globe2 className="h-4 w-4 text-blue-700" />
          <h3 className="text-sm font-semibold text-slate-800">{t.settings.company}</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={t.settings.companyName}>
            <input className={inputCls} value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
          </Field>
          <Field label="Website">
            <input className={inputCls} value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </Field>
          <Field label="Email">
            <input className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label={t.settings.language}>
            <select className={inputCls} value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
              {['English', '中文', 'Deutsch', 'Français', '日本語', 'Español'].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </Field>
          <Field label={t.settings.timezone}>
            <select className={inputCls} value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })}>
              {['UTC+08:00 (Beijing)', 'UTC+00:00 (London)', 'UTC-05:00 (New York)', 'UTC+01:00 (Berlin)', 'UTC+09:00 (Tokyo)'].map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Bell className="h-4 w-4 text-blue-700" />
          <h3 className="text-sm font-semibold text-slate-800">{t.settings.notifications}</h3>
        </div>
        <div className="space-y-3">
          <Toggle label={t.settings.followupReminder} checked={form.notifyFollowup} onChange={(v) => setForm({ ...form, notifyFollowup: v })} />
          <Toggle label={t.settings.replyNotification} checked={form.notifyReply} onChange={(v) => setForm({ ...form, notifyReply: v })} />
          <Toggle label={t.settings.weeklyReport} checked={form.notifyReport} onChange={(v) => setForm({ ...form, notifyReport: v })} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Bot className="h-4 w-4 text-blue-700" />
          <h3 className="text-sm font-semibold text-slate-800">{t.settings.aiAgents}</h3>
        </div>
        <Toggle label={t.settings.autoApproveEmails} checked={form.aiAutoApprove} onChange={(v) => setForm({ ...form, aiAutoApprove: v })} />
        <p className="mt-2 text-xs text-slate-400">{t.salesAgent.reviewQueue}</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-blue-700" />
          <h3 className="text-sm font-semibold text-slate-800">{t.settings.apiKey}</h3>
        </div>
        <input
          type="password"
          className={inputCls}
          value={form.apiKey}
          onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
          placeholder="••••••••••••••••"
        />
      </div>

      <button
        onClick={save}
        className="flex items-center gap-2 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
      >
        <Save className="h-4 w-4" />
        {saved ? t.settings.saved : t.settings.save}
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-600">{label}</label>
      {children}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between py-1">
      <span className="text-sm text-slate-700">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-slate-200'}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? 'left-4.5' : 'left-0.5'}`}
          style={{ left: checked ? 18 : 2 }}
        />
      </button>
    </label>
  );
}
