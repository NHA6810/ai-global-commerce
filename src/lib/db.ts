import { getSupabaseClient } from '@/storage/database/supabase-client';
import type { SupabaseClient } from '@supabase/supabase-js';

export type DbClient = SupabaseClient;

/**
 * 获取数据库客户端（服务端专用）。
 * 当前项目无登录体系，RLS 采用公开读写场景，使用匿名客户端。
 */
export async function db(): Promise<DbClient> {
  return getSupabaseClient();
}

/** 统一检查 Supabase 返回错误并抛出 */
export function assertOk(error: { message?: string } | null, label: string): void {
  if (error) {
    throw new Error(`${label}: ${error.message}`);
  }
}

export interface DashboardStats {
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

/** 获取 Dashboard 核心业务指标 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const client = await db();
  const [products, companies, emails, opps, quotes, orders] = await Promise.all([
    client.from('products').select('id', { count: 'exact', head: true }),
    client.from('companies').select('id', { count: 'exact', head: true }),
    client.from('emails').select('id, status, reply_classification'),
    client
      .from('opportunities')
      .select('id, estimated_value, probability, stage', { count: 'exact', head: true }),
    client.from('quotations').select('id', { count: 'exact', head: true }),
    client.from('orders').select('id, total_amount', { count: 'exact', head: true }),
  ]);
  for (const [label, res] of [
    ['products', products],
    ['companies', companies],
    ['opportunities', opps],
    ['quotations', quotes],
    ['orders', orders],
  ] as const) {
    assertOk(res.error, `获取${label}统计失败`);
  }
  assertOk(emails.error, '获取邮件统计失败');

  const emailRows = (emails.data ?? []) as Array<{ status: string | null; reply_classification: string | null }>;
  const sentCount = emailRows.filter((e) => e.status === 'sent').length;
  const replyCount = emailRows.filter(
    (e) => e.reply_classification && e.reply_classification !== 'No Response',
  ).length;

  const countriesRes = await client
    .from('companies')
    .select('country');
  assertOk(countriesRes.error, '获取国家统计失败');
  const countryRows = (countriesRes.data ?? []) as Array<{ country: string | null }>;
  const targetCountries = new Set(
    countryRows.map((c) => c.country).filter((c): c is string => Boolean(c)),
  ).size;

  // 汇总销售管线（estimated_value * probability）
  const oppRows = (await client.from('opportunities').select('estimated_value, probability')).data ?? [];
  const pipeline = oppRows.reduce((sum: number, o: { estimated_value: string | number | null; probability: string | number | null }) => {
    const v = Number(o.estimated_value ?? 0);
    const p = Number(o.probability ?? 0);
    return sum + v * (p / 100);
  }, 0);

  return {
    totalProducts: products.count ?? 0,
    targetCountries,
    potentialBuyers: companies.count ?? 0,
    verifiedCompanies: companies.count ?? 0,
    emailsPrepared: emailRows.length,
    emailsSent: sentCount,
    buyerReplies: replyCount,
    activeOpportunities: opps.count ?? 0,
    quotations: quotes.count ?? 0,
    orders: orders.count ?? 0,
    pipeline,
  };
}
