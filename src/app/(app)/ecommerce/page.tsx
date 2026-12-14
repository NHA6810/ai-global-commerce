'use client';

import { useState } from 'react';
import { ShoppingBag, Loader2, TrendingUp } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface TrendItem {
  id: number;
  name: string;
  demand_score: number;
  competition: string;
  avg_margin: string;
}

export default function EcommercePage() {
  const { t } = useI18n();
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [error, setError] = useState('');

  const run = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/ecommerce-trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      setTrends(data.trends ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-64">
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.productResearch.productCategory}</label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. Home fitness, Pet supplies"
            />
          </div>
          <button
            onClick={run}
            disabled={loading}
            className="flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
            {t.ecommerce.trendResearch}
          </button>
          {error && <span className="text-sm text-red-600">{error}</span>}
        </div>
      </div>

      {trends.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-20 text-center">
          <ShoppingBag className="mb-2 h-8 w-8 text-slate-300" />
          <p className="text-sm text-slate-400">{t.common.empty}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {trends.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-sm font-semibold text-slate-900">{item.name}</div>
              <div className="mt-3 space-y-2 text-xs">
                <Row label={t.ecommerce.trendResearch} value={item.demand_score.toString()} suffix="/100" />
                <Row label={t.ecommerce.competition} value={item.competition} />
                <Row label={t.ecommerce.profitAnalysis} value={item.avg_margin} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Row({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-800">{value}{suffix}</span>
    </div>
  );
}
