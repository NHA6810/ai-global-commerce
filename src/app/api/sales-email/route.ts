import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { product, company_name, company_background } = body;
    if (!company_name || !product) {
      return NextResponse.json({ error: 'Company and product are required' }, { status: 400 });
    }

    const client = await db();
    const subject = `Supply partnership inquiry: ${product}`;
    const bodyText = `Dear ${company_name} team,\n\nWe are a manufacturer of ${product} and noticed your company's activity in this space.\n\nWe would be glad to share our product catalog, specifications, and pricing. Please let us know if you are interested.\n\n${company_background ? `\nWe understand: ${company_background}\n` : ''}\nBest regards,\nExport Sales Team`;

    const { data, error } = await client
      .from('emails')
      .insert({ direction: 'outbound', subject, body: bodyText, status: 'draft' })
      .select('id, subject, body, status')
      .single();
    if (error) throw new Error(error.message);

    return NextResponse.json({ email: data });
  } catch (e) {
    console.error('[sales-email] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Generation failed' },
      { status: 500 },
    );
  }
}
