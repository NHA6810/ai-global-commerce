'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Loader2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface Report {
  revenue: number;
  orders: number;
  conversion: number;
  topCountries: Array<{ country: string; count: number }>;
}

export default function AnalyticsPage() {
  const { t } = useI18n();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics')
      .then((r) => r.json())
      .then((d) => setReport(d.report ?? null))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label={t.analytics.revenue} value={report ? `$${report.revenue.toLocaleString()}` : '—'} loading={loading} />
        <MetricCard label={t.analytics.orders} value={report ? String(report.orders) : '—'} loading={loading} />
        <MetricCard label={t.analytics.conversion} value={report ? `${report.conversion}%` : '—'} loading={loading} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">{t.analytics.topCountries}</h3>
        {!report || report.topCountries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <BarChart3 className="mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-400">{t.common.empty}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {report.topCountries.map((c) => (
              <div key={c.country} className="flex items-center gap-3">
                <span className="w-28 text-xs text-slate-600">{c.country}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${(c.count / Math.max(...report.topCountries.map((x) => x.count))) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right text-xs font-medium text-slate-700">{c.count}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MetricCard({ label, value, loading }: { label: string; value: string; loading: boolean }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="text-2xl font-bold text-slate-900">{loading ? '—' : value}</div>
      <div className="mt-0.5 text-xs text-slate-500">{label}</div>
    </div>
  );
}
