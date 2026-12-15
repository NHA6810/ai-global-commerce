import { NextResponse } from 'next/server';
import { aiJson } from '@/lib/ai';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { reply } = body;
    if (!reply) {
      return NextResponse.json({ error: 'Reply text is required' }, { status: 400 });
    }

    // 真实 LLM 回复分析
    const system = `You are an AI sales assistant analyzing a buyer's reply to an export sales email. `
      + `Return a STRICT JSON object (no markdown) with shape: `
      + `{"classification":string(one of "Price Inquiry"|"Sample Request"|"Technical Inquiry"|`
      + `"Quotation Request"|"Negotiation"|"Rejection"|"Positive Response"|"No Response"),`
      + `"intent":string(one-sentence interpretation),"next_action":string(concrete next step),`
      + `"sentiment":string("positive"|"neutral"|"negative"),"urgency":string("high"|"medium"|"low"),`
      + `"key_points":string[](key facts or requests mentioned)}. Be practical and specific.`;

    const user = `Buyer reply: "${reply}"`;

    const analysis = await aiJson<{
      classification: string;
      intent: string;
      next_action: string;
      sentiment: string;
      urgency: string;
      key_points: string[];
    }>(req.headers, system, user, 0.3);

    return NextResponse.json({ analysis });
  } catch (e) {
    console.error('[reply-analysis] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Analysis failed' },
      { status: 500 },
    );
  }
}
