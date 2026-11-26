import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line } from 'recharts';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

function getAdvice(avg) {
  if (avg === 0) return { tone: 'info', title: 'No attempts yet — your journey starts today! 🚀', text: 'Pick an exam from the list and take your first test. Every expert was once a beginner.' };
  if (avg < 40) return { tone: 'danger', title: 'Time to rebuild the basics 💪', text: 'Your average is below 40%. Don’t worry — focus on one topic at a time, revise fundamentals, and retake the exam.' };
  if (avg < 70) return { tone: 'warning', title: 'You’re getting there! 🔥', text: 'Solid effort. Review the questions you got wrong and retake the exam — a 10–20% jump is very achievable.' };
  return { tone: 'success', title: 'Outstanding performance! 🏆', text: 'You’re scoring above 70%. Challenge yourself with harder topics and keep the streak alive.' };
}

export default function Dashboard() {
  const { token, user } = useAuth();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/results/me', { token }).then(setResults).catch(console.error).finally(() => setLoading(false));
  }, [token]);

  const totalExams = results.length;
  const avg = totalExams === 0 ? 0 : Math.round(results.reduce((s, r) => s + r.percentage, 0) / totalExams);
  const best = totalExams === 0 ? 0 : Math.max(...results.map((r) => r.percentage));
  const chartData = results.map((r, i) => ({ name: `#${i + 1}`, score: r.percentage, exam: r.exam?.title || 'Exam' }));
  const advice = getAdvice(avg);

  if (loading) return <div className="center-loader">Loading your dashboard...</div>;

  return (
    <div className="page narrow">
      <div className="dash-head">
        <div>
          <h1>Welcome back, {user.name.split(' ')[0]} 👋</h1>
          <p className="muted">Here’s your performance overview.</p>
        </div>
        <Link to="/exams" className="btn btn-primary">Take an Exam</Link>
      </div>

      <div className="grid-3">
        <div className="stat-card"><span className="stat-label">Exams Given</span><strong className="stat-value">{totalExams}</strong><span className="stat-sub">{totalExams === 0 ? 'Start your first exam' : 'Keep going!'}</span></div>
        <div className="stat-card"><span className="stat-label">Average Score</span><strong className="stat-value">{avg}%</strong><span className="stat-sub">{totalExams === 0 ? 'No data yet' : 'Across all attempts'}</span></div>
        <div className="stat-card"><span className="stat-label">Best Score</span><strong className="stat-value">{best}%</strong><span className="stat-sub">{totalExams === 0 ? 'No data yet' : 'Your personal best'}</span></div>
      </div>

      <div className={`advice ${advice.tone}`}>
        <h3>{advice.title}</h3>
        <p>{advice.text}</p>
      </div>

      <div className="card chart-card">
        <div className="chart-head"><h3>Progress Graph</h3><span className="muted">Score % over attempts</span></div>
        {chartData.length === 0 ? (
          <div className="empty-chart">📈 No progress yet — take an exam and your graph will appear here.</div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef0f6" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e6e8f0' }} formatter={(v, n, p) => [`${v}%`, p.payload.exam]} />
              <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} fill="url(#grad)" />
              <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card">
        <h3>Recent Attempts</h3>
        {results.length === 0 ? <p className="muted">No attempts yet.</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Exam</th><th>Score</th><th>Percentage</th><th>Date</th></tr></thead>
              <tbody>
                {[...results].reverse().map((r) => (
                  <tr key={r._id}>
                    <td>{r.exam?.title || 'Exam'}</td>
                    <td>{r.score}/{r.total}</td>
                    <td><span className={`badge ${r.percentage >= 70 ? 'green' : r.percentage >= 40 ? 'amber' : 'red'}`}>{r.percentage}%</span></td>
                    <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}