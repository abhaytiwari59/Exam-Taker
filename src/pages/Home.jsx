import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '⏱️', title: 'Timed Exams', desc: 'Real exam experience with a live countdown timer and auto-submit.' },
  { icon: '📊', title: 'Progress Tracking', desc: 'Beautiful charts that show how you improve with every attempt.' },
  { icon: '🎯', title: 'Curated Tests', desc: 'DSA, Java, DBMS and OS — 10 focused questions each.' },
  { icon: '💡', title: 'Smart Advice', desc: 'Personalised feedback and motivation after every exam.' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-glow one" />
        <div className="hero-glow two" />

        <div className="hero-content">
          <span className="pill animate-up">🚀 Learn • Practice • Improve</span>
          <h1 className="animate-up delay-1">
            Welcome{user ? `, ${user.name.split(' ')[0]}` : ''} to <span className="gradient-text">ExamPro</span>
          </h1>
          <p className="hero-sub animate-up delay-2">
            The smart way to prepare for technical interviews. Take timed exams, track your progress with live charts, and get advice that actually helps you improve.
          </p>
          <div className="hero-actions animate-up delay-3">
            {user ? (
              <>
                <Link to="/exams" className="btn btn-primary btn-lg">Start an Exam</Link>
                <Link to="/dashboard" className="btn btn-ghost btn-lg">View Dashboard</Link>
              </>
            ) : (
              <>
                <Link to="/signup" className="btn btn-primary btn-lg">Get Started Free</Link>
                <Link to="/login" className="btn btn-ghost btn-lg">I have an account</Link>
              </>
            )}
          </div>
          <div className="hero-stats animate-up delay-4">
            <div><strong>4</strong><span>Exam Tracks</span></div>
            <div><strong>40</strong><span>Questions</span></div>
            <div><strong>100%</strong><span>Free</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Why students love ExamPro</h2>
        <div className="grid-4">
          {features.map((f, i) => (
            <div className="card feature-card animate-up" style={{ animationDelay: `${i * 80}ms` }} key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="section">
        <div className="card about-card">
          <h2 className="section-title">About the platform</h2>
          <p>ExamPro is a full-stack online examination system built for students who want to practice technical subjects in a real exam environment. Every test is timed, every answer is scored instantly, and every attempt is stored so you can watch your progress grow over time.</p>
          <p>Admins get a dedicated panel to manage users, review every result, change roles and keep the platform healthy — all from one clean dashboard.</p>
        </div>
      </section>

      <section id="contact" className="section">
        <div className="card about-card">
          <h2 className="section-title">Contact us</h2>
          <p>Have feedback, found a bug, or want a new exam track added?</p>
          <div className="contact-grid">
            <div className="contact-item"><span>📧</span> support@exampro.dev</div>
            <div className="contact-item"><span>💬</span> Live chat (Mon–Fri, 9am–6pm)</div>
            <div className="contact-item"><span>📍</span> Remote-first, worldwide</div>
          </div>
        </div>
      </section>
      <footer className="footer">© {new Date().getFullYear()} ExamPro — Built with React, Node & MongoDB.</footer>
    </div>
  );
}