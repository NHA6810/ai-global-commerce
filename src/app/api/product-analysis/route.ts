import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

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

    // 产品分析：先入库并返回结构化结果（真实数据由 LLM 工作流填充）
    const analysis = {
      product_name: name,
      category: category || 'Uncategorized',
      hs_code: hs_code || 'Unknown',
      export_score: 0,
      price_min: 0,
      price_max: 0,
      recommended_countries: [],
      buyer_types: [],
      opportunities: [],
      improvement: [],
      pending: true,
    };

    return NextResponse.json({ analysis, product: data });
  } catch (e) {
    console.error('[product-analysis] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Analysis failed' },
      { status: 500 },
    );
  }
}
