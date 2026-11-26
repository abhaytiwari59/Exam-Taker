import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { token, user } = useAuth();
  const [users, setUsers] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('users');

  const load = async () => {
    setLoading(true);
    try {
      const [u, r] = await Promise.all([api('/admin/users', { token }), api('/admin/results', { token })]);
      setUsers(u); setResults(r);
    } catch (e) { alert(e.message); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const statsByUser = useMemo(() => {
    const map = {};
    results.forEach((r) => {
      if (!r.user) return;
      const id = r.user._id;
      if (!map[id]) map[id] = { count: 0, total: 0 };
      map[id].count += 1; map[id].total += r.percentage;
    });
    Object.keys(map).forEach((k) => { map[k].avg = Math.round(map[k].total / map[k].count); });
    return map;
  }, [results]);

  const changeRole = async (id, role) => {
    try { await api(`/admin/users/${id}`, { method: 'PATCH', body: { role }, token }); setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, role } : u))); } catch (e) { alert(e.message); }
  };

  const removeUser = async (id) => {
    if (!window.confirm('Delete this user and all their results?')) return;
    try { await api(`/admin/users/${id}`, { method: 'DELETE', token }); setUsers((prev) => prev.filter((u) => u._id !== id)); setResults((prev) => prev.filter((r) => r.user?._id !== id)); } catch (e) { alert(e.message); }
  };

  if (loading) return <div className="center-loader">Loading admin data...</div>;

  return (
    <div className="page narrow">
      <h1 className="page-title">Admin Panel 👑</h1>
      <p className="muted" style={{ marginBottom: 20 }}>Manage users and monitor every exam attempt.</p>
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="stat-card"><span className="stat-label">Total Users</span><strong className="stat-value">{users.length}</strong></div>
        <div className="stat-card"><span className="stat-label">Total Attempts</span><strong className="stat-value">{results.length}</strong></div>
        <div className="stat-card"><span className="stat-label">Average Score</span><strong className="stat-value">{results.length ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length) : 0}%</strong></div>
      </div>
      <div className="tabs">
        <button className={tab === 'users' ? 'active' : ''} onClick={() => setTab('users')}>Users</button>
        <button className={tab === 'results' ? 'active' : ''} onClick={() => setTab('results')}>All Results</button>
      </div>
      {tab === 'users' && (
        <div className="card">
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Exams</th><th>Avg</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map((u) => {
                  const s = statsByUser[u._id] || { count: 0, avg: 0 };
                  return (
                    <tr key={u._id}>
                      <td>{u.name}</td><td>{u.email}</td>
                      <td><select value={u.role} onChange={(e) => changeRole(u._id, e.target.value)} disabled={u._id === user.id}><option value="student">student</option><option value="admin">admin</option></select></td>
                      <td>{s.count}</td><td>{s.avg}%</td>
                      <td><button className="btn btn-danger btn-sm" disabled={u._id === user.id} onClick={() => removeUser(u._id)}>Delete</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {tab === 'results' && (
        <div className="card">
          {results.length === 0 ? <p className="muted">No exam attempts yet.</p> : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Student</th><th>Exam</th><th>Score</th><th>%</th><th>Date</th></tr></thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r._id}>
                      <td>{r.user?.name || 'Deleted user'}</td><td>{r.exam?.title || '—'}</td><td>{r.score}/{r.total}</td>
                      <td><span className={`badge ${r.percentage >= 70 ? 'green' : r.percentage >= 40 ? 'amber' : 'red'}`}>{r.percentage}%</span></td>
                      <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}