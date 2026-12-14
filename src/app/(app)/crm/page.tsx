'use client';

import { useEffect, useState } from 'react';
import { Users, Loader2 } from 'lucide-react';
import { useI18n, type Dict } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface CompanyRow {
  id: number;
  name: string;
  country: string;
  industry: string;
  match_grade: string;
  purchasing_potential: number | null;
  business_email: string;
  status: string;
}

interface OpportunityRow {
  id: number;
  company_id: number | null;
  stage: string;
  estimated_value: string | number | null;
  probability: string | number | null;
  next_action: string | null;
}

export default function CrmPage() {
  const { t } = useI18n();
  const [companies, setCompanies] = useState<CompanyRow[]>([]);
  const [opportunities, setOpportunities] = useState<OpportunityRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/crm').then((r) => r.json()),
    ])
      .then(([data]) => {
        setCompanies(data.companies ?? []);
        setOpportunities(data.opportunities ?? []);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const stageBadge = (stage: string) => {
    const map: Record<string, string> = {
      'New Lead': 'bg-slate-100 text-slate-600',
      Qualified: 'bg-blue-50 text-blue-700',
      Contacted: 'bg-cyan-50 text-cyan-700',
      Replied: 'bg-indigo-50 text-indigo-700',
      Negotiation: 'bg-amber-50 text-amber-700',
      Quotation: 'bg-orange-50 text-orange-700',
      Sample: 'bg-pink-50 text-pink-700',
      Order: 'bg-emerald-50 text-emerald-700',
      Closed: 'bg-green-100 text-green-800',
    };
    return map[stage] ?? 'bg-slate-100 text-slate-600';
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-3">
        <FunnelOverview opportunities={opportunities} t={t as never} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-3 text-sm font-semibold text-slate-800">
          {t.crm.title}
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-700" />
            <span className="text-sm text-slate-500">{t.common.loading}</span>
          </div>
        ) : companies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Users className="mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-400">{t.common.empty}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">{t.crm.companyName}</th>
                  <th className="px-4 py-3 font-medium">{t.buyerFinder.country}</th>
                  <th className="px-4 py-3 font-medium">{t.buyerFinder.industry}</th>
                  <th className="px-4 py-3 font-medium">{t.buyerFinder.matchGrade}</th>
                  <th className="px-4 py-3 font-medium">{t.crm.stage}</th>
                  <th className="px-4 py-3 font-medium">{t.crm.probability}</th>
                  <th className="px-4 py-3 font-medium">{t.crm.value}</th>
                  <th className="px-4 py-3 font-medium">{t.crm.nextAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.map((c) => {
                  const opp = opportunities.find((o) => o.company_id === c.id);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{c.name}</div>
                        <div className="text-xs text-slate-400">{c.business_email || t.common.unknown}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{c.country}</td>
                      <td className="px-4 py-3 text-slate-600">{c.industry}</td>
                      <td className="px-4 py-3">
                        <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', c.match_grade === 'A' ? 'bg-emerald-50 text-emerald-700' : c.match_grade === 'B' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600')}>
                          {c.match_grade || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', stageBadge(opp?.stage ?? 'New Lead'))}>
                          {opp?.stage ?? t.crm.stages.newLead}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{opp ? `${Math.round(Number(opp.probability ?? 0))}%` : '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{opp ? `$${Number(opp.estimated_value ?? 0).toLocaleString()}` : '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{opp?.next_action || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function FunnelOverview({ opportunities, t }: { opportunities: OpportunityRow[]; t: Dict }) {
  const stages = [
    'New Lead',
    'Qualified',
    'Contacted',
    'Replied',
    'Negotiation',
    'Quotation',
    'Sample',
    'Order',
    'Closed',
  ];
  const labels = t.crm.stages as Record<string, string>;
  return (
    <div className="col-span-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-slate-800">
        {t.dashboard.salesFunnel}
      </h3>
      <div className="flex flex-wrap gap-2">
        {stages.map((st, i) => {
          const count = opportunities.filter((o) => o.stage === st).length;
          const color = i < 3 ? 'bg-blue-100 text-blue-800' : i < 6 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800';
          return (
            <div key={st} className={cn('rounded-lg px-3 py-2 text-center', color)}>
              <div className="text-lg font-bold">{count}</div>
              <div className="text-xs">{labels?.[st.toLowerCase().replace(/\s/g, '')] ?? st}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
