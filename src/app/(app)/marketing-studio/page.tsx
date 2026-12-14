'use client';

import { useState } from 'react';
import { Megaphone, Loader2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface ContentItem {
  id: number;
  content_type: string;
  language: string;
  channel: string;
  title: string;
  content: string;
  status: string;
}

export default function MarketingPage() {
  const { t } = useI18n();
  const [product, setProduct] = useState('');
  const [language, setLanguage] = useState('English');
  const [channel, setChannel] = useState('LinkedIn');
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [error, setError] = useState('');

  const channels = [
    t.marketing.emailMarketing,
    t.marketing.linkedin,
    t.marketing.facebook,
    t.marketing.instagram,
    t.marketing.youtube,
    t.marketing.googleSeo,
    t.marketing.googleAds,
  ];

  const run = async () => {
    if (!product.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/marketing-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product, language, channel }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setItems((prev) => [...(data.items ?? []), ...prev]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.productResearch.productName}</label>
            <input
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.marketing.language}</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              {['English', 'German', 'French', 'Japanese', 'Spanish', 'Chinese'].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.marketing.channel}</label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              {channels.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={run}
              disabled={loading}
              className="flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Megaphone className="h-4 w-4" />}
              {t.marketing.generate}
            </button>
            {error && <span className="ml-2 text-sm text-red-600">{error}</span>}
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-20 text-center">
          <Megaphone className="mb-2 h-8 w-8 text-slate-300" />
          <p className="text-sm text-slate-400">{t.common.empty}</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((it) => (
            <div key={it.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">{it.channel}</span>
                  <span className="text-xs text-slate-400">{it.language}</span>
                </div>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700">{t.marketing.pending}</span>
              </div>
              <div className="text-sm font-semibold text-slate-900">{it.title}</div>
              <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">{it.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
