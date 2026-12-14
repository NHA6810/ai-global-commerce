'use client';

import { useState } from 'react';
import { Loader2, UserSearch, Download, FileSpreadsheet } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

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

export default function BuyerFinderPage() {
  const { t } = useI18n();
  const [product, setProduct] = useState('');
  const [countries, setCountries] = useState('');
  const [customerType, setCustomerType] = useState('Distributors');
  const [industry, setIndustry] = useState('');
  const [loading, setLoading] = useState(false);
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [error, setError] = useState('');

  const customerTypes = [
    { key: 'Importers', label: t.buyerFinder.importers },
    { key: 'Distributors', label: t.buyerFinder.distributors },
    { key: 'Wholesalers', label: t.buyerFinder.wholesalers },
    { key: 'Manufacturers', label: t.buyerFinder.manufacturers },
    { key: 'OEM Buyers', label: t.buyerFinder.oemBuyers },
    { key: 'Retailers', label: t.buyerFinder.retailers },
    { key: 'Brand Owners', label: t.buyerFinder.brandOwners },
  ];

  const run = async () => {
    if (!product.trim()) {
      setError('Product name is required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/buyer-finder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product,
          countries: countries.split(',').map((c) => c.trim()).filter(Boolean),
          customer_type: customerType,
          industry,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Discovery failed');
      setBuyers(data.buyers ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Discovery failed');
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    if (buyers.length === 0) return;
    const header = ['Company', 'Country', 'Website', 'Industry', 'Score', 'Grade', 'Contact', 'Email'];
    const rows = buyers.map((b) => [b.company_name, b.country, b.website, b.industry, b.match_score, b.match_grade, b.contact_person, b.business_email]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'buyers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportExcel = () => {
    if (buyers.length === 0) return;
    const header = ['Company', 'Country', 'Website', 'Industry', 'Score', 'Grade', 'Contact', 'Job Title', 'Email'];
    const rows = buyers.map((b) => [b.company_name, b.country, b.website, b.industry, b.match_score, b.match_grade, b.contact_person, b.job_title, b.business_email]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'buyers.xls';
    a.click();
    URL.revokeObjectURL(url);
  };

  const gradeBadge = (grade: string) => {
    if (grade === 'A') return 'bg-emerald-50 text-emerald-700';
    if (grade === 'B') return 'bg-amber-50 text-amber-700';
    return 'bg-slate-100 text-slate-600';
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.buyerFinder.productName}</label>
            <input
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="CNC Precision Machined Parts"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.buyerFinder.targetCountries}</label>
            <input
              value={countries}
              onChange={(e) => setCountries(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="Germany, Japan, USA"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.buyerFinder.customerType}</label>
            <select
              value={customerType}
              onChange={(e) => setCustomerType(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              {customerTypes.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t.buyerFinder.targetIndustry}</label>
            <input
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="Automotive, Medical Devices"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={run}
            disabled={loading}
            className="flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserSearch className="h-4 w-4" />}
            {t.buyerFinder.findBuyers}
          </button>
          <button
            onClick={exportCsv}
            disabled={buyers.length === 0}
            className="flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> {t.buyerFinder.exportCsv}
          </button>
          <button
            onClick={exportExcel}
            disabled={buyers.length === 0}
            className="flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4" /> {t.buyerFinder.exportExcel}
          </button>
          {error && <span className="text-sm text-red-600">{error}</span>}
        </div>
        <p className="mt-3 text-xs text-slate-400">{t.buyerFinder.unverified}</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-20">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-700" />
          <span className="text-sm text-slate-500">{t.common.loading}</span>
        </div>
      ) : buyers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-20 text-center">
          <UserSearch className="mb-2 h-8 w-8 text-slate-300" />
          <p className="text-sm text-slate-400">{t.common.empty}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">{t.buyerFinder.companyName}</th>
                <th className="px-4 py-3 font-medium">{t.buyerFinder.country}</th>
                <th className="px-4 py-3 font-medium">{t.buyerFinder.industry}</th>
                <th className="px-4 py-3 font-medium">{t.buyerFinder.matchScore}</th>
                <th className="px-4 py-3 font-medium">{t.buyerFinder.matchGrade}</th>
                <th className="px-4 py-3 font-medium">{t.crm.contactPerson}</th>
                <th className="px-4 py-3 font-medium">{t.crm.email}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {buyers.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{b.company_name}</div>
                    <div className="text-xs text-slate-400">{b.evidence}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{b.country}</td>
                  <td className="px-4 py-3 text-slate-600">{b.industry}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-blue-700">{b.match_score}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', gradeBadge(b.match_grade))}>
                      {b.match_grade}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{b.contact_person || t.common.unknown}</td>
                  <td className="px-4 py-3 text-slate-600">{b.business_email || t.common.unverified}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
