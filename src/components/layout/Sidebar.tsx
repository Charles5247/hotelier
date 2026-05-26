"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const NAV_ADMIN = [
  { href: "/dashboard/admin", icon: "📊", label: "Dashboard" },
  { href: "/dashboard/admin/bookings", icon: "📋", label: "Bookings" },
  { href: "/dashboard/admin/rooms", icon: "🏨", label: "Rooms" },
  { href: "/dashboard/admin/guests", icon: "👥", label: "Guests" },
  { href: "/dashboard/admin/keycards", icon: "🔑", label: "Key Cards" },
  { href: "/dashboard/admin/housekeeping", icon: "🧹", label: "Housekeeping" },
  { href: "/dashboard/admin/pos", icon: "🍽️", label: "POS Orders" },
  { href: "/dashboard/admin/inventory", icon: "📦", label: "Inventory" },
  { href: "/dashboard/admin/staff", icon: "👔", label: "Staff" },
  { href: "/dashboard/admin/coupons", icon: "🎟️", label: "Coupons" },
  { href: "/dashboard/admin/products", icon: "🛎️", label: "Services Catalog" },
  { href: "/dashboard/admin/vendors", icon: "🤝", label: "Providers" },
  { href: "/dashboard/admin/reports", icon: "📈", label: "Reports" },
  {
    href: "/dashboard/admin/notifications",
    icon: "🔔",
    label: "Notifications",
  },
];

const NAV_STAFF = [
  { href: "/dashboard/staff", icon: "📊", label: "Dashboard" },
  { href: "/dashboard/staff/checkin", icon: "✅", label: "Check-in / Out" },
  { href: "/dashboard/staff/bookings", icon: "📋", label: "Bookings" },
  { href: "/dashboard/staff/rooms", icon: "🏨", label: "Rooms" },
  { href: "/dashboard/staff/keycards", icon: "🔑", label: "Key Cards" },
  { href: "/dashboard/staff/housekeeping", icon: "🧹", label: "Housekeeping" },
  { href: "/dashboard/staff/pos", icon: "🍽️", label: "POS Terminal" },
  {
    href: "/dashboard/staff/notifications",
    icon: "🔔",
    label: "Notifications",
  },
];

const NAV_GUEST = [
  { href: "/dashboard/guest", icon: "🏠", label: "My Stay" },
  { href: "/dashboard/guest/bookings", icon: "📋", label: "My Bookings" },
  { href: "/dashboard/guest/rooms", icon: "🏨", label: "Browse Rooms" },
  { href: "/dashboard/guest/services", icon: "🛎️", label: "Room Service" },
  {
    href: "/dashboard/guest/notifications",
    icon: "🔔",
    label: "Notifications",
  },
  { href: "/dashboard/guest/profile", icon: "👤", label: "My Profile" },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navLinks =
    user?.role === "admin"
      ? NAV_ADMIN
      : user?.role === "staff"
        ? NAV_STAFF
        : NAV_GUEST;

  const roleLabel =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "staff"
        ? "Front Desk"
        : "Guest";

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar — intentionally dark to contrast light main content */}
      <aside
        className={cn(
          "fixed left-0 top-0 bottom-0 w-64 z-50 flex flex-col transition-transform duration-300",
          /* Dark green background */
          "bg-primary-deep border-r border-[rgba(255,186,0,0.1)]",
          "lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand */}
        <div className="px-6 py-5 border-b border-[rgba(255,186,0,0.08)]">
          <Link
            href="/"
            className="text-xl font-bold text-accent tracking-wide"
            style={{ fontFamily: "Playfair Display, Georgia, serif" }}
          >
            The HOTELIER
          </Link>
          <div className="mt-1 text-[10px] text-text-soft uppercase tracking-widest">
            {roleLabel} Portal
          </div>
        </div>

        {/* User info */}
        {user && (
          <div className="px-6 py-4 border-b border-[rgba(255,186,0,0.06)]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-accent rounded-full flex items-center justify-center text-primary-dark font-bold text-sm flex-shrink-0 shadow-card">
                {user.name
                  .split(" ")
                  .map((n: string) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-surface font-medium text-sm truncate">
                  {user.name}
                </div>
                <div className="text-text-soft text-xs truncate">
                  {user.email}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-[1.5rem] text-sm transition-all",
                  isActive
                    ? "bg-[rgba(255,186,0,0.12)] text-accent font-medium"
                    : "text-text-soft hover:text-surface hover:bg-[rgba(255,186,0,0.08)]",
                )}
              >
                <span className="text-base w-5 text-center">{link.icon}</span>
                <span>{link.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-[rgba(255,186,0,0.08)] space-y-0.5">
          <Link
            href="/pos"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-[1.5rem] text-sm text-text-soft hover:text-surface hover:bg-[rgba(255,186,0,0.08)] transition-all"
          >
            <span className="text-base w-5 text-center">🧾</span>
            <span>POS Terminal</span>
          </Link>
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2.5 rounded-[1.5rem] text-sm text-text-soft hover:text-surface hover:bg-[rgba(255,186,0,0.08)] transition-all"
          >
            <span className="text-base w-5 text-center">🏠</span>
            <span>Back to Site</span>
          </Link>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[1.5rem] text-sm text-red-400 hover:text-red-300 hover:bg-[rgba(244,63,94,0.12)] transition-all"
          >
            <span className="text-base w-5 text-center">🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
