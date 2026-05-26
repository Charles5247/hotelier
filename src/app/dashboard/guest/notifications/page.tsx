"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { notificationsApi } from "@/lib/api";
import { toast } from "sonner";

const TYPE_ICONS: Record<string, string> = {
  info: "ℹ️",
  success: "✅",
  warning: "⚠️",
  error: "❌",
  booking: "📋",
  housekeeping: "🧹",
  access: "🔑",
};

export default function GuestNotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    notificationsApi
      .getAll()
      .then((r) => setNotifications(r.data.data || []))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  async function markRead(id: number) {
    try {
      await notificationsApi.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n)),
      );
    } catch {}
  }

  async function markAllRead() {
    try {
      await notificationsApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      toast.success("All notifications marked as read");
    } catch {}
  }

  const unread = notifications.filter((n) => !n.is_read).length;

  return (
    <DashboardLayout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Notifications</h1>
            <p className="text-accent/80 text-sm mt-1">{unread} unread</p>
          </div>
          {unread > 0 && (
            <button
              onClick={markAllRead}
              className="text-accent-dark text-sm hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array(5)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="bg-accent-dark/10 rounded-xl h-20 animate-pulse"
                />
              ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔔</div>
            <p className="text-background">No notifications yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => !n.is_read && markRead(n.id)}
                className={`bg-[#1a1a1a] border rounded-xl p-5 cursor-pointer transition-all hover:border-[rgba(201,169,110,0.3)] ${n.is_read ? "border-[rgba(255,255,255,0.05)] opacity-60" : "border-[rgba(201,169,110,0.2)]"}`}
              >
                <div className="flex items-start gap-4">
                  <span className="text-2xl flex-shrink-0">
                    {TYPE_ICONS[n.type] || "ℹ️"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-white font-medium text-sm">
                        {n.title}
                      </div>
                      {!n.is_read && (
                        <div className="w-2 h-2 bg-[#C9A96E] rounded-full flex-shrink-0 mt-1" />
                      )}
                    </div>
                    <div className="text-gray-400 text-xs mt-1">
                      {n.message}
                    </div>
                    <div className="text-gray-600 text-xs mt-2">
                      {new Date(n.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
