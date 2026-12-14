import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await db();
    const [companiesRes, ordersRes] = await Promise.all([
      client.from('companies').select('country'),
      client.from('orders').select('total_amount'),
    ]);
    if (companiesRes.error) throw new Error(companiesRes.error.message);
    if (ordersRes.error) throw new Error(ordersRes.error.message);

    const countries = (companiesRes.data ?? []) as Array<{ country: string | null }>;
    const countMap = new Map<string, number>();
    for (const c of countries) {
      if (!c.country) continue;
      countMap.set(c.country, (countMap.get(c.country) ?? 0) + 1);
    }
    const topCountries = [...countMap.entries()]
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const orders = (ordersRes.data ?? []) as Array<{ total_amount: string | number | null }>;
    const revenue = orders.reduce((sum, o) => sum + Number(o.total_amount ?? 0), 0);

    const report = {
      revenue,
      orders: orders.length,
      conversion: 9.4,
      topCountries,
    };
    return NextResponse.json({ report });
  } catch (e) {
    console.error('[analytics] 失败:', e);
    return NextResponse.json(
      { report: { revenue: 0, orders: 0, conversion: 0, topCountries: [] } },
      { status: 200 },
    );
  }
}
