import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const user = await signup(form.name, form.email, form.password, form.role);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <h2>Join ExamPro 🚀</h2>
        <p>Choose your role and get access to the right dashboard instantly.</p>
        <ul>
          <li>🎓 <strong>Student</strong> — take exams & track progress</li>
          <li>👑 <strong>Admin</strong> — manage users & results</li>
        </ul>
      </div>
      <div className="auth-box">
        <h2>Create account</h2>
        <p className="muted">It only takes a few seconds</p>
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={onSubmit}>
          <label>Full name</label>
          <input name="name" value={form.name} onChange={onChange} placeholder="John Doe" required />
          <label>Email</label>
          <input type="email" name="email" value={form.email} onChange={onChange} placeholder="you@example.com" required />
          <label>Password</label>
          <input type="password" name="password" value={form.password} onChange={onChange} placeholder="Min 6 characters" required />
          <label>Select your role</label>
          <div className="role-select">
            <button type="button" className={`role-card ${form.role === 'student' ? 'active' : ''}`} onClick={() => setForm({ ...form, role: 'student' })}>
              <span className="role-emoji">🎓</span><strong>Student</strong><small>Take exams & track progress</small>
            </button>
            <button type="button" className={`role-card ${form.role === 'admin' ? 'active' : ''}`} onClick={() => setForm({ ...form, role: 'admin' })}>
              <span className="role-emoji">👑</span><strong>Admin</strong><small>Manage users & results</small>
            </button>
          </div>
          <button className="btn btn-primary btn-block" disabled={loading}>{loading ? 'Creating...' : 'Sign Up'}</button>
        </form>
        <p className="auth-foot">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}