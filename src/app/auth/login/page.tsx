"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authApi } from "@/lib/api";
import { setAuth, redirectByRole } from "@/lib/auth";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const role = params.get("role") || "guest";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const DEMO = {
    guest: { email: "guest@thehotelier.com", password: "guest123" },
    staff: { email: "staff@thehotelier.com", password: "staff123" },
    admin: { email: "admin@thehotelier.com", password: "admin123" },
  };

  const ROLE_CONFIG = {
    guest: { label: "Guest", color: "#3B82F6", icon: "🛎️" },
    staff: { label: "Front Desk", color: "#6D9773", icon: "🏨" },
    admin: { label: "Administrator", color: "#FFBA00", icon: "⚙️" },
  };

  const cfg =
    ROLE_CONFIG[role as keyof typeof ROLE_CONFIG] || ROLE_CONFIG.guest;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login(email, password);
      const { token, user } = res.data;
      setAuth(token, user);
      toast.success(`Welcome back, ${user.name}!`);
      router.push(redirectByRole(user.role));
    } catch (err: any) {
      toast.error(
        err.response?.data?.message ||
          "Login failed. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  }

  function fillDemo() {
    const d = DEMO[role as keyof typeof DEMO] || DEMO.guest;
    setEmail(d.email);
    setPassword(d.password);
  }

  return (
    <div className="min-h-screen bg-primary-deep flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link
            href="/"
            className="text-3xl font-bold text-accent"
            style={{ fontFamily: "Playfair Display, Georgia, serif" }}
          >
            The HOTELIER
          </Link>
          <p className="text-text-soft mt-2 text-sm">
            Sign in to your {cfg.label} portal
          </p>
        </div>

        {/* Role Tabs */}
        <div className="flex gap-2 mb-6 bg-primary p-1 rounded-[1.5rem]">
          {Object.entries(ROLE_CONFIG).map(([r, c]) => (
            <Link
              key={r}
              href={`/auth/login?role=${r}`}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg text-center transition-all ${
                role === r
                  ? "bg-accent text-primary-dark"
                  : "text-text-soft hover:text-surface"
              }`}
            >
              {c.icon} {c.label}
            </Link>
          ))}
        </div>

        {/* Form */}
        <div className="bg-primary rounded-[1.5rem] border border-[rgba(255,186,0,0.1)] p-8 shadow-card">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-text-soft text-sm block mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-surface border-2 border-[rgba(255,186,0,0.2)] text-text rounded-[1.5rem] px-4 py-3 focus:outline-none focus:border-accent focus:ring-4 focus:ring-[rgba(255,186,0,0.14)] transition-all placeholder-text-muted text-sm"
              />
            </div>
            <div>
              <label className="text-text-soft text-sm block mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-surface border-2 border-[rgba(255,186,0,0.2)] text-text rounded-[1.5rem] px-4 py-3 pr-12 focus:outline-none focus:border-accent focus:ring-4 focus:ring-[rgba(255,186,0,0.14)] transition-all placeholder-text-muted text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text text-lg"
                >
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent hover:bg-transparent hover:border hover:border-accent hover:text-accent text-primary-dark font-bold py-3 rounded-[1.5rem] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-card"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          {/* Demo Quick Access */}
          <div className="mt-6 pt-6 border-t border-[rgba(255,186,0,0.08)]">
            <p className="text-text-soft text-xs text-center mb-3">
              Demo Quick Access
            </p>
            <button
              onClick={fillDemo}
              className="w-full bg-[rgba(255,186,0,0.1)] border border-[rgba(255,186,0,0.2)] text-accent py-2.5 rounded-[1.5rem] text-sm hover:bg-[rgba(255,186,0,0.15)] transition-colors"
            >
              Fill Demo Credentials ({cfg.label})
            </button>
          </div>
        </div>

        <p className="text-center text-text-soft text-sm mt-6">
          Don&apos;t have an account?{" "}
          <Link
            href={`/auth/register?role=${role}`}
            className="hover:text-accent hover:underline"
          >
            Register here
          </Link>
        </p>
        <p className="text-center mt-3">
          <Link href="/" className="text-text-soft text-xs hover:text-accent">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
