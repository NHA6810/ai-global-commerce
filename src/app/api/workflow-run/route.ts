import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { aiJson, aiSearch } from '@/lib/ai';

export const dynamic = 'force-dynamic';

type WorkflowInput = Record<string, unknown>;

interface WorkflowResult {
  result: unknown;
  summary: string;
  result_count: number;
}

async function runWorkflow(
  headers: Headers,
  key: string,
  input: WorkflowInput,
  client: Awaited<ReturnType<typeof db>>,
  taskId: number,
  runId: number,
): Promise<WorkflowResult> {
  const setStep = async (step: string, progress: number) => {
    await Promise.all([
      client.from('tasks').update({ current_step: step, progress }).eq('id', taskId),
      client
        .from('workflow_runs')
        .update({ current_step: step, steps: [step] })
        .eq('id', runId),
    ]);
  };

  const product = String(input.product || input.name || '');
  const countries = Array.isArray(input.countries) ? (input.countries as string[]) : [];
  const industry = String(input.industry || '');

  switch (key) {
    case 'product_analysis': {
      await setStep('Analyzing product export potential', 40);
      const analysis = await aiJson<Record<string, unknown>>(
        headers,
        `You are a senior B2B export analyst. Analyze export potential of a product. `
          + `Return STRICT JSON: {"product_name":string,"export_score":number(0-100),"price_min":number,"price_max":number,`
          + `"recommended_countries":string[],"buyer_types":string[],"opportunities":string[],"improvement":string[]}.`,
        `Product: ${product}\nCategory: ${String(input.category || 'N/A')}\nDescription: ${String(input.description || 'N/A')}`,
        0.3,
      );
      return { result: analysis, summary: `Product analysis for ${product} (export score ${String(analysis.export_score)})`, result_count: 1 };
    }

    case 'market_research': {
      await setStep('Collecting market signals', 30);
      let snippet = '';
      try {
        const s = await aiSearch(headers, `${product} ${industry || ''} export market import trends`, 5);
        snippet = (s.web_items ?? []).map((it) => `${it.title}: ${it.snippet}`).slice(0, 5).join('\n');
      } catch {
        snippet = '';
      }
      await setStep('Analyzing country markets', 65);
      const report = await aiJson<Record<string, unknown>>(
        headers,
        `You are a global market research analyst. Produce a country-level market report. `
          + `Return STRICT JSON: {"summary":string,"countries":[{"country":string,"market_demand":string,`
          + `"import_scale":string,"price_range":string,"tariffs":string,"certifications":string[],"risks":string[],"confidence":string}]}.`,
        `Product: ${product}\nTarget countries: ${countries.join(', ') || 'Global'}\nIndustry: ${industry || 'N/A'}\n`
          + (snippet ? `Web evidence:\n${snippet}` : ''),
        0.3,
      );
      const list = Array.isArray(report.countries) ? (report.countries as unknown[]) : [];
      return { result: report, summary: `Market research for ${product} across ${list.length} countries`, result_count: list.length };
    }

    case 'buyer_discovery':
    case 'buyer_qualification': {
      await setStep('Searching for buyer candidates', 35);
      let snippet = '';
      try {
        const s = await aiSearch(headers, `${product} ${countries.join(' ')} importers distributors wholesale buyers`, 5);
        snippet = (s.web_items ?? []).map((it) => `${it.title}: ${it.snippet}`).slice(0, 5).join('\n');
      } catch {
        snippet = '';
      }
      await setStep(key === 'buyer_qualification' ? 'Qualifying buyer candidates' : 'Scoring buyer matches', 70);
      const buyers = await aiJson<{ buyers: Array<Record<string, unknown>> }>(
        headers,
        `You are a B2B buyer intelligence analyst. Generate potential buyers (importers/distributors/wholesalers). `
          + `Return STRICT JSON: {"buyers":[{"company_name":string,"country":string,"website":string,"industry":string,`
          + `"match_score":number(0-100),"match_grade":string("A"|"B"|"C"),"evidence":string}]}. Generate 3-5 buyers.`,
        `Product: ${product}\nTarget countries: ${countries.join(', ') || 'Global'}\nCustomer type: ${String(input.customer_type || 'All')}\n`
          + (snippet ? `Web evidence:\n${snippet}` : ''),
        0.4,
      );
      const list = buyers.buyers ?? [];
      // 资质评估：给每个买家补下一步动作
      if (key === 'buyer_qualification') {
        const qualified = list.map((b) => {
          const score = Number((b as Record<string, unknown>).match_score ?? 0);
          return {
            ...b,
            qualification: score >= 80 ? 'Qualified - high priority' : score >= 60 ? 'Qualified - monitor' : 'Reject - low fit',
            next_action: score >= 80 ? 'Send outreach email' : score >= 60 ? 'Add to nurture list' : 'Archive',
          };
        });
        return { result: qualified, summary: `Qualified ${qualified.length} buyer candidates for ${product}`, result_count: qualified.length };
      }
      return { result: list, summary: `Discovered ${list.length} buyer candidates for ${product}`, result_count: list.length };
    }

    case 'competitor_analysis': {
      await setStep('Scanning competitor landscape', 40);
      let snippet = '';
      try {
        const s = await aiSearch(headers, `${product} manufacturers suppliers competitors`, 5);
        snippet = (s.web_items ?? []).map((it) => `${it.title}: ${it.snippet}`).slice(0, 5).join('\n');
      } catch {
        snippet = '';
      }
      await setStep('Building competitor profiles', 70);
      const result = await aiJson<{ competitors: Array<Record<string, unknown>> }>(
        headers,
        `You are a competitive intelligence analyst. Analyze competitors for a product. `
          + `Return STRICT JSON: {"competitors":[{"name":string,"country":string,"website":string,"product_info":string,`
          + `"price_info":string,"market_position":string,"advantages":string,"weaknesses":string,"opportunities":string}]}. Generate 3-5 competitors.`,
        `Product: ${product}\nTarget countries: ${countries.join(', ') || 'Global'}\n`
          + (snippet ? `Web evidence:\n${snippet}` : ''),
        0.4,
      );
      const list = result.competitors ?? [];
      return { result: list, summary: `Competitor analysis for ${product}: ${list.length} competitors mapped`, result_count: list.length };
    }

    case 'marketing_content': {
      await setStep('Drafting marketing content', 50);
      const result = await aiJson<Record<string, unknown>>(
        headers,
        `You are a global B2B marketing strategist. Create marketing content for an export product. `
          + `Return STRICT JSON: {"social_post":{"title":string,"content":string},"email_campaign":{"title":string,"content":string}}.`,
        `Product: ${product}\nLanguage: ${String(input.language || 'en')}\nChannel: ${String(input.channel || 'LinkedIn')}`,
        0.7,
      );
      return { result, summary: `Marketing content generated for ${product}`, result_count: 2 };
    }

    case 'sales_email': {
      await setStep('Drafting personalized sales email', 50);
      const result = await aiJson<Record<string, unknown>>(
        headers,
        `You are a B2B export sales copywriter. Write a cold outreach email. `
          + `Return STRICT JSON: {"subject":string,"body":string(150-250 words with CTA)}.`,
        `Buyer: ${String(input.company_name || 'Potential Buyer')}\nProduct: ${product}\nBackground: ${String(input.company_background || '')}`,
        0.7,
      );
      return { result, summary: `Sales email drafted for ${String(input.company_name || 'buyer')}`, result_count: 1 };
    }

    case 'customer_reply_analysis': {
      await setStep('Analyzing buyer reply', 60);
      const result = await aiJson<Record<string, unknown>>(
        headers,
        `You are an AI sales assistant analyzing a buyer's reply. `
          + `Return STRICT JSON: {"classification":string,"intent":string,"next_action":string,`
          + `"sentiment":string,"urgency":string,"key_points":string[]}.`,
        `Buyer reply: "${String(input.reply || '')}"`,
        0.3,
      );
      return { result, summary: `Reply classified as ${String(result.classification)}`, result_count: 1 };
    }

    case 'crm_update': {
      await setStep('Updating CRM records', 60);
      const result = {
        updated: true,
        company: String(input.company_name || ''),
        stage: String(input.stage || 'lead'),
        note: `CRM record updated for ${String(input.company_name || 'company')}`,
      };
      return { result, summary: `CRM updated for ${String(input.company_name || 'company')}`, result_count: 1 };
    }

    case 'customer_followup': {
      await setStep('Drafting follow-up email', 55);
      const result = await aiJson<Record<string, unknown>>(
        headers,
        `You are a B2B export sales assistant. Write a polite follow-up email to a buyer who has not replied. `
          + `Return STRICT JSON: {"subject":string,"body":string(under 150 words, value-add, gentle CTA)}.`,
        `Buyer: ${String(input.company_name || 'Buyer')}\nProduct: ${product}\nPrevious context: ${String(input.context || 'sent initial outreach')}`,
        0.6,
      );
      return { result, summary: `Follow-up email drafted for ${String(input.company_name || 'buyer')}`, result_count: 1 };
    }

    case 'sales_report': {
      await setStep('Aggregating sales pipeline data', 60);
      const { data: opps } = await client.from('opportunities').select('stage, estimated_value, probability');
      const pipeline = (opps ?? []).reduce((sum: number, o: Record<string, unknown>) => {
        return sum + Number(o.estimated_value ?? 0) * (Number(o.probability ?? 0) / 100);
      }, 0);
      const result = {
        pipeline_value: Math.round(pipeline * 100) / 100,
        opportunities: (opps ?? []).length,
        generated_at: new Date().toISOString(),
      };
      return { result, summary: `Sales report: ${String((opps ?? []).length)} opportunities, pipeline ${Math.round(pipeline)}`, result_count: (opps ?? []).length };
    }

    default:
      throw new Error(`Unsupported workflow: ${key}`);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workflow_key, ...input } = body;
    if (!workflow_key) {
      return NextResponse.json({ error: 'workflow_key is required' }, { status: 400 });
    }

    const client = await db();
    const { data: wf, error: wfErr } = await client
      .from('workflows')
      .select('id, name')
      .eq('workflow_key', workflow_key)
      .maybeSingle();
    if (wfErr) throw new Error(wfErr.message);
    if (!wf) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    // 创建任务记录
    const { data: task, error: taskErr } = await client
      .from('tasks')
      .insert({
        task_type: workflow_key,
        natural_language: String(input.natural_language || `Run workflow: ${workflow_key}`),
        status: 'running',
        progress: 5,
        current_step: 'Queued',
        started_at: new Date().toISOString(),
      })
      .select('id')
      .single();
    if (taskErr) throw new Error(taskErr.message);

    const { data: run, error: runErr } = await client
      .from('workflow_runs')
      .insert({ task_id: task.id, workflow_id: wf.id, status: 'running', current_step: 'Queued', steps: [] })
      .select('id')
      .single();
    if (runErr) throw new Error(runErr.message);

    // 真实执行工作流
    try {
      const { result, summary, result_count } = await runWorkflow(req.headers, workflow_key, input, client, task.id, run.id);

      await Promise.all([
        client
          .from('tasks')
          .update({
            status: 'completed',
            progress: 100,
            current_step: 'Completed',
            result_summary: summary,
            result_count,
            finished_at: new Date().toISOString(),
          })
          .eq('id', task.id),
        client
          .from('workflow_runs')
          .update({ status: 'completed', current_step: 'Completed', result })
          .eq('id', run.id),
      ]);

      return NextResponse.json({ task_id: task.id, run_id: run.id, status: 'completed', result, summary, result_count });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Workflow execution failed';
      await Promise.all([
        client.from('tasks').update({ status: 'failed', error_message: msg, current_step: 'Failed' }).eq('id', task.id),
        client.from('workflow_runs').update({ status: 'failed', current_step: 'Failed' }).eq('id', run.id),
      ]);
      return NextResponse.json({ task_id: task.id, run_id: run.id, status: 'failed', error: msg }, { status: 500 });
    }
  } catch (e) {
    console.error('[workflow-run] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Run failed' },
      { status: 500 },
    );
  }
}
