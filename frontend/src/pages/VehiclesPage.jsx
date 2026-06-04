import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api.js';

const emptyVehicle = { plate_number: '', brand: '', model: '', year: new Date().getFullYear(), vehicle_type: '', purchase_price: '', status: 'Available' };
const currency = (value) => Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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
            <tr key={row.vehicleId} className="hover:bg-slate-50">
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

export default function VehiclesPage() {
  const { vehicles, refresh, user } = useOutletContext();
  const [form, setForm] = useState(emptyVehicle);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (editing) await api.put(`/vehicles/${editing}`, form);
      else await api.post('/vehicles', form);
      setForm(emptyVehicle);
      setEditing(null);
      refresh();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save vehicle');
    }
  };

  const edit = (row) => {
    setEditing(row.vehicleId);
    setForm({ ...emptyVehicle, ...row });
  };

  return (
    <DataPanel title="Vehicles">
      {user.role === 'admin' ? (
        <form onSubmit={submit} className="mb-6 grid gap-3 md:grid-cols-4">
          <Field label="Plate number"><TextInput name="plate_number" value={form.plate_number} onChange={change} required /></Field>
          <Field label="Brand"><TextInput name="brand" value={form.brand} onChange={change} required /></Field>
          <Field label="Model"><TextInput name="model" value={form.model} onChange={change} required /></Field>
          <Field label="Year"><TextInput type="number" name="year" value={form.year} onChange={change} required /></Field>
          <Field label="Vehicle type"><TextInput name="vehicle_type" value={form.vehicle_type} onChange={change} required /></Field>
          <Field label="Purchase price"><TextInput type="number" step="0.01" name="purchase_price" value={form.purchase_price} onChange={change} required /></Field>
          <Field label="Status"><SelectInput name="status" value={form.status} onChange={change}><option>Available</option><option>Reserved</option><option>Rented</option><option>Maintenance</option></SelectInput></Field>
          <div className="flex items-end gap-2">
            <button className="h-10 rounded bg-teal-800 px-4 text-sm font-semibold text-white">{editing ? 'Update' : 'Add'}</button>
            {editing ? <button type="button" onClick={() => { setEditing(null); setForm(emptyVehicle); }} className="h-10 rounded border border-slate-300 px-4 text-sm">Cancel</button> : null}
          </div>
        </form>
      ) : null}
      {error ? <p className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      <DataTable rows={vehicles} columns={[['plate_number', 'Plate'], ['brand', 'Brand'], ['model', 'Model'], ['year', 'Year'], ['vehicle_type', 'Type'], ['purchase_price', 'Price', currency], ['status', 'Status']]} canManage={user.role === 'admin'} onEdit={edit} onDelete={async (row) => { await api.delete(`/vehicles/${row.vehicleId}`); refresh(); }} />
    </DataPanel>
  );
}
