import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';

const emptyUser = {
  username: '',
  password: '',
  gender: 'male',
  full_name: '',
  national_ID: '',
  phone: '',
  email: '',
  address: '',
  vehicleId: '',
};

function Field({ label, children }) {
  return (
    <label className="grid gap-1 text-sm font-medium text-slate-700">
      <span>{label}</span>
      {children}
    </label>
  );
}

function TextInput(props) {
  return <input {...props} className="h-10 rounded border border-slate-300 bg-white px-3 text-sm outline-none focus:border-teal-700" />;
}

function SelectInput(props) {
  return <select {...props} className="h-10 rounded border border-slate-300 bg-white px-3 text-sm outline-none focus:border-teal-700" />;
}

export default function LoginPage({ onAuthed }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyUser);
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await api.post('/auth/register', form);
      }
      const res = await api.post('/auth/login', { username: form.username, password: form.password });
      onAuthed(res.data.user);
      navigate('/reservations', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 px-4">
      <section className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase text-teal-700">Vehicle Reservation System</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">{mode === 'login' ? 'Sign in' : 'Create customer account'}</h1>
        </div>
        {error ? <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
        <form onSubmit={submit} className="grid gap-4">
          <Field label="Username">
            <TextInput name="username" value={form.username} onChange={change} autoComplete="username" required />
          </Field>
          <Field label="Password">
            <TextInput type="password" name="password" value={form.password} onChange={change} autoComplete="current-password" required />
          </Field>
          {mode === 'register' ? (
            <>
              <Field label="Gender">
                <SelectInput name="gender" value={form.gender} onChange={change}>
                  <option value="male">male</option>
                  <option value="female">female</option>
                </SelectInput>
              </Field>
              <Field label="Full name">
                <TextInput name="full_name" value={form.full_name} onChange={change} required />
              </Field>
              <Field label="National ID">
                <TextInput name="national_ID" value={form.national_ID} onChange={change} required />
              </Field>
              <Field label="Phone">
                <TextInput name="phone" value={form.phone} onChange={change} required />
              </Field>
              <Field label="Email">
                <TextInput type="email" name="email" value={form.email} onChange={change} />
              </Field>
              <Field label="Address">
                <TextInput name="address" value={form.address} onChange={change} />
              </Field>
            </>
          ) : null}
          <button disabled={loading} className="h-10 rounded bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60">
            {loading ? 'Working...' : mode === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>
        <button
          type="button"
          onClick={() => {
            setMode((current) => (current === 'login' ? 'register' : 'login'));
            setError('');
          }}
          className="mt-4 w-full rounded border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {mode === 'login' ? 'Create customer account' : 'Back to login'}
        </button>
      </section>
    </main>
  );
}
