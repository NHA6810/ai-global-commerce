import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { category } = body;

    const seeds = [
      { name: 'Mini Resistance Bands Set', demand_score: 92, competition: 'Medium', avg_margin: '52%' },
      { name: 'Smart Posture Corrector', demand_score: 86, competition: 'Low', avg_margin: '48%' },
      { name: 'Foldable Massage Gun', demand_score: 81, competition: 'High', avg_margin: '35%' },
      { name: 'Resistance Loop Bands', demand_score: 78, competition: 'Medium', avg_margin: '55%' },
    ].filter((s) => !category || category.toLowerCase().includes('fit') || category.toLowerCase().includes('home'));

    const items = seeds.map((s, i) => ({ id: i + 1, ...s }));
    return NextResponse.json({ trends: items });
  } catch (e) {
    console.error('[ecommerce-trends] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Analysis failed' },
      { status: 500 },
    );
  }
}
