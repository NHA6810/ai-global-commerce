import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const client = await db();
    const { data: task, error } = await client
      .from('tasks')
      .update({
        status: 'running',
        progress: 10,
        current_step: 'Re-running workflow',
        result_summary: null,
        result_count: null,
        error_message: null,
        started_at: new Date().toISOString(),
        finished_at: null,
      })
      .eq('id', Number(id))
      .select('id')
      .single();
    if (error) throw new Error(error.message);

    setTimeout(async () => {
      try {
        const c = await db();
        await c
          .from('tasks')
          .update({
            status: 'completed',
            progress: 100,
            current_step: 'Workflow completed',
            result_summary: 'Re-run completed.',
            result_count: 3,
            finished_at: new Date().toISOString(),
          })
          .eq('id', Number(id));
      } catch {
        // 忽略
      }
    }, 5000);

    return NextResponse.json({ task });
  } catch (e) {
    console.error('[tasks rerun] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Re-run failed' },
      { status: 500 },
    );
  }
}
