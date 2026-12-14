'use client';

import { useEffect, useRef, useState } from 'react';
import { Sparkles, Loader2, Send, Clock, CheckCircle2, XCircle, PlayCircle, History } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface TaskRow {
  id: number;
  task_type: string;
  natural_language: string;
  status: string;
  progress: number;
  current_step: string;
  result_summary: string;
  result_count: number;
  error_message: string;
  created_at: string;
}

export default function TaskCenterPage() {
  const { t } = useI18n();
  const [input, setInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [error, setError] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      if (data.tasks) setTasks(data.tasks);
    } catch {
      // 忽略加载失败
    }
  };

  useEffect(() => {
    loadTasks();
    timerRef.current = setInterval(loadTasks, 5000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const submit = async () => {
    if (!input.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instruction: input.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Task submission failed');
      setInput('');
      await loadTasks();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Task submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const rerun = async (id: number) => {
    try {
      await fetch(`/api/tasks/${id}/rerun`, { method: 'POST' });
      await loadTasks();
    } catch {
      // 忽略
    }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: 'bg-slate-100 text-slate-600',
      running: 'bg-blue-50 text-blue-700',
      completed: 'bg-emerald-50 text-emerald-700',
      failed: 'bg-red-50 text-red-700',
    };
    return map[status] ?? 'bg-slate-100 text-slate-600';
  };

  const statusText = (status: string) => {
    const map: Record<string, string> = {
      pending: t.taskCenter.pending,
      running: t.taskCenter.running,
      completed: t.taskCenter.completed,
      failed: t.taskCenter.failed,
    };
    return map[status] ?? status;
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-blue-700" />
          <h3 className="text-sm font-semibold text-slate-800">{t.taskCenter.title}</h3>
        </div>
        <div className="flex items-start gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit();
            }}
            rows={3}
            className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder={t.taskCenter.placeholder}
          />
          <button
            onClick={submit}
            disabled={submitting}
            className="flex shrink-0 items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {t.taskCenter.submit}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-400">{t.taskCenter.example}</p>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3">
          <History className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-800">{t.taskCenter.history}</span>
        </div>
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Clock className="mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-400">{t.common.empty}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <div key={task.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900">{task.natural_language}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">{task.task_type}</span>
                      <span className={cn('rounded-full px-2 py-0.5 font-medium', statusBadge(task.status))}>
                        {statusText(task.status)}
                      </span>
                      {task.result_count > 0 && <span>{task.result_count} results</span>}
                      <span className="text-slate-400">
                        {new Date(task.created_at).toLocaleString()}
                      </span>
                    </div>
                    {task.status === 'running' && (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{ width: `${task.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-500">{task.current_step}</span>
                      </div>
                    )}
                    {task.status === 'completed' && task.result_summary && (
                      <div className="mt-1.5 text-xs text-slate-600">{task.result_summary}</div>
                    )}
                    {task.status === 'failed' && task.error_message && (
                      <div className="mt-1.5 text-xs text-red-600">{task.error_message}</div>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {task.status === 'completed' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                    {task.status === 'failed' && <XCircle className="h-4 w-4 text-red-500" />}
                    {task.status === 'running' && <Loader2 className="h-4 w-4 animate-spin text-blue-600" />}
                    {(task.status === 'completed' || task.status === 'failed') && (
                      <button
                        onClick={() => rerun(task.id)}
                        title={t.taskCenter.rerun}
                        className="flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-50"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        {t.taskCenter.rerun}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
