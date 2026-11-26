import { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const medal = (i) => ['🥇', '🥈', '🥉'][i] || `#${i + 1}`;

export default function Leaderboard() {
  const { leaderboard, live } = useSocket();
  const { user } = useAuth();
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (!leaderboard.length) return;
    setPulse(true);
    const t = setTimeout(() => setPulse(false), 700);
    return () => clearTimeout(t);
  }, [leaderboard]);

  return (
    <div className="page narrow">
      <div className="dash-head">
        <div>
          <h1 className="page-title">🏆 Live Leaderboard</h1>
          <p className="muted">Rankings update in real time the moment anyone submits an exam.</p>
        </div>
        <div className={`live-badge ${live ? 'on' : 'off'}`}><span className="live-dot" />{live ? 'Live' : 'Offline'}</div>
      </div>
      <div className="card leaderboard-card">
        {leaderboard.length === 0 ? (
          <div className="empty-chart">🕐 No rankings yet — be the first to take an exam and claim the top spot!</div>
        ) : (
          <div className={`leaderboard-list ${pulse ? 'pulse' : ''}`}>
            {leaderboard.map((u, i) => {
              const isMe = u.userId === user?.id;
              return (
                <div key={u.userId} className={`leaderboard-row ${isMe ? 'me' : ''} ${i < 3 ? 'top' : ''}`}>
                  <span className={`rank ${i < 3 ? 'medal' : ''}`}>{medal(i)}</span>
                  <div className="lb-user">
                    <strong>{u.name} {isMe && <small className="you-tag">you</small>}</strong>
                    <span className="muted">{u.attempts} attempt{u.attempts !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="lb-stats">
                    <span className="lb-avg">{u.avgScore}%<small>avg</small></span>
                    <span className="lb-best">{u.bestScore}%<small>best</small></span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <p className="muted" style={{ textAlign: 'center', marginTop: 18, fontSize: 13 }}>Ranked by average score • Top 25 shown</p>
    </div>
  );
}