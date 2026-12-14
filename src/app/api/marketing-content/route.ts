import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { product, language, channel } = body;
    if (!product) {
      return NextResponse.json({ error: 'Product is required' }, { status: 400 });
    }

    const client = await db();
    const seeds = [
      {
        content_type: 'social_post',
        language,
        channel,
        title: `${product} — Built for Global Markets`,
        content: `We are proud to introduce ${product}, engineered for reliability and performance.\n\n✅ Precision manufacturing\n✅ Competitive pricing for global buyers\n✅ Flexible OEM/ODM support\n\nContact us to learn more. #Manufacturing #Export #${channel}`,
        status: 'pending',
      },
      {
        content_type: 'email_campaign',
        language,
        channel: 'Email Marketing',
        title: `Partner with us: ${product} supply partnership`,
        content: `Dear Procurement Team,\n\nWe supply high-quality ${product} at competitive prices with reliable lead times. We would welcome the opportunity to discuss a supply partnership.\n\nBest regards,\nYour Export Team`,
        status: 'pending',
      },
    ];

    const { data: rows, error } = await client
      .from('marketing_contents')
      .insert(seeds)
      .select('id, content_type, language, channel, title, content, status');
    if (error) throw new Error(error.message);

    return NextResponse.json({ items: rows ?? [] });
  } catch (e) {
    console.error('[marketing-content] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Generation failed' },
      { status: 500 },
    );
  }
}
