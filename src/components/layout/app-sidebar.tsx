'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FlaskConical,
  Globe2,
  UserSearch,
  Radar,
  Megaphone,
  Bot,
  Users,
  ShoppingBag,
  BarChart3,
  Network,
  ListTodo,
  Settings,
  Languages,
} from 'lucide-react';
import { useI18n, type Lang } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const menuIcons: Record<string, React.ReactNode> = {
  '/': <LayoutDashboard className="h-4 w-4" />,
  '/product-research': <FlaskConical className="h-4 w-4" />,
  '/market-intelligence': <Globe2 className="h-4 w-4" />,
  '/buyer-finder': <UserSearch className="h-4 w-4" />,
  '/competitor-analysis': <Radar className="h-4 w-4" />,
  '/marketing-studio': <Megaphone className="h-4 w-4" />,
  '/sales-agent': <Bot className="h-4 w-4" />,
  '/crm': <Users className="h-4 w-4" />,
  '/ecommerce': <ShoppingBag className="h-4 w-4" />,
  '/analytics': <BarChart3 className="h-4 w-4" />,
  '/agent-center': <Network className="h-4 w-4" />,
  '/task-center': <ListTodo className="h-4 w-4" />,
  '/settings': <Settings className="h-4 w-4" />,
};

export function AppSidebar() {
  const { t, lang, setLang } = useI18n();
  const pathname = usePathname();

  const menus: Array<{ href: string; label: string }> = [
    { href: '/', label: t.nav.dashboard },
    { href: '/product-research', label: t.nav.productResearch },
    { href: '/market-intelligence', label: t.nav.marketIntelligence },
    { href: '/buyer-finder', label: t.nav.buyerFinder },
    { href: '/competitor-analysis', label: t.nav.competitorAnalysis },
    { href: '/marketing-studio', label: t.nav.marketingStudio },
    { href: '/sales-agent', label: t.nav.salesAgent },
    { href: '/crm', label: t.nav.crm },
    { href: '/ecommerce', label: t.nav.ecommerce },
    { href: '/analytics', label: t.nav.analytics },
    { href: '/agent-center', label: t.nav.agentCenter },
    { href: '/task-center', label: t.nav.taskCenter },
    { href: '/settings', label: t.nav.settings },
  ];

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-sm font-bold text-white">
          AI
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-bold text-slate-900">{t.appName}</div>
          <div className="truncate text-[10px] text-slate-500">{t.slogan}</div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {menus.map((menu) => {
          const active = pathname === menu.href;
          return (
            <Link
              key={menu.href}
              href={menu.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                active
                  ? 'bg-blue-50 font-medium text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              {menuIcons[menu.href]}
              <span className="truncate">{menu.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <button
          onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          <Languages className="h-4 w-4" />
          <span>
            {lang === 'en' ? '中文' : 'English'}
          </span>
        </button>
      </div>
    </aside>
  );
}

export type { Lang };
