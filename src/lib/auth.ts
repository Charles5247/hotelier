'use client';

export interface User {
  id: number;
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: 'guest' | 'staff' | 'admin';
  avatar?: string;
  referral_code?: string;
}

const TOKEN_KEY = 'hotelier_token';
const USER_KEY  = 'hotelier_user';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuth(token: string, user: User): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export function hasRole(...roles: string[]): boolean {
  const user = getUser();
  return !!user && roles.includes(user.role);
}

export function redirectByRole(role: string): string {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'staff') return '/dashboard/staff';
  return '/dashboard/guest';
}
