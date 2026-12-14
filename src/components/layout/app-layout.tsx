'use client';

import { usePathname } from 'next/navigation';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { useI18n } from '@/lib/i18n';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useI18n();

  const titles: Record<string, string> = {
    '/': t.dashboard.title,
    '/product-research': t.productResearch.title,
    '/market-intelligence': t.marketIntelligence.title,
    '/buyer-finder': t.buyerFinder.title,
    '/competitor-analysis': t.competitor.title,
    '/marketing-studio': t.marketing.title,
    '/sales-agent': t.salesAgent.title,
    '/crm': t.crm.title,
    '/ecommerce': t.ecommerce.title,
    '/analytics': t.analytics.title,
    '/agent-center': t.agentCenter.title,
    '/task-center': t.taskCenter.title,
    '/settings': t.settings.title,
  };

  const title = titles[pathname] ?? t.nav.dashboard;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <AppSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
          <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
          <div className="text-sm text-slate-500">AI Global Commerce Agent</div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
