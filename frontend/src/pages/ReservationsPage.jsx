import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api.js';

const emptyReservation = { reservation_date: new Date().toISOString().slice(0, 10), start_date: '', end_date: '', reservation_status: 'Reserved' };
const toDateInput = (value) => (value ? String(value).slice(0, 10) : '');

function Field({ label, children }) {
  return <label className="grid gap-1 text-sm font-medium text-slate-700"><span>{label}</span>{children}</label>;
}

function TextInput(props) {
  return <input {...props} className="h-10 rounded border border-slate-300 bg-white px-3 text-sm outline-none focus:border-teal-700" />;
}

function SelectInput(props) {
  return <select {...props} className="h-10 rounded border border-slate-300 bg-white px-3 text-sm outline-none focus:border-teal-700" />;
}

function DataPanel({ title, children }) {
  return <section className="rounded-lg border border-slate-200 bg-white shadow-sm"><div className="border-b border-slate-200 px-5 py-4"><h2 className="text-xl font-semibold text-slate-950">{title}</h2></div><div className="p-5">{children}</div></section>;
}

function DataTable({ rows, columns, onEdit, onDelete, canManage = true }) {
  return (
    <div className="overflow-x-auto rounded border border-slate-200">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-100 text-slate-700"><tr>{columns.map(([, label]) => <th key={label} className="px-3 py-2 text-left font-semibold">{label}</th>)}{canManage ? <th className="px-3 py-2 text-right font-semibold">Actions</th> : null}</tr></thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.reserveId} className="hover:bg-slate-50">
              {columns.map(([key, label, format]) => <td key={`${label}-${key}`} className="px-3 py-2 text-slate-700">{format ? format(row[key]) : row[key] || '-'}</td>)}
              {canManage ? (
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  <button onClick={() => onEdit(row)} className="mr-2 rounded border border-slate-300 px-2 py-1 text-xs font-medium">Edit</button>
                  <button onClick={() => onDelete(row)} className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-700">Delete</button>
                </td>
              ) : null}
            </tr>
          ))}
          {!rows.length ? <tr><td colSpan={columns.length + (canManage ? 1 : 0)} className="px-3 py-8 text-center text-slate-500">No records found.</td></tr> : null}
        </tbody>
      </table>
    </div>
  );
}

export default function ReservationsPage() {
  const { reservations, refresh, user } = useOutletContext();
  const [form, setForm] = useState(emptyReservation);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (editing && user.role === 'admin') await api.put(`/reservations/${editing}`, form);
      else await api.post('/reservations', form);
      setForm(emptyReservation);
      setEditing(null);
      refresh();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save reservation/rental');
    }
  };

  const edit = (row) => {
    setEditing(row.reserveId);
    setForm({ reservation_date: toDateInput(row.reservation_date), start_date: toDateInput(row.start_date), end_date: toDateInput(row.end_date), reservation_status: row.reservation_status });
  };

  return (
    <DataPanel title={user.role === 'customer' ? 'My Reservations and Rentals' : 'Reservations and Rentals'}>
      <form onSubmit={submit} className="mb-6 grid gap-3 md:grid-cols-4">
        <Field label="Reservation date"><TextInput type="date" name="reservation_date" value={form.reservation_date} onChange={change} required /></Field>
        <Field label="Start date"><TextInput type="date" name="start_date" value={form.start_date} onChange={change} required /></Field>
        <Field label="End date"><TextInput type="date" name="end_date" value={form.end_date} onChange={change} required /></Field>
        {user.role === 'admin' ? (
          <Field label="Status"><SelectInput name="reservation_status" value={form.reservation_status} onChange={change}><option>Reserved</option><option>Rented</option><option>Returned</option><option>Cancelled</option></SelectInput></Field>
        ) : null}
        <div className="flex items-end gap-2 md:col-span-4">
          <button className="h-10 rounded bg-teal-800 px-4 text-sm font-semibold text-white">{editing ? 'Update reservation' : 'Book reservation'}</button>
          {editing ? <button type="button" onClick={() => { setEditing(null); setForm(emptyReservation); }} className="h-10 rounded border border-slate-300 px-4 text-sm">Cancel</button> : null}
        </div>
      </form>
      {error ? <p className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      <DataTable rows={reservations} columns={[['reserveId', 'ID'], ['reservation_date', 'Reservation date', toDateInput], ['start_date', 'Start date', toDateInput], ['end_date', 'End date', toDateInput], ['reservation_status', 'Status']]} canManage={user.role === 'admin'} onEdit={edit} onDelete={async (row) => { await api.delete(`/reservations/${row.reserveId}`); refresh(); }} />
    </DataPanel>
  );
}
