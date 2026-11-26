import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <h2>Welcome back 👋</h2>
        <p>Log in to continue your preparation and track your progress.</p>
        <ul><li>✅ Timed exams</li><li>✅ Instant scoring</li><li>✅ Progress charts</li></ul>
      </div>
      <div className="auth-box">
        <h2>Login</h2>
        <p className="muted">Enter your credentials to continue</p>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={onSubmit}>
          <label>Email</label>
          <input type="email" name="email" value={form.email} onChange={onChange} placeholder="you@example.com" required />
          <label>Password</label>
          <input type="password" name="password" value={form.password} onChange={onChange} placeholder="••••••••" required />
          <button className="btn btn-primary btn-block" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
        </form>
        <p className="auth-foot">New here? <Link to="/signup">Create an account</Link></p>
      </div>
    </div>
  );
}