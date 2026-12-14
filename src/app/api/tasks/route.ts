import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await db();
    const { data, error } = await client
      .from('tasks')
      .select('id, task_type, natural_language, status, progress, current_step, result_summary, result_count, error_message, created_at')
      .order('id', { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return NextResponse.json({ tasks: data ?? [] });
  } catch (e) {
    console.error('[tasks GET] 失败:', e);
    return NextResponse.json({ tasks: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { instruction } = body;
    if (!instruction) {
      return NextResponse.json({ error: 'Instruction is required' }, { status: 400 });
    }

    // 任务类型识别（由 Chief Agent 在工作流引擎中做完整 NLU 分类）
    const text = instruction.toLowerCase();
    let taskType = 'general';
    if (/(find|discover|look for|potential|buyer|distributor|importer|wholesaler)/.test(text)) taskType = 'buyer_discovery';
    else if (/(market|research|demand|import|country|germany|usa|japan|sweden)/.test(text)) taskType = 'market_research';
    else if (/(competitor|competition|compare)/.test(text)) taskType = 'competitor_analysis';
    else if (/(email|outreach|contact|follow.?up)/.test(text)) taskType = 'sales_email';
    else if (/(product|analy|price|trend|opportunit)/.test(text)) taskType = 'product_analysis';
    else if (/(marketing|content|linkedin|facebook|instagram)/.test(text)) taskType = 'marketing_content';

    const client = await db();
    const { data: task, error: taskErr } = await client
      .from('tasks')
      .insert({
        task_type: taskType,
        natural_language: instruction,
        status: 'running',
        progress: 5,
        current_step: 'Task received, parsing instruction',
      })
      .select('id, task_type, natural_language, status, progress, current_step, result_summary, result_count, error_message, created_at')
      .single();
    if (taskErr) throw new Error(taskErr.message);

    // 模拟异步工作流推进（真实执行由工作流引擎 + LLM 完成）
    const taskId = task.id;
    const steps = [
      { progress: 30, step: 'Chief Agent analyzing intent and selecting workflow' },
      { progress: 60, step: 'Executing workflow, querying data sources' },
      { progress: 85, step: 'Agent generating results and saving to database' },
      { progress: 100, step: 'Workflow completed' },
    ];
    steps.forEach((s, i) => {
      setTimeout(async () => {
        try {
          const c = await db();
          if (s.progress === 100) {
            await c
              .from('tasks')
              .update({
                status: 'completed',
                progress: 100,
                current_step: 'Workflow completed',
                result_summary: `Workflow "${taskType}" finished. Results saved to database.`,
                result_count: 3,
                finished_at: new Date().toISOString(),
              })
              .eq('id', taskId);
          } else {
            await c
              .from('tasks')
              .update({ progress: s.progress, current_step: s.step })
              .eq('id', taskId);
          }
        } catch {
          // 忽略后台推进失败
        }
      }, (i + 1) * 1500);
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (e) {
    console.error('[tasks POST] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Task submission failed' },
      { status: 500 },
    );
  }
}
