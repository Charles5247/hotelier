"use client";
import Link from "next/link";
import { useState, useEffect } from "react";

const FEATURES = [
  {
    icon: "🔑",
    title: "Smart Key Cards",
    desc: "NFC/QR-based digital key cards with real-time access control and audit logs.",
  },
  {
    icon: "📋",
    title: "Booking Management",
    desc: "Seamless reservations, check-in/check-out automation and guest history.",
  },
  {
    icon: "🧹",
    title: "Housekeeping",
    desc: "Assign, track and complete housekeeping tasks in real time.",
  },
  {
    icon: "🍽️",
    title: "POS & Room Service",
    desc: "In-room dining, bar, pool, and amenity orders processed instantly.",
  },
  {
    icon: "📊",
    title: "Analytics & Reports",
    desc: "Revenue, occupancy and performance insights at a glance.",
  },
  {
    icon: "🔔",
    title: "Real-time Alerts",
    desc: "Instant push notifications for staff and guests via Server-Sent Events.",
  },
  {
    icon: "💳",
    title: "Paystack & Flutterwave",
    desc: "Secure Nigerian payment processing built right in.",
  },
  {
    icon: "📦",
    title: "Inventory Control",
    desc: "Track hotel supplies, get low-stock alerts and manage providers.",
  },
];

const ROOM_TYPES = [
  {
    type: "Standard",
    price: "₦25,000",
    icon: "🛏️",
    color: "#3B82F6",
    perks: ["WiFi", "AC", "TV", "Mini Bar"],
  },
  {
    type: "Deluxe",
    price: "₦45,000",
    icon: "🌅",
    color: "#FFBA00",
    perks: ["WiFi", "AC", "TV", "Bathtub", "Balcony"],
  },
  {
    type: "Suite",
    price: "₦85,000",
    icon: "✨",
    color: "#6D9773",
    perks: ["WiFi", "AC", "TV", "Living Room", "Kitchen"],
  },
  {
    type: "Presidential",
    price: "₦150,000",
    icon: "👑",
    color: "#0C3B2E",
    perks: ["Everything+", "Butler", "Private Pool"],
  },
];

const STATS = [
  { value: "500+", label: "Rooms Managed" },
  { value: "99.9%", label: "Uptime" },
  { value: "50+", label: "Hotels Deployed" },
  { value: "24/7", label: "Support" },
];

const POS_SERVICES = [
  { icon: "🍽️", label: "Restaurant & Dining" },
  { icon: "🏊", label: "Pool & Events" },
  { icon: "🍹", label: "Bar & Lounge" },
  { icon: "🛎️", label: "Room Service" },
  { icon: "💆", label: "Spa & Wellness" },
  { icon: "🎰", label: "Table Reservations" },
];

export default function HomePage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <div className="hotel-band min-h-screen text-white ">
      {/* ─── Navbar ──────────────────────────────────────────── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-primary-deep/25 backdrop-blur border-b border-[rgba(255, 187, 0, 0.3)] shadow-lg"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-2xl font-bold text-accent font-display">
            The HOTELIER
          </span>
          <nav className="hidden md:flex items-center gap-8">
            {["Features", "Rooms", "Services"].map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase()}`}
                className="text-accent hover:text-text-soft text-sm transition-colors"
              >
                {l}
              </a>
            ))}
          </nav>
          <div className="flex gap-3">
            <Link
              href="/auth/login?role=guest"
              className="px-4 py-2 text-sm text-accent border-2 border-accent rounded-[1.5rem] hover:bg-[rgba(109,151,115,0.1)] transition-all font-semibold"
            >
              Sign In
            </Link>
            <Link
              href="/auth/register"
              className="px-4 py-2 text-sm bg-accent text-primary-dark font-semibold rounded-[1.5rem] hover:bg-secondary-mid hover:text-white transition-all shadow-card"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* ─── Hero ────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 bg-gradient-to-br from-[#ffba0024] via-[#1a1a1a] to-[#235347]" />
        <div className="absolute inset-0 opacity-5 hero-sparkles" />
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[rgba(201,169,110,0.1)] border border-[rgba(201,169,110,0.3)] rounded-full px-4 py-1.5 text-[#C9A96E] text-xs font-medium mb-6 uppercase tracking-widest">
            🏨 Premium Hotel Management System
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight font-display">
            The Future of <span className="text-[#C9A96E]">Hospitality</span>
            <br />
            Management
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            A complete hotel management platform built for African hoteliers —
            from smart key cards and real-time housekeeping to integrated
            payments and guest analytics.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/auth/login?role=guest"
              className="px-8 py-4 bg-[#FFBA00] text-[#1a1a1a] font-bold rounded-xl hover:bg-secondary hover:text-white transition-all shadow-lg shadow-[rgba(201,169,110,0.3)] text-sm"
            >
              Book a Room
            </Link>
            <Link
              href="/auth/login?role=admin"
              className="px-8 py-4 bg-transparent border border-[rgba(201,169,110,0.4)] text-white font-bold rounded-xl hover:bg-[rgba(201,169,110,0.1)] hover:text-secondary-mid transition-all text-sm"
            >
              Admin Portal →
            </Link>
            {/* POS replaces Marketplace */}
            <Link
              href="/pos"
              className="px-8 py-4 bg-transparent border border-[rgba(255,255,255,0.2)] text-white font-bold rounded-xl hover:border-[#C9A96E] hover:text-[#C9A96E] transition-all text-sm"
            >
              🍽️ Point of Sale
            </Link>
          </div>
        </div>
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-gray-600 text-2xl">
          ↓
        </div>
      </section>

      {/* ─── Stats ───────────────────────────────────────────── */}
      <section className="py-16 border-y border-[rgba(201,169,110,0.1)] bg-white">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-4xl font-bold text-text-muted mb-1 font-display">
                {s.value}
              </div>
              <div className="text-text-muted text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Features ────────────────────────────────────────── */}
      <section
        id="features"
        className="py-16 px-20 max-w-full mx-auto section-width"
      >
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 font-display">
            Everything You Need
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            A fully integrated suite of tools for modern hotel operations.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="bg-surface2 border border-[rgba(201,169,110,0.1)] rounded-2xl p-6  hover:border-[rgba(201,169,110,0.35)] hover:shadow-lg transition-all group"
            >
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-text-muted mb-2 group-hover:text-[#C9A96E] transition-colors">
                {f.title}
              </h3>
              <p className="text-text-muted text-sm leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── POS Services highlight ──────────────────────────── */}
      <section id="services" className="py-24 px-6 bg-[#151515] hero-sparkles">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-4 font-display">
              Hotel Services & POS
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              Guests can order services directly — no login required for
              walk-ins.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
            {POS_SERVICES.map((s) => (
              <div
                key={s.label}
                className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-2xl p-5 flex flex-col items-center gap-3 hover:border-[#C9A96E] hover:text-[#C9A96E] transition-all cursor-pointer group"
              >
                <span className="text-3xl">{s.icon}</span>
                <span className="text-xs text-gray-400 text-center group-hover:text-[#C9A96E] transition-colors font-medium">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link
              href="/pos"
              className="inline-flex items-center gap-2 px-8 py-4 bg-text-muted/80 border border-text text-white font-bold rounded-xl hover:border-[#C9A96E] hover:text-secondary hover:bg-accent/60 transition-all shadow-lg shadow-[rgba(201,169,110,0.2)] text-sm"
            >
              🍽️ Open POS Terminal
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Room Types ──────────────────────────────────────── */}
      <section id="rooms" className="py-24 px-6 section-width">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 font-display">
              Our Room Categories
            </h2>
            <p className="text-gray-400">
              Luxury at every level, priced for Nigerian hospitality.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {ROOM_TYPES.map((r) => (
              <div
                key={r.type}
                className="bg-text-light rounded-2xl border border-[rgba(107, 81, 10, 0.328)] overflow-hidden hover:scale-105 transition-transform group"
              >
                <div className="h-32 flex items-center justify-center text-5xl bg-secondary/50">
                  {r.icon}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-white">{r.type}</h3>
                    <span className="text-[#C9A96E] font-bold text-sm">
                      {r.price}
                      <span className="text-gray-500 font-normal">/night</span>
                    </span>
                  </div>
                  <ul className="space-y-1">
                    {r.perks.map((p) => (
                      <li
                        key={p}
                        className="text-gray-400 text-xs flex items-center gap-2"
                      >
                        <span className="text-green-400">✓</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/auth/login?role=guest"
                    className="mt-4 block text-center py-2.5 rounded-lg text-sm font-semibold transition-all bg-accent/10 text-accent border border-accent/20 hover:bg-accent/15"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Portal Access ───────────────────────────────────── */}
      <section className="py-24 px-6 bg-[#151515]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 font-display">
              Choose Your Portal
            </h2>
            <p className="text-gray-400">
              Three role-based dashboards, each purpose-built.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                role: "guest",
                icon: "🛎️",
                title: "Guest Portal",
                color: "#3B82F6",
                desc: "Browse rooms, make bookings, request services and manage your stay.",
                perks: [
                  "Room booking",
                  "Room service",
                  "QR key card",
                  "Bill tracking",
                ],
              },
              {
                role: "staff",
                icon: "🏨",
                title: "Staff Portal",
                color: "#10B981",
                desc: "Handle check-ins, manage housekeeping and process POS orders.",
                perks: [
                  "Check-in/out",
                  "Housekeeping",
                  "Key card ops",
                  "POS terminal",
                ],
              },
              {
                role: "admin",
                icon: "⚙️",
                title: "Admin Portal",
                color: "#C9A96E",
                desc: "Full visibility across rooms, staff, revenue and operations.",
                perks: [
                  "Full analytics",
                  "Staff mgmt",
                  "Revenue reports",
                  "All modules",
                ],
              },
            ].map((p) => (
              <div
                key={p.role}
                className="bg-[#1a1a1a] border border-[rgba(255,255,255,0.07)] rounded-2xl p-7 hover:border-[rgba(201,169,110,0.3)] transition-all"
              >
                <div className="text-4xl mb-4">{p.icon}</div>
                <h3 className="text-xl font-bold mb-2 text-accent">
                  {p.title}
                </h3>
                <p className="text-gray-400 text-sm mb-5">{p.desc}</p>
                <ul className="space-y-2 mb-6">
                  {p.perks.map((k) => (
                    <li
                      key={k}
                      className="text-gray-300 text-sm flex items-center gap-2"
                    >
                      <span className="text-green-400">✓</span>
                      {k}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/auth/login?role=${p.role}`}
                  className="block text-center py-3 rounded-xl font-semibold text-sm bg-accent/10 text-accent border border-accent/20 transition-all hover:bg-accent/15"
                >
                  Enter {p.title}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-gradient-to-r from-[#C9A96E]/10 via-[#C9A96E]/5 to-[#C9A96E]/10 border-y border-[rgba(201,169,110,0.15)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4 font-display">
            Ready to Transform Your Hotel?
          </h2>
          <p className="text-gray-400 mb-8">
            Join 50+ Nigerian hotels already using The HOTELIER platform.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/auth/register"
              className="px-10 py-4 border border-accent text-[#1a1a1a] font-bold rounded-xl hover:border-secondary transition-all shadow-lg shadow-[rgba(201,169,110,0.3)]"
            >
              Get Started Free
            </Link>
            <Link
              href="/pos"
              className="px-10 py-4 border border-secondary text-[#C9A96E] rounded-xl hover:bg-[rgba(201,169,110,0.1)] hover:border-accent font-semibold transition-all"
            >
              🍽️ Try POS Terminal
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Footer ──────────────────────────────────────────── */}
      <footer className="bg-[#0d0d0d] border-t border-[rgba(201,169,110,0.1)] py-12 px-6 hero-sparkles">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="text-[#C9A96E] font-bold text-lg mb-3 font-display">
                The HOTELIER
              </div>
              <p className="text-gray-500 text-xs leading-relaxed">
                Premium hotel management for African hoteliers. Built with ❤️ in
                Nigeria for Nigerians.
              </p>
            </div>
            {[
              {
                title: "Platform",
                links: [
                  ["Features", "#features"],
                  ["POS Terminal", "/pos"],
                  ["Services", "#services"],
                ],
              },
              {
                title: "Portals",
                links: [
                  ["Guest Login", "/auth/login?role=guest"],
                  ["Staff Login", "/auth/login?role=staff"],
                  ["Admin Login", "/auth/login?role=admin"],
                ],
              },
              {
                title: "Legal",
                links: [
                  ["Terms", "/terms"],
                  ["Privacy", "#"],
                  ["Support", "#"],
                ],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="text-gray-300 font-semibold text-sm mb-3">
                  {col.title}
                </h4>
                <ul className="space-y-2">
                  {col.links.map(([label, href]) => (
                    <li key={label}>
                      <Link
                        href={href}
                        className="text-gray-500 text-xs hover:text-[#C9A96E] transition-colors"
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-[rgba(255,255,255,0.05)] pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
            <p className="text-gray-600 text-xs">
              © {new Date().getFullYear()} The HOTELIER. All rights reserved.
            </p>
            <p className="text-gray-600 text-xs">
              Hotel Management System | By CAXiE Technologies Ltd.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
