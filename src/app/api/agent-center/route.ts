import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await db();
    const [agentsRes, workflowsRes] = await Promise.all([
      client.from('agents').select('id, agent_key, name, name_zh, description, status').order('id'),
      client.from('workflows').select('id, workflow_key, name, name_zh, description, status').order('id'),
    ]);
    if (agentsRes.error) throw new Error(agentsRes.error.message);
    if (workflowsRes.error) throw new Error(workflowsRes.error.message);
    return NextResponse.json({ agents: agentsRes.data ?? [], workflows: workflowsRes.data ?? [] });
  } catch (e) {
    console.error('[agent-center] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Query failed' },
      { status: 500 },
    );
  }
}
