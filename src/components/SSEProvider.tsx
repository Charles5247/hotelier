'use client';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

interface SSEMessage {
  type: string;
  payload: any;
  timestamp: string;
}

interface SSEContextValue {
  connected: boolean;
  lastMessage: SSEMessage | null;
  subscribe: (type: string, handler: (payload: any) => void) => () => void;
}

const SSEContext = createContext<SSEContextValue>({
  connected: false,
  lastMessage: null,
  subscribe: () => () => {},
});

export function useSSEContext() {
  return useContext(SSEContext);
}

interface SSEProviderProps {
  children: React.ReactNode;
  url?: string;
}

export default function SSEProvider({ children, url }: SSEProviderProps) {
  const [connected, setConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<SSEMessage | null>(null);
  const handlersRef = useRef<Map<string, Set<(payload: any) => void>>>(new Map());
  const esRef = useRef<EventSource | null>(null);
  const retryRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const connect = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) return;

    const apiUrl = url || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const sseUrl = `${apiUrl}/api/sse?token=${encodeURIComponent(token)}`;

    try {
      const es = new EventSource(sseUrl);
      esRef.current = es;

      es.onopen = () => setConnected(true);

      es.onmessage = (e) => {
        try {
          const msg: SSEMessage = JSON.parse(e.data);
          setLastMessage(msg);
          const handlers = handlersRef.current.get(msg.type);
          if (handlers) handlers.forEach((h) => h(msg.payload));
          const allHandlers = handlersRef.current.get('*');
          if (allHandlers) allHandlers.forEach((h) => h(msg));
        } catch {}
      };

      es.onerror = () => {
        setConnected(false);
        es.close();
        esRef.current = null;
        retryRef.current = setTimeout(connect, 5000);
      };
    } catch {}
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    connect();
    return () => {
      if (esRef.current) { esRef.current.close(); esRef.current = null; }
      if (retryRef.current) clearTimeout(retryRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subscribe = (type: string, handler: (payload: any) => void) => {
    if (!handlersRef.current.has(type)) handlersRef.current.set(type, new Set());
    handlersRef.current.get(type)!.add(handler);
    return () => { handlersRef.current.get(type)?.delete(handler); };
  };

  return (
    <SSEContext.Provider value={{ connected, lastMessage, subscribe }}>
      {children}
    </SSEContext.Provider>
  );
}
