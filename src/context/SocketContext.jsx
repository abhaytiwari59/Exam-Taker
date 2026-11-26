import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [live, setLive] = useState(false);

  useEffect(() => {
// Purani line: const s = io('http://localhost:5000', { transports: ['websocket', 'polling'] });
const s = io(import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000', { transports: ['websocket', 'polling'] });
    setSocket(s);

    s.on('connect', () => setLive(true));
    s.on('disconnect', () => setLive(false));
    s.on('leaderboard:update', (data) => setLeaderboard(data));

    return () => s.disconnect();
  }, []);

  return (
    <SocketContext.Provider value={{ socket, leaderboard, live }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);