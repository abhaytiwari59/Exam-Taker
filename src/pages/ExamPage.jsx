import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const fmt = (s) => {
  const m = Math.floor(s / 60); const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
};

export default function ExamPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    api(`/exams/${id}`, { token }).then((data) => { setExam(data); setTimeLeft(data.duration * 60); }).catch(console.error).finally(() => setLoading(false));
  }, [id, token]);

  const handleSubmit = useCallback(async () => {
    if (!exam || submittedRef.current) return;
    submittedRef.current = true; setSubmitting(true);
    try {
      const payload = { examId: exam._id, answers: exam.questions.map((_, i) => (answers[i] !== undefined ? answers[i] : -1)), timeTaken: exam.duration * 60 - timeLeft };
      const res = await api('/results', { method: 'POST', body: payload, token });
      setResult({ ...res, examTitle: exam.title });
    } catch (err) { alert(err.message); submittedRef.current = false; } finally { setSubmitting(false); }
  }, [exam, answers, timeLeft, token]);

  useEffect(() => {
    if (!exam || timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [exam, timeLeft]);

  useEffect(() => { if (exam && timeLeft === 0) handleSubmit(); }, [exam, timeLeft, handleSubmit]);

  if (loading) return <div className="center-loader">Loading exam...</div>;
  if (!exam) return <div className="center-loader">Exam not found.</div>;

  if (result) {
    const p = result.percentage;
    const advice = p >= 70 ? { tone: 'success', title: 'Excellent work! 🏆', text: 'You nailed it. Keep challenging yourself with harder topics.' }
      : p >= 40 ? { tone: 'warning', title: 'Good effort! 🔥', text: 'You’re on the right track. Review your mistakes and try again — you’ll improve fast.' }
      : { tone: 'danger', title: 'Don’t give up 💪', text: 'Everyone starts somewhere. Revise the basics, retake this exam, and watch your score climb.' };
    return (
      <div className="page narrow">
        <div className="card result-card">
          <div className="result-ring" style={{ '--pct': `${p}%` }}><span>{p}%</span></div>
          <h2>{result.examTitle}</h2>
          <p className="muted">You scored {result.score} out of {result.total}</p>
          <div className={`advice ${advice.tone}`} style={{ marginTop: 20 }}><h3>{advice.title}</h3><p>{advice.text}</p></div>
          <div className="result-actions"><Link to="/dashboard" className="btn btn-primary">View Dashboard</Link><Link to="/exams" className="btn btn-ghost">Take Another Exam</Link></div>
        </div>
      </div>
    );
  }

  const q = exam.questions[current];
  const answeredCount = Object.keys(answers).length;
  const progress = Math.round(((current + 1) / exam.questions.length) * 100);

  return (
    <div className="page narrow">
      <div className="exam-header">
        <div><h2>{exam.title}</h2><span className="muted">Question {current + 1} of {exam.questions.length}</span></div>
        <div className={`timer ${timeLeft <= 60 ? 'danger' : ''}`}>⏱ {fmt(timeLeft)}</div>
      </div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
      <div className="card question-card">
        <h3 className="question-text">{q.question}</h3>
        <div className="options">
          {q.options.map((opt, i) => (
            <button key={i} className={`option ${answers[current] === i ? 'selected' : ''}`} onClick={() => setAnswers({ ...answers, [current]: i })}>
              <span className="option-letter">{String.fromCharCode(65 + i)}</span>{opt}
            </button>
          ))}
        </div>
      </div>
      <div className="palette">
        {exam.questions.map((_, i) => (
          <button key={i} className={`palette-btn ${current === i ? 'current' : ''} ${answers[i] !== undefined ? 'answered' : ''}`} onClick={() => setCurrent(i)}>{i + 1}</button>
        ))}
      </div>
      <div className="exam-nav">
        <button className="btn btn-ghost" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>← Previous</button>
        <span className="muted">{answeredCount}/{exam.questions.length} answered</span>
        {current === exam.questions.length - 1 ? (
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Exam'}</button>
        ) : (
          <button className="btn btn-primary" onClick={() => setCurrent((c) => c + 1)}>Next →</button>
        )}
      </div>
    </div>
  );
}