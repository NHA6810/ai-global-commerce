import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { aiJson, aiSearch } from '@/lib/ai';

export const dynamic = 'force-dynamic';

interface Competitor {
  name: string;
  country: string;
  website: string;
  product_info: string;
  price_info: string;
  market_position: string;
  advantages: string;
  weaknesses: string;
  opportunities: string;
}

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
    const targetCountries = Array.isArray(countries) && countries.length > 0 ? countries : ['Germany', 'USA', 'Japan'];

    const client = await db();

    // 联网搜索竞品信息
    let searchSnippet = '';
    try {
      const searchRes = await aiSearch(
        req.headers,
        `${product} manufacturers suppliers competitors ${targetCountries.join(' ')}`,
        5,
      );
      searchSnippet = (searchRes.web_items ?? [])
        .map((it) => `${it.title}: ${it.snippet}`)
        .slice(0, 5)
        .join('\n');
    } catch {
      searchSnippet = '';
    }

    // LLM 生成竞品分析
    const system = `You are a competitive intelligence analyst for international B2B trade. `
      + `Analyze competitors for a product in target countries. `
      + `Return a STRICT JSON object (no markdown) with shape: `
      + `{"competitors":[{"name":string,"country":string,"website":string,"product_info":string,`
      + `"price_info":string,"market_position":string,"advantages":string,"weaknesses":string,`
      + `"opportunities":string}]}. `
      + `Generate 3-5 realistic competitors. Use web search snippets as evidence when available. `
      + `Include realistic pricing (in local currency with range) and actionable opportunities for a Chinese supplier.`;

    const user = `Product: ${product}\nTarget countries: ${targetCountries.join(', ')}\n`
      + (searchSnippet ? `Web search evidence:\n${searchSnippet}` : 'No web evidence available.');

    const result = await aiJson<{ competitors: Competitor[] }>(req.headers, system, user, 0.4);
    const competitors = result.competitors.slice(0, 5);

    const { data: rows, error } = await client
      .from('competitors')
      .insert(competitors.map((c) => ({ ...c, product_info: `${product}: ${c.product_info}` })))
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
