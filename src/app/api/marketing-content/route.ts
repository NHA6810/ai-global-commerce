import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { aiJson } from '@/lib/ai';

export const dynamic = 'force-dynamic';

interface ContentItem {
  content_type: string;
  language: string;
  channel: string;
  title: string;
  content: string;
  status: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { product, language, channel } = body;
    if (!product) {
      return NextResponse.json({ error: 'Product is required' }, { status: 400 });
    }

    const client = await db();

    // 真实 AI 营销内容生成
    const system = `You are a global B2B marketing content strategist. Create marketing content for an export product. `
      + `Return a STRICT JSON object (no markdown) with shape: `
      + `{"social_post":{"title":string,"content":string(under 200 words, platform-appropriate, with hashtags)},`
      + `"email_campaign":{"title":string,"content":string(150-220 words, professional email body with CTA)}}. `
      + `Write in the requested language and adapt tone to the channel. Be specific, benefit-driven, and credible.`;

    const user = `Product: ${product}\nLanguage: ${language || 'English'}\nChannel: ${channel || 'LinkedIn'}`;

    const result = await aiJson<{
      social_post: { title: string; content: string };
      email_campaign: { title: string; content: string };
    }>(req.headers, system, user, 0.7);

    const seeds: ContentItem[] = [
      {
        content_type: 'social_post',
        language: language || 'en',
        channel: channel || 'LinkedIn',
        title: result.social_post.title,
        content: result.social_post.content,
        status: 'pending',
      },
      {
        content_type: 'email_campaign',
        language: language || 'en',
        channel: 'Email Marketing',
        title: result.email_campaign.title,
        content: result.email_campaign.content,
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
