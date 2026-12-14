'use client';

import { useEffect, useState } from 'react';
import { Network, Loader2, Play, CheckCircle2, XCircle } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface AgentRow {
  id: number;
  agent_key: string;
  name: string;
  name_zh: string;
  description: string;
  status: string;
}

interface WorkflowRow {
  id: number;
  workflow_key: string;
  name: string;
  name_zh: string;
  description: string;
  status: string;
}

export default function AgentCenterPage() {
  const { t } = useI18n();
  const [agents, setAgents] = useState<AgentRow[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/agent-center')
      .then((r) => r.json())
      .then((d) => {
        setAgents(d.agents ?? []);
        setWorkflows(d.workflows ?? []);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const runWorkflow = async (key: string) => {
    setRunning(key);
    try {
      const res = await fetch('/api/workflow-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workflow_key: key }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Run failed');
    } catch {
      // 保留错误显示由 task center 处理
    } finally {
      setRunning(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">{t.agentCenter.chiefAgent}</h3>
        <div className="flex items-start gap-4 rounded-lg bg-blue-50 p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
            <Network className="h-5 w-5" />
          </div>
          <div>
            <div className="font-semibold text-slate-900">Chief AI Sales Agent</div>
            <p className="mt-1 text-sm text-slate-600">
              {agents.find((a) => a.agent_key === 'chief_sales_agent')?.description ??
                'Understand user intent, decompose tasks, orchestrate agents and workflows, integrate results'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">{t.agentCenter.agents}</h3>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-700" />
            <span className="text-sm text-slate-500">{t.common.loading}</span>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {agents.filter((a) => a.agent_key !== 'chief_sales_agent').map((a) => (
              <div key={a.id} className="rounded-lg border border-slate-100 p-4 transition-shadow hover:shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-900">{a.name}</span>
                  <span className="flex items-center gap-1 text-xs text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {t.agentCenter.agentStatus}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{a.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">{t.agentCenter.workflows}</h3>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-700" />
            <span className="text-sm text-slate-500">{t.common.loading}</span>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {workflows.map((w) => (
              <div key={w.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="text-sm font-medium text-slate-900">{w.name}</div>
                  <div className="text-xs text-slate-500">{w.description}</div>
                </div>
                <button
                  onClick={() => runWorkflow(w.workflow_key)}
                  disabled={running === w.workflow_key}
                  className="flex items-center gap-1.5 rounded-md border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 disabled:opacity-50"
                >
                  {running === w.workflow_key ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  {t.agentCenter.runWorkflow}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
