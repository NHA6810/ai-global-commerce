import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { product, countries, customer_type, industry } = body;
    if (!product) {
      return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
    }

    const client = await db();

    // 先创建任务记录（Buyer Discovery Workflow）
    const { data: taskData, error: taskErr } = await client
      .from('tasks')
      .insert({
        task_type: 'buyer_discovery',
        natural_language: `Find buyers for ${product} in ${(countries ?? []).join(', ')} (${customer_type ?? ''})`,
        status: 'running',
        current_step: 'Searching company directories',
      })
      .select('id')
      .single();
    if (taskErr) throw new Error(taskErr.message);

    // 示例买家数据（真实工作流将调用外部数据源）
    const seedBuyers: Array<Omit<Buyer, 'id'>> = [
      {
        company_name: 'AutoKomponent GmbH',
        country: 'Germany',
        website: 'https://example.com/autokomponent',
        industry: 'Automotive Components',
        match_score: 92,
        match_grade: 'A',
        evidence: 'High product match: automotive parts manufacturer; industry match confirmed',
        contact_person: 'Unknown',
        job_title: 'Procurement Manager',
        business_email: 'Unknown',
      },
      {
        company_name: 'Nordic Precision AB',
        country: 'Sweden',
        website: 'https://example.com/nordicprecision',
        industry: 'Industrial Equipment',
        match_score: 85,
        match_grade: 'A',
        evidence: 'Industrial equipment manufacturer with CNC outsourcing needs',
        contact_person: 'Unknown',
        job_title: 'Supply Chain Director',
        business_email: 'Unknown',
      },
      {
        company_name: 'Kansai Machinery Co.',
        country: 'Japan',
        website: 'https://example.com/kansaimachinery',
        industry: 'Machinery',
        match_score: 78,
        match_grade: 'B',
        evidence: 'Machinery maker; partial product overlap, needs verification',
        contact_person: 'Unknown',
        job_title: 'Unknown',
        business_email: 'Unknown',
      },
      {
        company_name: 'American Industrial Supply',
        country: 'USA',
        website: 'https://example.com/americanindustrial',
        industry: 'Industrial Distribution',
        match_score: 72,
        match_grade: 'B',
        evidence: 'Distributor with broad industrial catalog',
        contact_person: 'Unknown',
        job_title: 'Unknown',
        business_email: 'Unknown',
      },
    ];

    const inserts = seedBuyers.map((b) => ({
      name: b.company_name,
      country: b.country,
      website: b.website,
      industry: b.industry,
      purchasing_potential: b.match_score,
      match_grade: b.match_grade,
      score_evidence: { evidence: b.evidence },
      business_email: b.business_email,
      status: 'new',
      last_verified_date: new Date().toISOString().slice(0, 10),
    }));
    const { data: companyRows, error: insErr } = await client
      .from('companies')
      .insert(inserts)
      .select('id, name, country, website, industry, purchasing_potential, match_grade, score_evidence, business_email');
    if (insErr) throw new Error(insErr.message);

    const buyers = (companyRows ?? []).map((r: Record<string, unknown>) => ({
      id: r.id as number,
      company_name: r.name as string,
      country: r.country as string,
      website: r.website as string,
      industry: r.industry as string,
      match_score: r.purchasing_potential as number,
      match_grade: r.match_grade as string,
      evidence: ((r.score_evidence as { evidence?: string })?.evidence) ?? '',
      contact_person: 'Unknown',
      job_title: 'Unknown',
      business_email: (r.business_email as string) ?? '',
    }));

    // 更新任务状态
    await client
      .from('tasks')
      .update({ status: 'completed', progress: 100, result_count: buyers.length, finished_at: new Date().toISOString() })
      .eq('id', taskData.id);

    return NextResponse.json({ buyers, task_id: taskData.id });
  } catch (e) {
    console.error('[buyer-finder] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Discovery failed' },
      { status: 500 },
    );
  }
}

interface Buyer {
  id: number;
  company_name: string;
  country: string;
  website: string;
  industry: string;
  match_score: number;
  match_grade: string;
  evidence: string;
  contact_person: string;
  job_title: string;
  business_email: string;
}
