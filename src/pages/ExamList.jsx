import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const icons = { DSA: '🧠', Java: '☕', DBMS: '🗄️', Operating: '⚙️' };
const getIcon = (title) => { const key = Object.keys(icons).find((k) => title.toLowerCase().includes(k.toLowerCase())); return key ? icons[key] : '📝'; };

export default function ExamList() {
  const { token } = useAuth();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/exams', { token }).then(setExams).catch(console.error).finally(() => setLoading(false));
  }, [token]);

  if (loading) return <div className="center-loader">Loading exams...</div>;

  return (
    <div className="page narrow">
      <h1 className="page-title">Available Exams</h1>
      <p className="muted" style={{ marginBottom: 24 }}>Each exam has 10 questions and a live timer. Good luck!</p>
      <div className="grid-2">
        {exams.map((exam, i) => (
          <div className="card exam-card animate-up" style={{ animationDelay: `${i * 70}ms` }} key={exam._id}>
            <div className="exam-icon">{getIcon(exam.title)}</div>
            <h3>{exam.title}</h3>
            <p className="muted">{exam.description}</p>
            <div className="exam-meta"><span>❓ 10 questions</span><span>⏱️ {exam.duration} min</span></div>
            <Link to={`/exam/${exam._id}`} className="btn btn-primary btn-block">Start Exam</Link>
          </div>
        ))}
      </div>
    </div>
  );
}