import { useEffect, useState } from 'react';
import api, { apiBaseUrl } from '../api.js';

const toDateInput = (value) => (value ? String(value).slice(0, 10) : '');

function DataPanel({ title, children, actions }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default function ReportPage() {
  const [report, setReport] = useState({ rows: [], generatedAt: '' });
  const [error, setError] = useState('');

  const load = async () => {
    const res = await api.get('/reports/customer-vehicle-reservations');
    setReport(res.data);
  };

  useEffect(() => {
    load().catch((err) => setError(err?.response?.data?.message || 'Failed to load report'));
  }, []);

  const exportCsv = async () => {
    const res = await fetch(`${apiBaseUrl}/reports/customer-vehicle-reservations.csv`, { credentials: 'include' });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `vrs_report_${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DataPanel
      title="Reservation Rental Report"
      actions={
        <>
          <button onClick={load} className="rounded border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">Refresh</button>
          <button onClick={exportCsv} className="rounded border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">CSV</button>
          <button onClick={() => window.print()} className="rounded bg-teal-800 px-3 py-2 text-sm font-semibold text-white">Print</button>
        </>
      }
    >
      {error ? <p className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded border border-slate-200 bg-slate-50 p-3 text-sm">Records: <strong>{report.rows.length}</strong></div>
        <div className="rounded border border-slate-200 bg-slate-50 p-3 text-sm">Generated: <strong>{report.generatedAt ? new Date(report.generatedAt).toLocaleString() : '-'}</strong></div>
      </div>
      <div className="overflow-x-auto rounded border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              {['ID', 'Reservation date', 'Start date', 'End date', 'Status'].map((head) => (
                <th key={head} className="px-3 py-2 text-left font-semibold">{head}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {report.rows.map((row, index) => (
              <tr key={`${row.reserveId}-${index}`} className="hover:bg-slate-50">
                <td className="px-3 py-2 text-slate-700">{row.reserveId || '-'}</td>
                <td className="px-3 py-2 text-slate-700">{toDateInput(row.reservation_date) || '-'}</td>
                <td className="px-3 py-2 text-slate-700">{toDateInput(row.start_date) || '-'}</td>
                <td className="px-3 py-2 text-slate-700">{toDateInput(row.end_date) || '-'}</td>
                <td className="px-3 py-2 text-slate-700">{row.reservation_status || '-'}</td>
              </tr>
            ))}
            {!report.rows.length ? <tr><td colSpan="5" className="px-3 py-8 text-center text-slate-500">No records found.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </DataPanel>
  );
}
