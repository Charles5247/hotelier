'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { setAuth, clearAuth, getToken, getUser, User, redirectByRole } from '@/lib/auth';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const stored = getUser();
    if (stored && getToken()) {
      setUser(stored);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    const { token, user: u } = res.data;
    setAuth(token, u);
    setUser(u);
    router.push(redirectByRole(u.role));
    return u;
  }, [router]);

  const register = useCallback(async (data: any) => {
    const res = await authApi.register(data);
    const { token, user: u } = res.data;
    setAuth(token, u);
    setUser(u);
    router.push(redirectByRole(u.role));
    return u;
  }, [router]);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    clearAuth();
    setUser(null);
    router.push('/auth/login');
  }, [router]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authApi.me();
      const u = res.data.user;
      setUser(u);
      localStorage.setItem('hotelier_user', JSON.stringify(u));
      return u;
    } catch {
      return null;
    }
  }, []);

  return { user, loading, login, register, logout, refreshUser, isAuthenticated: !!user };
}
