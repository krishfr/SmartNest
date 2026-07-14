import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);
const SOCKET_URL = 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [latestReading, setLatestReading] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const s = io(SOCKET_URL, { transports: ['websocket', 'polling'] });

    s.on('connect', () => { setConnected(true); setSocket(s); });
    s.on('disconnect', () => setConnected(false));
    s.on('sensor:reading', (data) => setLatestReading(data));
    s.on('alert:new', (alert) => {
      setLiveAlerts((prev) => [{ ...alert, id: Date.now() }, ...prev].slice(0, 5));
    });

    return () => s.disconnect();
  }, []);

  const clearAlert = (id) => setLiveAlerts((prev) => prev.filter((a) => a.id !== id));

  return (
    <SocketContext.Provider value={{ socket, connected, liveAlerts, latestReading, clearAlert }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
