import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await db();
    const [companiesRes, oppsRes] = await Promise.all([
      client
        .from('companies')
        .select('id, name, country, industry, match_grade, purchasing_potential, business_email, status')
        .order('id', { ascending: false })
        .limit(100),
      client
        .from('opportunities')
        .select('id, company_id, stage, estimated_value, probability, next_action')
        .order('id', { ascending: false })
        .limit(100),
    ]);
    if (companiesRes.error) throw new Error(companiesRes.error.message);
    if (oppsRes.error) throw new Error(oppsRes.error.message);

    // 若机会为空，为公司补充初始机会记录
    const companies = companiesRes.data ?? [];
    const opps = oppsRes.data ?? [];
    if (companies.length > 0 && opps.length === 0) {
      const inserts = companies.slice(0, 20).map((c: Record<string, unknown>) => ({
        company_id: c.id,
        stage: 'New Lead',
        estimated_value: 10000,
        probability: 10,
        next_action: 'Initial outreach',
      }));
      const { data: newOpps, error: insErr } = await client
        .from('opportunities')
        .insert(inserts)
        .select('id, company_id, stage, estimated_value, probability, next_action');
      if (insErr) throw new Error(insErr.message);
      return NextResponse.json({ companies, opportunities: newOpps ?? [] });
    }

    return NextResponse.json({ companies, opportunities: opps });
  } catch (e) {
    console.error('[crm] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'CRM query failed' },
      { status: 500 },
    );
  }
}
