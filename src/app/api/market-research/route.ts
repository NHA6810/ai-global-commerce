import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { product, countries, industry } = body;
    if (!product || !Array.isArray(countries) || countries.length === 0) {
      return NextResponse.json({ error: 'Product and target countries are required' }, { status: 400 });
    }

    const client = await db();
    const { data, error } = await client
      .from('market_researches')
      .insert({ product_id: null, country: countries.join(','), industry: industry || null, report: {}, confidence: 'pending' })
      .select('id')
      .single();
    if (error) throw new Error(error.message);

    // 返回研究框架（真实研究结果由市场研究工作流填充）
    const research = {
      product,
      countries: countries.map((c, i) => ({
        country: c,
        rank: i + 1,
        market_demand: 'Pending analysis',
        import_scale: 'Pending analysis',
        price_range: 'Pending analysis',
        tariffs: 'Pending analysis',
        certifications: ['Pending'],
        risks: ['Pending'],
        confidence: 'AI estimate',
      })),
      research_id: data.id,
    };

    return NextResponse.json({ research });
  } catch (e) {
    console.error('[market-research] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Research failed' },
      { status: 500 },
    );
  }
}
