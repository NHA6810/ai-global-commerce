import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { aiJson, aiSearch } from '@/lib/ai';

export const dynamic = 'force-dynamic';

interface CountryResearch {
  country: string;
  rank: number;
  market_demand: string;
  import_scale: string;
  price_range: string;
  tariffs: string;
  certifications: string[];
  risks: string[];
  confidence: string;
}

interface MarketResearchResult {
  product: string;
  countries: CountryResearch[];
  research_id: number;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { product, countries, industry } = body;
    if (!product || !Array.isArray(countries) || countries.length === 0) {
      return NextResponse.json({ error: 'Product and target countries are required' }, { status: 400 });
    }

    const client = await db();

    // 1) 联网获取市场趋势线索（补充实时事实）
    let searchSnippet = '';
    try {
      const searchRes = await aiSearch(
        req.headers,
        `${product} ${industry || ''} export market demand import trends`,
        5,
      );
      searchSnippet = (searchRes.web_items ?? [])
        .map((it) => `${it.title}: ${it.snippet}`)
        .slice(0, 5)
        .join('\n');
    } catch {
      searchSnippet = '';
    }

    // 2) LLM 生成逐国市场调研
    const system = `You are a global market research analyst specializing in cross-border B2B trade. `
      + `Research the export market for a product in the given target countries. `
      + `Return a STRICT JSON object (no markdown) with shape: `
      + `{"countries":[{"country":string,"rank":number(1=most attractive),"market_demand":string,`
      + `"import_scale":string,"price_range":string,"tariffs":string,"certifications":string[],`
      + `"risks":string[],"confidence":string("high"|"medium"|"low")}]}. `
      + `Use the web search snippets as supplementary evidence, and combine with your domain knowledge. `
      + `Be specific about numbers and regulations where possible.`;

    const user = `Product: ${product}\nIndustry: ${industry || 'N/A'}\nTarget countries: ${countries.join(', ')}\n`
      + (searchSnippet ? `Web search evidence:\n${searchSnippet}` : 'No web evidence available.');

    const result = await aiJson<{ countries: CountryResearch[] }>(req.headers, system, user, 0.3);
    const ranked = result.countries.slice(0, countries.length);

    // 3) 持久化
    const { data, error } = await client
      .from('market_researches')
      .insert({
        product_id: null,
        country: countries.join(','),
        industry: industry || null,
        report: { countries: ranked },
        source_links: searchSnippet ? [{ note: 'web search evidence' }] : [],
        confidence: ranked.every((c) => c.confidence === 'high') ? 'high' : 'medium',
      })
      .select('id')
      .single();
    if (error) throw new Error(error.message);

    return NextResponse.json<{ research: MarketResearchResult }>({
      research: { product, countries: ranked, research_id: data.id },
    });
  } catch (e) {
    console.error('[market-research] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Research failed' },
      { status: 500 },
    );
  }
}
