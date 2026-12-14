'use client';

import { useState } from 'react';
import { Loader2, Sparkles, Plus } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface ProductAnalysis {
  product_name: string;
  category: string;
  hs_code: string;
  export_score: number;
  price_min: number;
  price_max: number;
  recommended_countries: string[];
  buyer_types: string[];
  opportunities: string[];
  improvement: string[];
}

export default function ProductResearchPage() {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [hsCode, setHsCode] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProductAnalysis | null>(null);
  const [error, setError] = useState('');

  const run = async () => {
    if (!name.trim()) {
      setError('Product name is required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/product-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, category, hs_code: hsCode, description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      setResult(data.analysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">{t.productResearch.title}</h3>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.productResearch.productName}</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. CNC Precision Machined Aluminum Parts"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.productResearch.productCategory}</label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.productResearch.hsCode}</label>
            <input
              value={hsCode}
              onChange={(e) => setHsCode(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. 7616.99"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.productResearch.description}</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={run}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {t.productResearch.submit}
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">{t.productResearch.analysisReport}</h3>
        {!result ? (
          <EmptyState text={t.common.empty} />
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">{result.product_name}</div>
                <div className="mt-0.5 text-xs text-slate-500">
                  {result.category} · HS {result.hs_code}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-700">{result.export_score}</div>
                <div className="text-xs text-slate-500">{t.productResearch.exportScore}</div>
              </div>
            </div>
            <Section title={t.productResearch.priceRange}>
              <p className="text-sm text-slate-700">
                ${result.price_min} – ${result.price_max}
              </p>
            </Section>
            <Section title={t.productResearch.recommendedCountries}>
              <Tags items={result.recommended_countries} />
            </Section>
            <Section title={t.productResearch.buyerTypes}>
              <Tags items={result.buyer_types} />
            </Section>
            <Section title={t.productResearch.opportunities}>
              <ul className="list-inside list-disc space-y-1 text-sm text-slate-700">
                {result.opportunities.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </Section>
            <Section title={t.productResearch.improvement}>
              <ul className="list-inside list-disc space-y-1 text-sm text-slate-700">
                {result.improvement.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </Section>
            <p className="text-xs text-slate-400">{t.productResearch.dataLabel}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</div>
      {children}
    </div>
  );
}

function Tags({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((it) => (
        <span key={it} className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
          {it}
        </span>
      ))}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Plus className="mb-2 h-8 w-8 text-slate-300" />
      <p className="text-sm text-slate-400">{text}</p>
    </div>
  );
}
