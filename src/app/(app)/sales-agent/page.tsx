'use client';

import { useState } from 'react';
import { Bot, Loader2, Send, MessageSquareReply } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface EmailResult {
  id: number;
  subject: string;
  body: string;
  status: string;
}

interface ReplyAnalysis {
  classification: string;
  intent: string;
  next_action: string;
}

export default function SalesAgentPage() {
  const { t } = useI18n();
  const [mode, setMode] = useState<'outreach' | 'reply'>('outreach');
  const [product, setProduct] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyBackground, setCompanyBackground] = useState('');
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(false);
  const [emails, setEmails] = useState<EmailResult[]>([]);
  const [analysis, setAnalysis] = useState<ReplyAnalysis | null>(null);
  const [error, setError] = useState('');

  const runOutreach = async () => {
    if (!companyName.trim() || !product.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/sales-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product, company_name: companyName, company_background: companyBackground }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setEmails((prev) => [data.email, ...prev]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  const runReplyAnalysis = async () => {
    if (!replyText.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/reply-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply: replyText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      setAnalysis(data.analysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex gap-2">
            <button
              onClick={() => setMode('outreach')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${mode === 'outreach' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              {t.salesAgent.newEmail}
            </button>
            <button
              onClick={() => setMode('reply')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${mode === 'reply' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              {t.salesAgent.replyAnalysis}
            </button>
          </div>

          {mode === 'outreach' ? (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">{t.crm.companyName}</label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">{t.productResearch.productName}</label>
                <input
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">{t.salesAgent.customerBackground}</label>
                <textarea
                  value={companyBackground}
                  onChange={(e) => setCompanyBackground(e.target.value)}
                  rows={3}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={runOutreach}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {t.salesAgent.newEmail}
              </button>
              <p className="text-xs text-slate-400">{t.salesAgent.reviewQueue}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">{t.salesAgent.replyAnalysis}</label>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={5}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  placeholder="Paste customer reply here..."
                />
              </div>
              <button
                onClick={runReplyAnalysis}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquareReply className="h-4 w-4" />}
                {t.salesAgent.replyAnalysis}
              </button>
              {analysis && (
                <div className="space-y-2 rounded-lg border border-slate-100 p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">{t.salesAgent.replyAnalysis}:</span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                      {analysis.classification}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-500">{t.salesAgent.purchaseIntent}:</span> {analysis.intent}
                  </div>
                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-500">{t.salesAgent.nextAction}:</span> {analysis.next_action}
                  </div>
                </div>
              )}
            </div>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-slate-800">{t.salesAgent.newEmail}</h3>
        {emails.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Bot className="mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-400">{t.common.empty}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {emails.map((e) => (
              <div key={e.id} className="rounded-lg border border-slate-100 p-4">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">{e.subject}</span>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700">{t.marketing.pending}</span>
                </div>
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-600">{e.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
