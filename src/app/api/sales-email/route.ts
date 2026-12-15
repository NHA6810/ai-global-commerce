import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { aiJson } from '@/lib/ai';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { product, company_name, company_background } = body;
    if (!company_name || !product) {
      return NextResponse.json({ error: 'Company and product are required' }, { status: 400 });
    }

    const client = await db();

    // 真实 AI 开发信生成
    const system = `You are a top-performing B2B export sales copywriter. Write a personalized cold outreach email `
      + `to a potential buyer. Return a STRICT JSON object (no markdown) with shape: `
      + `{"subject":string(under 60 chars, curiosity-driven, no spam words),"body":string(150-250 words, `
      + `professional, concise, value-first, includes a clear CTA, plain text with line breaks)}. `
      + `Avoid cliches, hype, or excessive claims. Tailor tone to the buyer's industry background if provided.`;

    const user = `Buyer company: ${company_name}\nProduct offered: ${product}\n`
      + (company_background ? `Buyer background: ${company_background}\n` : 'Buyer background: unknown\n')
      + `Task: Write a cold outreach email that gets replies.`;

    const email = await aiJson<{ subject: string; body: string }>(req.headers, system, user, 0.7);

    const { data, error } = await client
      .from('emails')
      .insert({ direction: 'outbound', subject: email.subject, body: email.body, status: 'draft' })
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
