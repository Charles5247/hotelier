'use client';
import { useEffect, useRef, useCallback } from 'react';
import { getToken } from '@/lib/auth';

type SSEHandler = (data: any) => void;

export function useSSE(events: Record<string, SSEHandler>) {
  const es = useRef<EventSource | null>(null);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  const token = typeof window !== 'undefined' ? getToken() : null;

  useEffect(() => {
    const url = `${API_URL}/api/sse/events${token ? `?token=${token}` : ''}`;
    es.current = new EventSource(url);

    Object.entries(events).forEach(([event, handler]) => {
      es.current!.addEventListener(event, (e: MessageEvent) => {
        try { handler(JSON.parse(e.data)); } catch { /* ignore */ }
      });
    });

    es.current.onerror = () => {
      es.current?.close();
      // Reconnect after 5s
      setTimeout(() => { es.current = new EventSource(url); }, 5000);
    };

    return () => es.current?.close();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const close = useCallback(() => es.current?.close(), []);
  return { close };
}
