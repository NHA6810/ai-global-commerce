import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { aiJson, aiSearch } from '@/lib/ai';

export const dynamic = 'force-dynamic';

interface BuyerCandidate {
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

interface Buyer extends BuyerCandidate {
  id: number;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { product, countries, customer_type, industry } = body;
    if (!product) {
      return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
    }
    const targetCountries = Array.isArray(countries) && countries.length > 0 ? countries : ['USA', 'Germany'];

    const client = await db();

    // 创建任务记录（Buyer Discovery Workflow）
    const { data: taskData, error: taskErr } = await client
      .from('tasks')
      .insert({
        task_type: 'buyer_discovery',
        natural_language: `Find buyers for ${product} in ${targetCountries.join(', ')} (${customer_type ?? ''})`,
        status: 'running',
        progress: 20,
        current_step: 'Analyzing target market and buyer profile',
      })
      .select('id')
      .single();
    if (taskErr) throw new Error(taskErr.message);

    // 联网搜索潜在买家线索
    let searchSnippet = '';
    try {
      const searchRes = await aiSearch(
        req.headers,
        `${product} ${targetCountries.join(' ')} importers distributors wholesale buyers ${customer_type || ''}`,
        5,
      );
      searchSnippet = (searchRes.web_items ?? [])
        .map((it) => `${it.title}: ${it.snippet}`)
        .slice(0, 5)
        .join('\n');
    } catch {
      searchSnippet = '';
    }

    // LLM 生成潜在买家画像
    const system = `You are a B2B buyer intelligence analyst. Given a product and target countries, `
      + `generate realistic potential buyers (importers, distributors, wholesalers, or end manufacturers). `
      + `Return a STRICT JSON object (no markdown) with shape: `
      + `{"buyers":[{"company_name":string,"country":string,"website":string,"industry":string,`
      + `"match_score":number(0-100),"match_grade":string("A"|"B"|"C"),"evidence":string,`
      + `"contact_person":string,"job_title":string,"business_email":string}]}. `
      + `Generate 2-3 buyers per target country (4-6 total). Use web search snippets as evidence when available; `
      + `for contacts, provide plausible generic role-based email patterns when specific ones are unknown. `
      + `Match scores must reflect realistic fit for the product.`;

    const user = `Product: ${product}\nTarget countries: ${targetCountries.join(', ')}\n`
      + `Customer type: ${customer_type || 'All (importer/distributor/wholesaler)'}\nIndustry: ${industry || 'N/A'}\n`
      + (searchSnippet ? `Web search evidence:\n${searchSnippet}` : 'No web evidence available.');

    const result = await aiJson<{ buyers: BuyerCandidate[] }>(req.headers, system, user, 0.4);
    const candidates = result.buyers.slice(0, 6);

    await client
      .from('tasks')
      .update({ progress: 60, current_step: 'Qualifying and scoring buyer candidates' })
      .eq('id', taskData.id);

    // 写入公司库
    const inserts = candidates.map((b) => ({
      name: b.company_name,
      country: b.country,
      website: b.website || null,
      industry: b.industry || null,
      purchasing_potential: b.match_score,
      match_grade: b.match_grade,
      score_evidence: { evidence: b.evidence },
      business_email: b.business_email || null,
      status: 'new',
      last_verified_date: new Date().toISOString().slice(0, 10),
    }));
    const { data: companyRows, error: insErr } = await client
      .from('companies')
      .insert(inserts)
      .select('id, name, country, website, industry, purchasing_potential, match_grade, score_evidence, business_email');
    if (insErr) throw new Error(insErr.message);

    const buyers: Buyer[] = (companyRows ?? []).map((r: Record<string, unknown>) => ({
      id: r.id as number,
      company_name: r.name as string,
      country: r.country as string,
      website: (r.website as string) ?? '',
      industry: (r.industry as string) ?? '',
      match_score: r.purchasing_potential as number,
      match_grade: r.match_grade as string,
      evidence: ((r.score_evidence as { evidence?: string })?.evidence) ?? '',
      contact_person: 'Unknown',
      job_title: 'Unknown',
      business_email: (r.business_email as string) ?? '',
    }));

    // 更新任务完成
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
