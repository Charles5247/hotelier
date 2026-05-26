"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { getUser, getToken } from "@/lib/auth";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  requiredRole?: "guest" | "staff" | "admin" | string[];
}

export default function DashboardLayout({
  children,
  title,
  requiredRole,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token || !user) {
      router.push("/auth/login");
      return;
    }
    if (requiredRole) {
      const allowed = Array.isArray(requiredRole)
        ? requiredRole
        : [requiredRole];
      if (!allowed.includes(user.role)) {
        router.push("/auth/login");
        return;
      }
    }
    setReady(true);
  }, [router, requiredRole]);

  if (!ready) {
    return (
      <div className="min-h-screen bg-secondary load-layout flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <div className="text-accent text-base font-medium font-display">
            Loading The HOTELIER…
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black dash-layout flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col lg:ml-64 min-w-0">
        <TopBar title={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
