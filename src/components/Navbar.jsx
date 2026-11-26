import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const close = () => setOpen(false);

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-dot" /> ExamPro
        </Link>

        <button className="hamburger" onClick={() => setOpen((o) => !o)} aria-label="Menu">
          ☰
        </button>

        <div className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <a href="/#about" onClick={close}>About</a>
          <a href="/#contact" onClick={close}>Contact</a>

          {user && <NavLink to="/exams" onClick={close}>Exams</NavLink>}
          {user && <NavLink to="/dashboard" onClick={close}>Dashboard</NavLink>}
          {user && <NavLink to="/leaderboard" onClick={close}>Leaderboard</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin" onClick={close}>Admin</NavLink>}

          {!user ? (
            <div className="nav-auth">
              <NavLink to="/login" className="btn btn-ghost" onClick={close}>Login</NavLink>
              <NavLink to="/signup" className="btn btn-primary" onClick={close}>Sign Up</NavLink>
            </div>
          ) : (
            <div className="nav-auth">
              <span className="nav-user">Hi, {user.name.split(' ')[0]}</span>
              <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}