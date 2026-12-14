'use client';

import { useEffect, useState } from 'react';
import {
  Boxes,
  Globe2,
  UserSearch,
  Building2,
  Mail,
  Send,
  MessageSquareReply,
  Target,
  FileText,
  PackageCheck,
  TrendingUp,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface Stats {
  totalProducts: number;
  targetCountries: number;
  potentialBuyers: number;
  verifiedCompanies: number;
  emailsPrepared: number;
  emailsSent: number;
  buyerReplies: number;
  activeOpportunities: number;
  quotations: number;
  orders: number;
  pipeline: number;
}

const sampleStats: Stats = {
  totalProducts: 3,
  targetCountries: 5,
  potentialBuyers: 128,
  verifiedCompanies: 64,
  emailsPrepared: 87,
  emailsSent: 61,
  buyerReplies: 12,
  activeOpportunities: 9,
  quotations: 6,
  orders: 2,
  pipeline: 185000,
};

export default function DashboardPage() {
  const { t } = useI18n();
  const [stats, setStats] = useState<Stats | null>(null);
  const [isSample, setIsSample] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((data) => {
        if (data.stats) {
          setStats(data.stats);
          setIsSample(data.sample);
        }
      })
      .catch(() => {
        // API 不可用时展示示例数据
        setStats(sampleStats);
        setIsSample(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const s = stats ?? sampleStats;

  const cards = [
    { label: t.dashboard.totalProducts, value: s.totalProducts, icon: Boxes, color: 'text-blue-600 bg-blue-50' },
    { label: t.dashboard.targetCountries, value: s.targetCountries, icon: Globe2, color: 'text-cyan-600 bg-cyan-50' },
    { label: t.dashboard.potentialBuyers, value: s.potentialBuyers, icon: UserSearch, color: 'text-violet-600 bg-violet-50' },
    { label: t.dashboard.verifiedCompanies, value: s.verifiedCompanies, icon: Building2, color: 'text-emerald-600 bg-emerald-50' },
    { label: t.dashboard.emailsPrepared, value: s.emailsPrepared, icon: Mail, color: 'text-amber-600 bg-amber-50' },
    { label: t.dashboard.emailsSent, value: s.emailsSent, icon: Send, color: 'text-orange-600 bg-orange-50' },
    { label: t.dashboard.buyerReplies, value: s.buyerReplies, icon: MessageSquareReply, color: 'text-pink-600 bg-pink-50' },
    { label: t.dashboard.activeOpportunities, value: s.activeOpportunities, icon: Target, color: 'text-indigo-600 bg-indigo-50' },
    { label: t.dashboard.quotations, value: s.quotations, icon: FileText, color: 'text-teal-600 bg-teal-50' },
    { label: t.dashboard.orders, value: s.orders, icon: PackageCheck, color: 'text-lime-600 bg-lime-50' },
    { label: t.dashboard.pipeline, value: `$${s.pipeline.toLocaleString()}`, icon: TrendingUp, color: 'text-blue-700 bg-blue-50' },
  ];

  return (
    <div className="space-y-6">
      {isSample && (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
          {t.dashboard.sampleHint}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', card.color)}>
                <card.icon className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-slate-900">{loading ? '—' : card.value}</div>
            <div className="mt-0.5 text-xs text-slate-500">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title={t.dashboard.countryChart}>
          <CountryChart />
        </ChartCard>
        <ChartCard title={t.dashboard.opportunityRanking}>
          <OpportunityChart />
        </ChartCard>
        <ChartCard title={t.dashboard.salesFunnel}>
          <FunnelChart />
        </ChartCard>
        <ChartCard title={t.dashboard.emailReplyRate}>
          <ReplyRateChart />
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-slate-800">{title}</h3>
      {children}
    </div>
  );
}

const countries = [
  { name: 'Germany', value: 32, color: 'bg-blue-600' },
  { name: 'USA', value: 28, color: 'bg-blue-500' },
  { name: 'Japan', value: 18, color: 'bg-blue-400' },
  { name: 'Sweden', value: 12, color: 'bg-blue-300' },
  { name: 'UK', value: 10, color: 'bg-blue-200' },
];

function CountryChart() {
  const max = Math.max(...countries.map((c) => c.value));
  return (
    <div className="space-y-3">
      {countries.map((c) => (
        <div key={c.name} className="flex items-center gap-3">
          <span className="w-20 shrink-0 text-xs text-slate-600">{c.name}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div className={cn('h-full rounded-full', c.color)} style={{ width: `${(c.value / max) * 100}%` }} />
          </div>
          <span className="w-8 text-right text-xs font-medium text-slate-700">{c.value}</span>
        </div>
      ))}
    </div>
  );
}

function OpportunityChart() {
  const items = [
    { name: 'CNC Machined Parts', score: 92, color: 'bg-blue-700' },
    { name: 'Aluminum Housing', score: 85, color: 'bg-blue-600' },
    { name: 'Precision Valves', score: 78, color: 'bg-blue-500' },
    { name: 'Industrial Fasteners', score: 71, color: 'bg-blue-400' },
  ];
  return (
    <div className="space-y-3">
      {items.map((it) => (
        <div key={it.name} className="flex items-center gap-3">
          <span className="w-44 shrink-0 truncate text-xs text-slate-600">{it.name}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div className={cn('h-full rounded-full', it.color)} style={{ width: `${it.score}%` }} />
          </div>
          <span className="w-8 text-right text-xs font-medium text-slate-700">{it.score}</span>
        </div>
      ))}
    </div>
  );
}

function FunnelChart() {
  const stages = [
    { name: 'New Lead', count: 128, color: 'bg-blue-700' },
    { name: 'Qualified', count: 64, color: 'bg-blue-600' },
    { name: 'Contacted', count: 41, color: 'bg-blue-500' },
    { name: 'Replied', count: 12, color: 'bg-blue-400' },
    { name: 'Order', count: 2, color: 'bg-blue-300' },
  ];
  const max = stages[0].count;
  return (
    <div className="space-y-2">
      {stages.map((st) => (
        <div key={st.name} className="flex items-center gap-3">
          <span className="w-20 shrink-0 text-xs text-slate-600">{st.name}</span>
          <div className="h-8 overflow-hidden rounded-md bg-slate-100" style={{ width: `${(st.count / max) * 100}%` }}>
            <div className={cn('flex h-full items-center px-2', st.color)}>
              <span className="text-xs font-medium text-white">{st.count}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ReplyRateChart() {
  const data = [
    { label: 'W1', rate: 12 },
    { label: 'W2', rate: 18 },
    { label: 'W3', rate: 15 },
    { label: 'W4', rate: 24 },
    { label: 'W5', rate: 20 },
  ];
  return (
    <div className="flex h-40 items-end justify-around gap-4">
      {data.map((d) => (
        <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
          <span className="text-xs font-medium text-slate-700">{d.rate}%</span>
          <div
            className="w-full rounded-t-md bg-gradient-to-t from-blue-600 to-blue-400"
            style={{ height: `${d.rate * 2.2}px` }}
          />
          <span className="text-xs text-slate-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
