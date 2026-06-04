import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api.js';

const emptyCustomer = { full_name: '', national_ID: '', phone: '', email: '', address: '', vehicleId: '' };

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

function DataTable({ rows, columns, onEdit, onDelete, canDelete = true }) {
  return (
    <div className="overflow-x-auto rounded border border-slate-200">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-100 text-slate-700"><tr>{columns.map(([, label]) => <th key={label} className="px-3 py-2 text-left font-semibold">{label}</th>)}<th className="px-3 py-2 text-right font-semibold">Actions</th></tr></thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.customerId} className="hover:bg-slate-50">
              {columns.map(([key, label]) => <td key={`${label}-${key}`} className="px-3 py-2 text-slate-700">{row[key] || '-'}</td>)}
              <td className="whitespace-nowrap px-3 py-2 text-right">
                <button onClick={() => onEdit(row)} className="mr-2 rounded border border-slate-300 px-2 py-1 text-xs font-medium">Edit</button>
                {canDelete ? <button onClick={() => onDelete(row)} className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-700">Delete</button> : null}
              </td>
            </tr>
          ))}
          {!rows.length ? <tr><td colSpan={columns.length + 1} className="px-3 py-8 text-center text-slate-500">No records found.</td></tr> : null}
        </tbody>
      </table>
    </div>
  );
}

export default function CustomersPage() {
  const { customers, vehicles, refresh, user } = useOutletContext();
  const [form, setForm] = useState(emptyCustomer);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (editing) await api.put(`/customers/${editing}`, form);
      else await api.post('/customers', form);
      setForm(emptyCustomer);
      setEditing(null);
      refresh();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save customer');
    }
  };

  const edit = (row) => {
    setEditing(row.customerId);
    setForm({ ...emptyCustomer, ...row, vehicleId: row.vehicleId || '' });
  };

  return (
    <DataPanel title={user.role === 'customer' ? 'My Customer Profile' : 'Customers'}>
      <form onSubmit={submit} className="mb-6 grid gap-3 md:grid-cols-3">
        <Field label="Full name"><TextInput name="full_name" value={form.full_name} onChange={change} required /></Field>
        <Field label="National ID"><TextInput name="national_ID" value={form.national_ID} onChange={change} required /></Field>
        <Field label="Phone"><TextInput name="phone" value={form.phone} onChange={change} required /></Field>
        <Field label="Email"><TextInput type="email" name="email" value={form.email || ''} onChange={change} /></Field>
        <Field label="Address"><TextInput name="address" value={form.address || ''} onChange={change} /></Field>
        <Field label="Vehicle">
          <SelectInput name="vehicleId" value={form.vehicleId || ''} onChange={change}>
            <option value="">None</option>
            {vehicles.map((vehicle) => <option key={vehicle.vehicleId} value={vehicle.vehicleId}>{vehicle.plate_number}</option>)}
          </SelectInput>
        </Field>
        <div className="flex items-end gap-2 md:col-span-3">
          <button className="h-10 rounded bg-teal-800 px-4 text-sm font-semibold text-white">{editing ? 'Update customer' : 'Add customer'}</button>
          {editing ? <button type="button" onClick={() => { setEditing(null); setForm(emptyCustomer); }} className="h-10 rounded border border-slate-300 px-4 text-sm">Cancel</button> : null}
        </div>
      </form>
      {error ? <p className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      <DataTable rows={customers} columns={[['full_name', 'Full name'], ['national_ID', 'National ID'], ['phone', 'Phone'], ['email', 'Email'], ['address', 'Address'], ['plate_number', 'Vehicle']]} canDelete={user.role === 'admin'} onEdit={edit} onDelete={async (row) => { await api.delete(`/customers/${row.customerId}`); refresh(); }} />
    </DataPanel>
  );
}
