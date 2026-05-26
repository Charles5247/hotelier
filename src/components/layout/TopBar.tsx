"use client";
import { useState, useEffect } from "react";
import { notificationsApi } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

interface TopBarProps {
  title?: string;
  onMenuClick: () => void;
}

export default function TopBar({ title, onMenuClick }: TopBarProps) {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (user) {
      notificationsApi
        .getCount()
        .then((r) => setUnread(r.data.unread))
        .catch(() => {});
    }
  }, [user]);

  const roleColor =
    user?.role === "admin"
      ? "bg-accent/10 text-accent-dark border border-accent/30"
      : user?.role === "staff"
        ? "bg-secondary/10 text-secondary border border-secondary/30"
        : "bg-primary/10 text-primary border border-primary/30";

  return (
    <header className="h-16 bg-surface border-b border-color-border flex items-center justify-between px-6 sticky top-0 z-30 shadow-soft">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-text-muted hover:text-text p-2 rounded-lg hover:bg-surface2 transition-all"
          aria-label="Open menu"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
        <h1 className="text-text font-bold text-lg font-display">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <a
          href={`/dashboard/${user?.role}/notifications`}
          className="relative p-2 rounded-lg text-text-muted hover:text-primary hover:bg-surface2 transition-all"
          title="Notifications"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
          {unread > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold leading-none">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </a>

        {user && (
          <span
            className={`hidden md:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${roleColor}`}
          >
            {user.role === "admin" ? "⚙️" : user.role === "staff" ? "🏨" : "🛎️"}
            {user.role === "admin"
              ? "Admin"
              : user.role === "staff"
                ? "Staff"
                : "Guest"}
          </span>
        )}

        {user && (
          <div className="w-9 h-9 bg-accent rounded-full flex items-center justify-center text-primary-dark font-bold text-sm shadow-card cursor-pointer hover:bg-accent-dark transition-colors">
            {user.name
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
        )}
      </div>
    </header>
  );
}
