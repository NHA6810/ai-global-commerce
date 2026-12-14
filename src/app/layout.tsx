import type { Metadata } from 'next';
import './globals.css';
import { I18nProvider } from '@/lib/i18n';

export const metadata: Metadata = {
  title: {
    default: 'AI Global Commerce Agent',
    template: '%s | AI Global Commerce Agent',
  },
  description:
    '全球 AI 智能出海销售平台：AI 智能选品、全球市场研究、海外客户开发、自动营销、CRM 与跨境电商。',
  keywords: [
    'AI Global Commerce',
    '出海销售',
    'B2B',
    '跨境电商',
    '海外客户开发',
    '市场研究',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="antialiased">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
