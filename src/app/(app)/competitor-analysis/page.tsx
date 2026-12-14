'use client';

import { useEffect, useState } from 'react';
import { Radar, Loader2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface Competitor {
  id: number;
  name: string;
  country: string;
  website: string;
  product_info: string;
  price_info: string;
  market_position: string;
  advantages: string;
  weaknesses: string;
  opportunities: string;
}

export default function CompetitorPage() {
  const { t } = useI18n();
  const [product, setProduct] = useState('');
  const [countries, setCountries] = useState('');
  const [loading, setLoading] = useState(false);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [error, setError] = useState('');

  const run = async () => {
    if (!product.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/competitor-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product, countries: countries.split(',').map((c) => c.trim()).filter(Boolean) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      setCompetitors(data.competitors ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/competitor-analysis')
      .then((r) => r.json())
      .then((d) => {
        if (d.competitors) setCompetitors(d.competitors);
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.productResearch.productName}</label>
            <input
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.buyerFinder.targetCountries}</label>
            <input
              value={countries}
              onChange={(e) => setCountries(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={run}
              disabled={loading}
              className="flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Radar className="h-4 w-4" />}
              {t.productResearch.submit}
            </button>
            {error && <span className="ml-2 text-sm text-red-600">{error}</span>}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-3 text-sm font-semibold text-slate-800">
          {t.competitor.compare}
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-700" />
            <span className="text-sm text-slate-500">{t.common.loading}</span>
          </div>
        ) : competitors.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Radar className="mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-400">{t.common.empty}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">{t.competitor.competitorName}</th>
                  <th className="px-4 py-3 font-medium">{t.buyerFinder.country}</th>
                  <th className="px-4 py-3 font-medium">{t.competitor.priceInfo}</th>
                  <th className="px-4 py-3 font-medium">{t.competitor.marketPosition}</th>
                  <th className="px-4 py-3 font-medium">{t.competitor.advantages}</th>
                  <th className="px-4 py-3 font-medium">{t.competitor.weaknesses}</th>
                  <th className="px-4 py-3 font-medium">{t.competitor.opportunities}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {competitors.map((c) => (
                  <tr key={c.id} className="align-top hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{c.name}</div>
                      <div className="text-xs text-slate-400">{c.website}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{c.country}</td>
                    <td className="px-4 py-3 text-slate-600">{c.price_info}</td>
                    <td className="px-4 py-3 text-slate-600">{c.market_position}</td>
                    <td className="px-4 py-3 text-slate-600">{c.advantages}</td>
                    <td className="px-4 py-3 text-slate-600">{c.weaknesses}</td>
                    <td className="px-4 py-3 text-slate-600">{c.opportunities}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
