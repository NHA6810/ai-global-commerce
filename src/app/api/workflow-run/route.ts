import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { workflow_key } = body;
    if (!workflow_key) {
      return NextResponse.json({ error: 'workflow_key is required' }, { status: 400 });
    }

    const client = await db();
    const { data: wf, error: wfErr } = await client
      .from('workflows')
      .select('id')
      .eq('workflow_key', workflow_key)
      .maybeSingle();
    if (wfErr) throw new Error(wfErr.message);
    if (!wf) {
      return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
    }

    // 创建任务记录
    const { data: task, error: taskErr } = await client
      .from('tasks')
      .insert({ task_type: workflow_key, natural_language: `Run workflow: ${workflow_key}`, status: 'running', progress: 0, current_step: 'Starting' })
      .select('id')
      .single();
    if (taskErr) throw new Error(taskErr.message);

    const { error: runErr } = await client
      .from('workflow_runs')
      .insert({ task_id: task.id, workflow_id: wf.id, status: 'running', current_step: 'Queued', steps: [] });
    if (runErr) throw new Error(runErr.message);

    return NextResponse.json({ task_id: task.id, status: 'running' });
  } catch (e) {
    console.error('[workflow-run] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Run failed' },
      { status: 500 },
    );
  }
}
