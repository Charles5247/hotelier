"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authApi } from "@/lib/api";
import { setAuth, redirectByRole } from "@/lib/auth";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const params = useSearchParams();
  const role = params.get("role") || "guest";
  const referralCode = params.get("ref") || "";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    referral_code: referralCode,
  });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const ROLE_CONFIG = {
    guest: {
      label: "Guest",
      color: "#3B82F6",
      icon: "🛎️",
      description: "Create your guest account",
    },
    staff: {
      label: "Front Desk Staff",
      color: "#6D9773",
      icon: "🏨",
      description: "Create your staff account",
    },
    admin: {
      label: "Administrator",
      color: "#FFBA00",
      icon: "⚙️",
      description: "Create your admin account",
    },
  };

  const cfg =
    ROLE_CONFIG[role as keyof typeof ROLE_CONFIG] || ROLE_CONFIG.guest;

  function update(field: string, val: string) {
    setForm((f) => ({ ...f, [field]: val }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role,
        referral_code: form.referral_code || undefined,
      });
      const { token, user } = res.data;
      setAuth(token, user);
      toast.success(`Welcome to The HOTELIER, ${user.name}!`);
      router.push(redirectByRole(user.role));
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-primary-deep flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link
            href="/"
            className="text-3xl font-bold text-accent"
            style={{ fontFamily: "Playfair Display, Georgia, serif" }}
          >
            The HOTELIER
          </Link>
          <p className="text-text-soft mt-2 text-sm">{cfg.description}</p>
        </div>

        {/* Role Tabs */}
        <div className="flex gap-2 mb-6 bg-primary p-1 rounded-[1.5rem]">
          {Object.entries(ROLE_CONFIG).map(([r, c]) => (
            <Link
              key={r}
              href={`/auth/register?role=${r}`}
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
        <div className="bg-primary rounded-[1.5rem] border border-[rgba(255,186,0,0.1)] p-8 shadow-card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              {
                label: "Full Name",
                field: "name",
                type: "text",
                placeholder: "John Adeyemi",
              },
              {
                label: "Email Address",
                field: "email",
                type: "email",
                placeholder: "john@example.com",
              },
              {
                label: "Phone Number",
                field: "phone",
                type: "tel",
                placeholder: "+234 800 123 4567",
              },
            ].map(({ label, field, type, placeholder }) => (
              <div key={field}>
                <label className="text-text-soft text-sm block mb-1.5">
                  {label}
                </label>
                <input
                  type={type}
                  required={field !== "phone"}
                  value={(form as any)[field]}
                  onChange={(e) => update(field, e.target.value)}
                  placeholder={placeholder}
                  className="w-full bg-surface border-2 border-[rgba(255,186,0,0.2)] text-text rounded-[1.5rem] px-4 py-3 focus:outline-none focus:border-accent focus:ring-4 focus:ring-[rgba(255,186,0,0.14)] transition-all placeholder-text-muted text-sm"
                />
              </div>
            ))}
            <div>
              <label className="text-text-soft text-sm block mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full bg-[#3a3a3a] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-4 py-3 pr-12 focus:outline-none focus:border-[#C9A96E] transition-colors placeholder-gray-500 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>
            <div>
              <label className="text-text-soft text-sm block mb-1.5">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={form.confirm}
                onChange={(e) => update("confirm", e.target.value)}
                placeholder="Repeat password"
                className="w-full bg-[#3a3a3a] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-4 py-3 focus:outline-none focus:border-[#C9A96E] transition-colors placeholder-gray-500 text-sm"
              />
            </div>
            <div>
              <label className="text-text-soft text-sm block mb-1.5">
                Referral Code (optional)
              </label>
              <input
                type="text"
                value={form.referral_code}
                onChange={(e) => update("referral_code", e.target.value)}
                placeholder="Enter referral code"
                className="w-full bg-[#3a3a3a] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-4 py-3 focus:outline-none focus:border-[#C9A96E] transition-colors placeholder-gray-500 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent text-[var(--surface)] font-bold py-3 rounded-lg hover:bg-transparent hover:text-accent hover:border hover:border-accent transition-colors disabled:opacity-50 mt-2"
            >
              {loading ? "Creating Account…" : "Create Account"}
            </button>
          </form>
        </div>
        <p className="text-center text-text-soft text-sm mt-6">
          Already have an account?{" "}
          <Link
            href={`/auth/login?role=${role}`}
            className="hover:text-accent hover:underline"
          >
            Sign in here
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
