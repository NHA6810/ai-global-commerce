'use client';

import { useState } from 'react';
import { Loader2, Globe2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface MarketResearch {
  product: string;
  countries: Array<{
    country: string;
    rank: number;
    market_demand: string;
    import_scale: string;
    price_range: string;
    tariffs: string;
    certifications: string[];
    risks: string[];
    confidence: string;
  }>;
}

export default function MarketIntelligencePage() {
  const { t } = useI18n();
  const [product, setProduct] = useState('');
  const [countries, setCountries] = useState('');
  const [industry, setIndustry] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MarketResearch | null>(null);
  const [error, setError] = useState('');

  const run = async () => {
    if (!product.trim() || !countries.trim()) {
      setError('Product and target countries are required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/market-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product,
          countries: countries.split(',').map((c) => c.trim()).filter(Boolean),
          industry,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Research failed');
      setResult(data.research);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Research failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">{t.marketIntelligence.title}</h3>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.marketIntelligence.product}</label>
            <input
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="Precision Machined Aluminum Parts"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.marketIntelligence.country}</label>
            <input
              value={countries}
              onChange={(e) => setCountries(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="Germany, Sweden, Japan, USA"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.marketIntelligence.industry}</label>
            <input
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={run}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe2 className="h-4 w-4" />}
            {t.marketIntelligence.research}
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">{t.marketIntelligence.countryRanking}</h3>
        {!result ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Globe2 className="mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-400">{t.common.empty}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {result.countries.map((c) => (
              <div key={c.country} className="rounded-lg border border-slate-100 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-700 text-xs font-bold text-white">
                      {c.rank}
                    </span>
                    <span className="font-semibold text-slate-900">{c.country}</span>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                    {c.confidence}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <Detail label={t.marketIntelligence.marketDemand} value={c.market_demand} />
                  <Detail label={t.marketIntelligence.importScale} value={c.import_scale} />
                  <Detail label={t.marketIntelligence.priceRange} value={c.price_range} />
                  <Detail label={t.marketIntelligence.tariffs} value={c.tariffs} />
                  <Detail label={t.marketIntelligence.certifications} value={c.certifications.join(', ')} />
                  <Detail label={t.marketIntelligence.risks} value={c.risks.join(', ')} />
                </dl>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-slate-700">{value}</dd>
    </div>
  );
}
