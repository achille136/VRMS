import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api.js';

const emptyUser = { username: '', password: '', gender: 'male', role: 'customer' };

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

export default function UsersPage() {
  const { users, refresh } = useOutletContext();
  const [form, setForm] = useState(emptyUser);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (editing) await api.put(`/users/${editing}`, form);
      else await api.post('/users', form);
      setForm(emptyUser);
      setEditing(null);
      refresh();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save user');
    }
  };

  return (
    <DataPanel title="User Accounts">
      <form onSubmit={submit} className="mb-6 grid gap-3 md:grid-cols-4">
        <Field label="Username"><TextInput name="username" value={form.username} onChange={change} required /></Field>
        <Field label={editing ? 'New password' : 'Password'}><TextInput type="password" name="password" value={form.password} onChange={change} required={!editing} /></Field>
        <Field label="Gender"><SelectInput name="gender" value={form.gender} onChange={change}><option value="male">male</option><option value="female">female</option></SelectInput></Field>
        <Field label="Role"><SelectInput name="role" value={form.role} onChange={change}><option value="customer">customer</option><option value="admin">admin</option></SelectInput></Field>
        <div className="flex items-end gap-2">
          <button className="h-10 rounded bg-teal-800 px-4 text-sm font-semibold text-white">{editing ? 'Update' : 'Add'}</button>
          {editing ? <button type="button" onClick={() => { setEditing(null); setForm(emptyUser); }} className="h-10 rounded border border-slate-300 px-4 text-sm">Cancel</button> : null}
        </div>
      </form>
      {error ? <p className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      <div className="overflow-x-auto rounded border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100 text-slate-700"><tr><th className="px-3 py-2 text-left font-semibold">Username</th><th className="px-3 py-2 text-left font-semibold">Gender</th><th className="px-3 py-2 text-left font-semibold">Role</th><th className="px-3 py-2 text-right font-semibold">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((row) => (
              <tr key={row.userId} className="hover:bg-slate-50">
                <td className="px-3 py-2 text-slate-700">{row.username}</td>
                <td className="px-3 py-2 text-slate-700">{row.gender}</td>
                <td className="px-3 py-2 text-slate-700">{row.role}</td>
                <td className="whitespace-nowrap px-3 py-2 text-right"><button onClick={() => { setEditing(row.userId); setForm({ username: row.username, password: '', gender: row.gender, role: row.role }); }} className="mr-2 rounded border border-slate-300 px-2 py-1 text-xs font-medium">Edit</button><button onClick={async () => { await api.delete(`/users/${row.userId}`); refresh(); }} className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-700">Delete</button></td>
              </tr>
            ))}
            {!users.length ? <tr><td colSpan="4" className="px-3 py-8 text-center text-slate-500">No records found.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </DataPanel>
  );
}
