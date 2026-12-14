import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await db();
    const { data, error } = await client
      .from('competitors')
      .select('id, name, country, website, product_info, price_info, market_position, advantages, weaknesses, opportunities')
      .order('id', { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return NextResponse.json({ competitors: data ?? [] });
  } catch (e) {
    console.error('[competitor-analysis GET] 失败:', e);
    return NextResponse.json({ competitors: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { product, countries } = body;
    if (!product) {
      return NextResponse.json({ error: 'Product is required' }, { status: 400 });
    }

    const client = await db();
    const seeds = [
      {
        name: 'EU Precision GmbH',
        country: 'Germany',
        website: 'https://example.com/eu-precision',
        product_info: product,
        price_info: 'EUR 8-15 / unit',
        market_position: 'Premium European precision parts supplier',
        advantages: 'Established brand, local service, certifications',
        weaknesses: 'Higher price, longer lead time',
        opportunities: 'Cost advantage for Chinese suppliers',
      },
      {
        name: 'Nordic Machining AB',
        country: 'Sweden',
        website: 'https://example.com/nordic-machining',
        product_info: product,
        price_info: 'EUR 9-16 / unit',
        market_position: 'High-end industrial machining specialist',
        advantages: 'Technical expertise, quality reputation',
        weaknesses: 'Capacity constraints, premium pricing',
        opportunities: 'Capacity overflow orders',
      },
      {
        name: 'Japan Precision Works',
        country: 'Japan',
        website: 'https://example.com/jp-precision',
        product_info: product,
        price_info: 'JPY 1200-2000 / unit',
        market_position: 'Domestic market leader with export arm',
        advantages: 'Precision quality, long-term client relationships',
        weaknesses: 'High labor cost, limited scalability',
        opportunities: 'Price-sensitive segments',
      },
    ];

    const { data: rows, error } = await client
      .from('competitors')
      .insert(seeds)
      .select('id, name, country, website, product_info, price_info, market_position, advantages, weaknesses, opportunities');
    if (error) throw new Error(error.message);

    return NextResponse.json({ competitors: rows ?? [] });
  } catch (e) {
    console.error('[competitor-analysis POST] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Analysis failed' },
      { status: 500 },
    );
  }
}
