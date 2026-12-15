import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { aiJson } from '@/lib/ai';

export const dynamic = 'force-dynamic';

interface ProductAnalysis {
  product_name: string;
  category: string;
  hs_code: string;
  export_score: number;
  price_min: number;
  price_max: number;
  recommended_countries: string[];
  buyer_types: string[];
  opportunities: string[];
  improvement: string[];
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, category, hs_code, description } = body;
    if (!name) {
      return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
    }

    const client = await db();
    const { data, error } = await client
      .from('products')
      .insert({ name, category: category || null, hs_code: hs_code || null, description: description || null })
      .select('id, name, category, hs_code')
      .single();
    if (error) throw new Error(error.message);

    // 真实 AI 产品分析：评估出口潜力、定价、目标市场与买家类型
    const system = `You are a senior B2B export analyst for Chinese manufacturers selling globally. `
      + `Analyze the export potential of a product and return a STRICT JSON object (no markdown, no extra text) with exactly these fields: `
      + `{"product_name":string,"category":string,"hs_code":string,"export_score":number(0-100),"price_min":number(USD),`
      + `"price_max":number(USD),"recommended_countries":string[](2-5 target countries with reasons embedded in analysis),`
      + `"buyer_types":string[](2-4 typical B2B buyer types),"opportunities":string[](2-4 market opportunities),`
      + `"improvement":string[](2-4 product/export improvement suggestions)}. `
      + `Be concrete, data-driven and practical.`;

    const user = `Product: ${name}\nCategory: ${category || 'N/A'}\nHS Code: ${hs_code || 'N/A'}\nDescription: ${description || 'N/A'}`;

    const analysis = await aiJson<ProductAnalysis>(req.headers, system, user, 0.3);

    // 持久化分析结果到 specs
    await client
      .from('products')
      .update({ specs: { analysis, analyzed_at: new Date().toISOString() } })
      .eq('id', data.id);

    return NextResponse.json({ analysis, product: data });
  } catch (e) {
    console.error('[product-analysis] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Analysis failed' },
      { status: 500 },
    );
  }
}
