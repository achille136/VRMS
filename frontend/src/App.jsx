import { useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet, Route, Routes } from 'react-router-dom';
import api from './api.js';
import CustomersPage from './pages/CustomersPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import ReservationsPage from './pages/ReservationsPage.jsx';
import UsersPage from './pages/UsersPage.jsx';
import VehiclesPage from './pages/VehiclesPage.jsx';

const navItems = [
  { to: '/reservations', label: 'Reservations' },
  { to: '/customers', label: 'Customers', adminOnly: true },
  { to: '/vehicles', label: 'Vehicles' },
  { to: '/users', label: 'Users', adminOnly: true },
  { to: '/report', label: 'Report', adminOnly: true },
];

function navClass({ isActive }) {
  return `rounded px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-teal-800 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
  }`;
}

function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppShell({ user, onLogout, data, refresh, error }) {
  const logout = async () => {
    await api.post('/auth/logout');
    onLogout();
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-teal-700">VRS</p>
              <h1 className="text-2xl font-semibold">Vehicle Reservation System</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded border border-slate-200 bg-slate-50 px-3 py-1 text-sm">
                {user.username} ({user.role})
              </span>
              <button onClick={logout} className="rounded border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">
                Logout
              </button>
            </div>
          </div>
          <nav className="mt-4 flex gap-2 overflow-x-auto">
            {navItems.filter((item) => !item.adminOnly || user.role === 'admin').map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {error ? <p className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        <Outlet context={{ ...data, refresh, user }} />
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ customers: [], vehicles: [], reservations: [], users: [] });
  const [error, setError] = useState('');

  const refresh = async () => {
    const requests = [
      api.get('/customers'),
      api.get('/vehicles'),
      api.get('/reservations'),
    ];
    if (user?.role === 'admin') requests.push(api.get('/users'));

    const [customers, vehicles, reservations, users] = await Promise.all(requests);

    setData({
      customers: customers.data,
      vehicles: vehicles.data,
      reservations: reservations.data,
      users: users?.data || [],
    });
    setError('');
  };

  useEffect(() => {
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        return refresh();
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user) refresh().catch((err) => setError(err?.response?.data?.message || 'Failed to load data'));
  }, [user]);

  if (loading) {
    return <main className="grid min-h-screen place-items-center bg-slate-100 text-slate-600">Checking session...</main>;
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage onAuthed={setUser} />} />
      <Route
        path="/"
        element={
          <ProtectedRoute user={user}>
            <AppShell user={user} onLogout={() => setUser(null)} data={data} refresh={refresh} error={error} />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/reservations" replace />} />
        <Route path="reservations" element={<ReservationsPage />} />
        <Route path="customers" element={user?.role === 'admin' ? <CustomersPage /> : <Navigate to="/reservations" replace />} />
        <Route path="vehicles" element={<VehiclesPage />} />
        <Route path="users" element={user?.role === 'admin' ? <UsersPage /> : <Navigate to="/reservations" replace />} />
        <Route path="report" element={user?.role === 'admin' ? <ReportPage /> : <Navigate to="/reservations" replace />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? '/reservations' : '/login'} replace />} />
    </Routes>
  );
}
