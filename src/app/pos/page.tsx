"use client";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────

type ServiceCategory =
  | "Restaurant"
  | "Pool & Events"
  | "Bar & Lounge"
  | "Room Service"
  | "Spa"
  | "Table Booking";

interface MenuItem {
  id: string;
  name: string;
  category: ServiceCategory;
  price: number;
  emoji: string;
  description: string;
  available: boolean;
}

interface CartItem extends MenuItem {
  qty: number;
  note: string;
}

interface TableBooking {
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  occasion: string;
  note: string;
}

interface PoolReservation {
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  eventType: string;
  note: string;
}

type AdminView = "orders" | "walkin" | "bookings";

// ─── Data ─────────────────────────────────────────────────────────────────────

const MENU_ITEMS: MenuItem[] = [
  // Restaurant
  {
    id: "r1",
    name: "Club Sandwich",
    category: "Restaurant",
    price: 4500,
    emoji: "🥪",
    description: "Toasted triple-decker with chicken, bacon & veggies",
    available: true,
  },
  {
    id: "r2",
    name: "Jollof Rice & Chicken",
    category: "Restaurant",
    price: 5500,
    emoji: "🍛",
    description: "Smoky jollof rice with grilled chicken & sides",
    available: true,
  },
  {
    id: "r3",
    name: "Grilled Fish",
    category: "Restaurant",
    price: 8500,
    emoji: "🐟",
    description: "Whole tilapia, grilled with pepper sauce & plantain",
    available: true,
  },
  {
    id: "r4",
    name: "Pasta Carbonara",
    category: "Restaurant",
    price: 6500,
    emoji: "🍝",
    description: "Creamy pasta with turkey bacon & parmesan",
    available: true,
  },
  {
    id: "r5",
    name: "Peppersoup",
    category: "Restaurant",
    price: 4000,
    emoji: "🍲",
    description: "Spicy catfish peppersoup with yam",
    available: true,
  },
  {
    id: "r6",
    name: "Egusi Soup & Eba",
    category: "Restaurant",
    price: 3800,
    emoji: "🥣",
    description: "Rich egusi soup with eba and assorted meat",
    available: true,
  },

  // Bar & Lounge
  {
    id: "b1",
    name: "Cocktail of the Day",
    category: "Bar & Lounge",
    price: 7500,
    emoji: "🍹",
    description: "Bartender's signature cocktail — ask what's on today",
    available: true,
  },
  {
    id: "b2",
    name: "Premium Wine (Glass)",
    category: "Bar & Lounge",
    price: 8000,
    emoji: "🍷",
    description: "Curated red or white wine selection",
    available: true,
  },
  {
    id: "b3",
    name: "Craft Beer",
    category: "Bar & Lounge",
    price: 2500,
    emoji: "🍺",
    description: "Cold local or imported craft beer",
    available: true,
  },
  {
    id: "b4",
    name: "Champagne (Glass)",
    category: "Bar & Lounge",
    price: 15000,
    emoji: "🥂",
    description: "Moët & Chandon — perfect for celebrations",
    available: true,
  },
  {
    id: "b5",
    name: "Fresh Juice",
    category: "Bar & Lounge",
    price: 2000,
    emoji: "🥤",
    description: "Freshly blended fruit juice — tropical or citrus",
    available: true,
  },
  {
    id: "b6",
    name: "Mineral Water",
    category: "Bar & Lounge",
    price: 500,
    emoji: "💧",
    description: "Chilled 75cl bottled water",
    available: true,
  },

  // Pool & Events
  {
    id: "p1",
    name: "Pool Day Pass",
    category: "Pool & Events",
    price: 5000,
    emoji: "🏊",
    description: "Full-day access to pool, sun deck & towels",
    available: true,
  },
  {
    id: "p2",
    name: "Pool Snack Platter",
    category: "Pool & Events",
    price: 4500,
    emoji: "🍢",
    description: "Finger foods & dips delivered poolside",
    available: true,
  },
  {
    id: "p3",
    name: "Private Cabana Rental",
    category: "Pool & Events",
    price: 25000,
    emoji: "⛱️",
    description: "Exclusive poolside cabana for up to 6 people (half day)",
    available: true,
  },
  {
    id: "p4",
    name: "Event Hall (2 hrs)",
    category: "Pool & Events",
    price: 50000,
    emoji: "🎪",
    description: "Air-conditioned event hall — seats up to 80 guests",
    available: true,
  },

  // Room Service
  {
    id: "rs1",
    name: "Breakfast Tray",
    category: "Room Service",
    price: 4500,
    emoji: "🍳",
    description: "Continental or Nigerian breakfast delivered to your room",
    available: true,
  },
  {
    id: "rs2",
    name: "Late Night Snack",
    category: "Room Service",
    price: 3000,
    emoji: "🍟",
    description: "Fries, wings or light bites for late-night cravings",
    available: true,
  },
  {
    id: "rs3",
    name: "Extra Towels & Toiletries",
    category: "Room Service",
    price: 1000,
    emoji: "🛁",
    description: "Fresh towels, soap, shampoo & toothbrush kit",
    available: true,
  },
  {
    id: "rs4",
    name: "Room Ironing Service",
    category: "Room Service",
    price: 1500,
    emoji: "👔",
    description: "Up to 3 garments pressed and returned within 1 hour",
    available: true,
  },

  // Spa
  {
    id: "s1",
    name: "Swedish Massage (60 min)",
    category: "Spa",
    price: 18000,
    emoji: "💆",
    description: "Full-body relaxation massage with aromatic oils",
    available: true,
  },
  {
    id: "s2",
    name: "Facial Treatment",
    category: "Spa",
    price: 12000,
    emoji: "✨",
    description: "Deep cleanse & hydration facial with premium care essentials",
    available: true,
  },
  {
    id: "s3",
    name: "Couples Spa Package",
    category: "Spa",
    price: 45000,
    emoji: "👫",
    description: "Side-by-side massage & facial for two",
    available: true,
  },
  {
    id: "s4",
    name: "Manicure & Pedicure",
    category: "Spa",
    price: 8500,
    emoji: "💅",
    description: "Classic nail treatment with gel finish",
    available: true,
  },
];

const CATEGORIES: ServiceCategory[] = [
  "Restaurant",
  "Bar & Lounge",
  "Pool & Events",
  "Room Service",
  "Spa",
];
const TABLE_TIMES = [
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
];
const OCCASIONS = [
  "None",
  "Birthday",
  "Anniversary",
  "Proposal",
  "Business Dinner",
  "Family Gathering",
  "Celebration",
];
const EVENT_TYPES = [
  "Pool Party",
  "Corporate Event",
  "Birthday Party",
  "Wedding Reception",
  "Photoshoot",
  "Private Dining",
];
const PAYMENT_METHODS = ["Cash", "Card (POS)", "Transfer", "Room Charge"];

// Demo orders for admin view
const DEMO_ORDERS = [
  {
    id: "ORD-001",
    guest: "Adaeze Williams",
    room: "204",
    items: "Jollof Rice, Cocktail x2",
    amount: 20500,
    status: "pending",
    time: "14:32",
    method: "Room Charge",
  },
  {
    id: "ORD-002",
    guest: "Walk-in Guest",
    room: "—",
    items: "Club Sandwich, Water",
    amount: 5000,
    status: "completed",
    time: "14:18",
    method: "Cash",
  },
  {
    id: "ORD-003",
    guest: "Emeka Johnson",
    room: "312",
    items: "Swedish Massage",
    amount: 18000,
    status: "in_progress",
    time: "13:55",
    method: "Card (POS)",
  },
  {
    id: "ORD-004",
    guest: "Fatima Aliyu",
    room: "108",
    items: "Pool Day Pass x2, Snack Platter",
    amount: 14500,
    status: "completed",
    time: "11:20",
    method: "Transfer",
  },
];

const DEMO_TABLE_BOOKINGS = [
  {
    id: "TBK-001",
    name: "Chukwudi Okafor",
    phone: "0801 234 5678",
    date: "2025-05-06",
    time: "19:00",
    guests: 4,
    occasion: "Birthday",
    status: "confirmed",
  },
  {
    id: "TBK-002",
    name: "Zainab Musa",
    phone: "0802 987 6543",
    date: "2025-05-07",
    time: "20:00",
    guests: 2,
    occasion: "Anniversary",
    status: "pending",
  },
];

const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border border-yellow-200",
  in_progress: "bg-blue-100 text-blue-800 border border-blue-200",
  completed: "bg-green-100 text-green-800 border border-green-200",
  cancelled: "bg-red-100 text-red-800 border border-red-200",
};

// ─── Main Component ───────────────────────────────────────────────────────────

export default function POSPage() {
  // ─ Guest state
  const [activeTab, setActiveTab] = useState<"menu" | "table" | "pool">("menu");
  const [activeCategory, setActiveCategory] =
    useState<ServiceCategory>("Restaurant");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestRoom, setGuestRoom] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [specialNote, setSpecialNote] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [processing, setProcessing] = useState(false);

  // ─ Table booking state
  const [tableForm, setTableForm] = useState<TableBooking>({
    name: "",
    phone: "",
    date: "",
    time: "19:00",
    guests: 2,
    occasion: "None",
    note: "",
  });
  const [tableBooked, setTableBooked] = useState(false);

  // ─ Pool reservation state
  const [poolForm, setPoolForm] = useState<PoolReservation>({
    name: "",
    phone: "",
    date: "",
    time: "10:00",
    guests: 2,
    eventType: "Pool Party",
    note: "",
  });
  const [poolBooked, setPoolBooked] = useState(false);

  // ─ Admin state
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [adminView, setAdminView] = useState<AdminView>("orders");
  const [orders, setOrders] = useState(DEMO_ORDERS);
  const [tableBookings, setTableBookings] = useState(DEMO_TABLE_BOOKINGS);

  // ─── Cart helpers ──────────────────────────────────────────────────────────
  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing)
        return prev.map((c) =>
          c.id === item.id ? { ...c, qty: c.qty + 1 } : c,
        );
      return [...prev, { ...item, qty: 1, note: "" }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const updated = prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
      return updated;
    });
  };

  const clearCart = () => setCart([]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = Math.round(subtotal * 0.075);
  const total = subtotal + tax;

  const filteredMenu = MENU_ITEMS.filter((m) => m.category === activeCategory);

  // ─── Checkout ──────────────────────────────────────────────────────────────
  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    if (!guestName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!guestPhone.trim()) {
      toast.error("Please enter your phone number");
      return;
    }
    if (paymentMethod === "Room Charge" && !guestRoom.trim()) {
      toast.error("Please enter your room number for room charge");
      return;
    }
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1800));
    setProcessing(false);
    setOrderPlaced(true);
    // Add to admin orders list
    setOrders((prev) => [
      {
        id: `ORD-${String(prev.length + 5).padStart(3, "0")}`,
        guest: guestName,
        room: guestRoom || "—",
        items: cart
          .map((c) => `${c.name}${c.qty > 1 ? ` x${c.qty}` : ""}`)
          .join(", "),
        amount: total,
        status: "pending",
        time: new Date().toLocaleTimeString("en-NG", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        method: paymentMethod,
      },
      ...prev,
    ]);
    clearCart();
    setGuestName("");
    setGuestPhone("");
    setGuestRoom("");
    setSpecialNote("");
    toast.success(`Order placed! Total: ₦${total.toLocaleString()}`);
  };

  // ─── Table Booking ─────────────────────────────────────────────────────────
  const handleTableBooking = async () => {
    if (!tableForm.name || !tableForm.phone || !tableForm.date) {
      toast.error("Please fill in all required fields");
      return;
    }
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1500));
    setProcessing(false);
    const newBooking = {
      id: `TBK-${String(tableBookings.length + 3).padStart(3, "0")}`,
      name: tableForm.name,
      phone: tableForm.phone,
      date: tableForm.date,
      time: tableForm.time,
      guests: tableForm.guests,
      occasion: tableForm.occasion,
      status: "pending",
    };
    setTableBookings((prev) => [newBooking, ...prev]);
    setTableBooked(true);
    toast.success("Table reservation confirmed! We will send a reminder.");
  };

  // ─── Pool Reservation ──────────────────────────────────────────────────────
  const handlePoolReservation = async () => {
    if (!poolForm.name || !poolForm.phone || !poolForm.date) {
      toast.error("Please fill all required fields");
      return;
    }
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1500));
    setProcessing(false);
    setPoolBooked(true);
    toast.success("Pool/event reservation submitted! We will confirm shortly.");
  };

  // ─── Admin login ───────────────────────────────────────────────────────────
  const handleAdminLogin = () => {
    if (adminPin === "1234" || adminPin === "admin") {
      setAdminAuthenticated(true);
      toast.success("Admin access granted");
    } else {
      toast.error("Incorrect PIN");
    }
  };

  const updateOrderStatus = (id: string, status: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    toast.success(`Order ${id} updated to ${status}`);
  };

  // ─── Render ────────────────────────────────────────────────────────────────

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-[#111827] flex items-center justify-center px-4">
        <div className="bg-[#111827] rounded-3xl border border-slate-700 shadow-lg p-10 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-white mb-2 font-display">
            Order Placed!
          </h2>
          <p className="text-slate-400 mb-1">Your order is being prepared.</p>
          <p className="text-slate-400 text-sm mb-6">
            A staff member will be with you shortly.
          </p>
          <div className="bg-[#111827] rounded-xl border border-slate-700 p-4 mb-6 text-left text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Payment:</span>
              <span className="font-semibold text-white">
                {paymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Est. Wait:</span>
              <span className="font-semibold text-white">
                15 – 25 minutes
              </span>
            </div>
          </div>
          <button
            onClick={() => setOrderPlaced(false)}
            className="w-full py-3 bg-[#C9A96E] text-white font-bold rounded-xl hover:bg-[#E8D5A3] transition-all"
          >
            Place Another Order
          </button>
          <Link
            href="/"
            className="block mt-3 text-sm text-slate-400 hover:text-[#C9A96E] transition-colors"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (tableBooked) {
    return (
      <div className="min-h-screen bg-[#111827] flex items-center justify-center px-4">
        <div className="bg-[#111827] rounded-3xl border border-slate-700 shadow-lg p-10 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🍽️</div>
          <h2 className="text-2xl font-bold text-white mb-2 font-display">
            Table Reserved!
          </h2>
          <p className="text-slate-400 mb-6">
            Your reservation is confirmed. See you at {tableForm.time}.
          </p>
          <div className="bg-[#111827] rounded-xl border border-slate-700 p-4 mb-6 text-left text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Date:</span>
              <span className="font-semibold">{tableForm.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Time:</span>
              <span className="font-semibold">{tableForm.time}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Guests:</span>
              <span className="font-semibold">{tableForm.guests}</span>
            </div>
            {tableForm.occasion !== "None" && (
              <div className="flex justify-between">
                <span className="text-slate-400">Occasion:</span>
                <span className="font-semibold">{tableForm.occasion}</span>
              </div>
            )}
          </div>
          <button
            onClick={() => {
              setTableBooked(false);
              setTableForm({
                name: "",
                phone: "",
                date: "",
                time: "19:00",
                guests: 2,
                occasion: "None",
                note: "",
              });
            }}
            className="w-full py-3 bg-[#C9A96E] text-white font-bold rounded-xl hover:bg-[#E8D5A3] transition-all"
          >
            Make Another Booking
          </button>
          <Link
            href="/"
            className="block mt-3 text-sm text-slate-400 hover:text-[#C9A96E] transition-colors"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (poolBooked) {
    return (
      <div className="min-h-screen bg-[#111827] flex items-center justify-center px-4">
        <div className="bg-[#111827] rounded-3xl border border-slate-700 shadow-lg p-10 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🏊</div>
          <h2 className="text-2xl font-bold text-white mb-2 font-display">
            Reservation Submitted!
          </h2>
          <p className="text-slate-400 mb-6">
            We will confirm your pool/event booking within 2 hours.
          </p>
          <button
            onClick={() => {
              setPoolBooked(false);
              setPoolForm({
                name: "",
                phone: "",
                date: "",
                time: "10:00",
                guests: 2,
                eventType: "Pool Party",
                note: "",
              });
            }}
            className="w-full py-3 bg-[#C9A96E] text-white font-bold rounded-xl hover:bg-[#E8D5A3] transition-all"
          >
            New Reservation
          </button>
          <Link
            href="/"
            className="block mt-3 text-sm text-slate-400 hover:text-[#C9A96E] transition-colors"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // ─── Admin Portal ──────────────────────────────────────────────────────────

  if (showAdmin) {
    if (!adminAuthenticated) {
      return (
        <div className="min-h-screen bg-[#111827] flex items-center justify-center px-4">
          <div className="bg-[#0f1720] rounded-3xl border border-slate-700 shadow-lg p-8 max-w-sm w-full">
            <div className="text-center mb-6">
              <div className="text-4xl mb-2">🔐</div>
              <h2 className="text-xl font-bold text-white font-display">
                Staff / Admin Access
              </h2>
              <p className="text-slate-400 text-sm mt-1">
                Enter your PIN or use admin credentials
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                  Access PIN / Password
                </label>
                <input
                  type="password"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
                  className="w-full bg-[#111827] border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#C9A96E] text-center text-lg tracking-widest"
                  placeholder="••••"
                  maxLength={20}
                />
                <p className="text-[#B8A88A] text-xs mt-1">Demo PIN: 1234</p>
              </div>
              <button
                onClick={handleAdminLogin}
                className="w-full py-3 bg-[#C9A96E] text-white font-bold rounded-xl hover:bg-[#E8D5A3] transition-all"
              >
                Access Admin POS
              </button>
              <button
                onClick={() => setShowAdmin(false)}
                className="w-full py-2.5 text-sm text-slate-400 hover:text-white transition-colors"
              >
                ← Back to Guest POS
              </button>
              <div className="pt-2 border-t border-slate-700 text-center">
                <Link
                  href="/auth/login?role=admin"
                  className="text-xs text-[#C9A96E] hover:underline"
                >
                  Full Admin Dashboard →
                </Link>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Admin authenticated — full admin POS view
    return (
      <div className="min-h-screen bg-[#020816]">
        {/* Admin Top Bar */}
        <header className="bg-[#1C1814] border-b border-[rgba(201,169,110,0.15)] px-6 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold text-[#C9A96E] font-display">
              The HOTELIER
            </span>
            <span className="text-xs text-[#7A6A52] bg-[rgba(201,169,110,0.1)] px-2 py-1 rounded-full border border-[rgba(201,169,110,0.2)]">
              🍽️ Admin POS
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/admin/pos"
              className="text-xs text-[#C9A96E] hover:underline hidden md:block"
            >
              Full Dashboard →
            </Link>
            <button
              onClick={() => {
                setAdminAuthenticated(false);
                setShowAdmin(false);
                setAdminPin("");
              }}
              className="px-3 py-1.5 text-xs text-red-400 border border-red-400/30 rounded-lg hover:bg-red-400/10 transition-all"
            >
              Exit Admin
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Admin Nav */}
          <div className="flex gap-2 mb-6 bg-[#111827] rounded-xl border border-slate-700 p-1 w-fit shadow-sm">
            {(
              [
                {
                  key: "orders",
                  label: "📋 Live Orders",
                  count: orders.filter((o) => o.status === "pending").length,
                },
                { key: "walkin", label: "🛒 Walk-in Sale", count: null },
                {
                  key: "bookings",
                  label: "📅 Table Bookings",
                  count: tableBookings.filter((b) => b.status === "pending")
                    .length,
                },
              ] as { key: AdminView; label: string; count: number | null }[]
            ).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setAdminView(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  adminView === tab.key
                    ? "bg-[#C9A96E] text-white shadow-sm"
                    : "text-slate-400 hover:bg-[#111827]"
                }`}
              >
                {tab.label}
                {tab.count !== null && tab.count > 0 && (
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                      adminView === tab.key
                        ? "bg-[#1a1a1a]/20 text-white"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* ── Live Orders ── */}
          {adminView === "orders" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold text-white font-display">
                  Live Orders
                </h2>
                <span className="text-xs text-slate-400">
                  {orders.length} total orders today
                </span>
              </div>
              <div className="grid gap-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#111827] rounded-xl border border-slate-700 p-5 shadow-sm flex flex-col md:flex-row md:items-center gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <span className="font-bold text-white text-sm">
                          {order.id}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-semibold ${ORDER_STATUS_COLORS[order.status]}`}
                        >
                          {order.status.replace("_", " ")}
                        </span>
                        <span className="text-xs text-slate-400">
                          {order.time}
                        </span>
                      </div>
                      <p className="text-white font-medium text-sm">
                        {order.guest}{" "}
                        {order.room !== "—" && (
                          <span className="text-slate-400 font-normal">
                            · Room {order.room}
                          </span>
                        )}
                      </p>
                      <p className="text-slate-400 text-xs mt-0.5 truncate">
                        {order.items}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="text-right">
                        <div className="font-bold text-white">
                          ₦{order.amount.toLocaleString()}
                        </div>
                        <div className="text-xs text-slate-400">
                          {order.method}
                        </div>
                      </div>
                      <select
                        aria-label="Update order status"
                        title="Update order status"
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value)
                        }
                        className="border border-slate-700 rounded-lg px-3 py-1.5 text-xs bg-[#111827] text-white focus:outline-none focus:border-[#C9A96E] cursor-pointer"
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Walk-in Sale ── */}
          {adminView === "walkin" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Menu panel */}
              <div className="lg:col-span-2 space-y-4">
                <h2 className="text-lg font-bold text-white font-display">
                  Create Walk-in Sale
                </h2>
                {/* Category filter */}
                <div className="flex gap-2 flex-wrap">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
                        activeCategory === cat
                          ? "bg-[#C9A96E] text-white border-[#C9A96E] shadow-sm"
                          : "bg-[#111827] text-slate-400 border-slate-700 hover:border-[#C9A96E]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredMenu.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => addToCart(item)}
                      className="bg-[#111827] border border-slate-700 rounded-xl p-4 text-left hover:border-[#C9A96E] hover:shadow-md transition-all group flex gap-3 items-start"
                    >
                      <span className="text-2xl">{item.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-white text-sm group-hover:text-[#8B6914] transition-colors">
                          {item.name}
                        </div>
                        <div className="text-slate-400 text-xs mt-0.5 line-clamp-1">
                          {item.description}
                        </div>
                        <div className="text-[#C9A96E] font-bold text-sm mt-1">
                          ₦{item.price.toLocaleString()}
                        </div>
                      </div>
                      <div className="flex-shrink-0 w-7 h-7 bg-[#111827] group-hover:bg-[#C9A96E] rounded-full flex items-center justify-center text-[#C9A96E] group-hover:text-white font-bold text-lg transition-all">
                        +
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Cart panel */}
              <div className="bg-[#111827] border border-slate-700 rounded-2xl shadow-sm flex flex-col">
                <div className="px-5 py-4 border-b border-slate-700">
                  <h3 className="font-bold text-white">Order Summary</h3>
                  <p className="text-xs text-slate-400">
                    {cart.length === 0
                      ? "No items yet"
                      : `${cart.reduce((s, c) => s + c.qty, 0)} items`}
                  </p>
                </div>
                <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3 max-h-60">
                  {cart.length === 0 ? (
                    <div className="text-center py-6 text-[#B8A88A] text-sm">
                      Click items to add to order
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <span className="text-lg">{item.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#C9A96E]">
                            ₦{(item.price * item.qty).toLocaleString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => updateQty(item.id, -1)}
                            className="w-6 h-6 bg-[#111827] border border-slate-700 rounded-full text-xs font-bold text-slate-400 hover:border-[#C9A96E] hover:text-[#C9A96E] transition-all"
                          >
                            −
                          </button>
                          <span className="text-xs font-bold text-white w-4 text-center">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateQty(item.id, 1)}
                            className="w-6 h-6 bg-[#111827] border border-slate-700 rounded-full text-xs font-bold text-slate-400 hover:border-[#C9A96E] hover:text-[#C9A96E] transition-all"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                {cart.length > 0 && (
                  <div className="px-5 py-4 border-t border-slate-700 space-y-3">
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between text-slate-400">
                        <span>Subtotal</span>
                        <span>₦{subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>VAT (7.5%)</span>
                        <span>₦{tax.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between font-bold text-white text-base pt-1 border-t border-slate-700">
                        <span>Total</span>
                        <span className="text-[#C9A96E]">
                          ₦{total.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <input
                      aria-label="Guest name"
                      title="Guest name"
                      placeholder="Guest name (optional)"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400"
                    />
                    <select
                      aria-label="Payment method"
                      title="Payment method"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]"
                    >
                      {PAYMENT_METHODS.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                    <button
                      onClick={handleCheckout}
                      disabled={processing}
                      className="w-full py-3 bg-[#C9A96E] text-white font-bold rounded-xl hover:bg-[#E8D5A3] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {processing ? (
                        <>
                          <div className="w-4 h-4 border-2 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" />
                          Processing…
                        </>
                      ) : (
                        "💳 Complete Sale"
                      )}
                    </button>
                    <button
                      onClick={clearCart}
                      className="w-full py-2 text-xs text-red-500 hover:text-red-700 transition-colors"
                    >
                      Clear Order
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Table Bookings ── */}
          {adminView === "bookings" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-white font-display">
                Table Reservations
              </h2>
              <div className="grid gap-4">
                {tableBookings.map((b) => (
                  <div
                    key={b.id}
                    className="bg-[#111827] rounded-xl border border-slate-700 p-5 shadow-sm flex flex-col md:flex-row md:items-center gap-4"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <span className="font-bold text-white text-sm">
                          {b.id}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                            b.status === "confirmed"
                              ? "bg-green-100 text-green-700 border border-green-200"
                              : "bg-yellow-100 text-yellow-700 border border-yellow-200"
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <p className="font-medium text-white text-sm">
                        {b.name}{" "}
                        <span className="text-slate-400 font-normal text-xs">
                          · {b.phone}
                        </span>
                      </p>
                      <p className="text-slate-400 text-xs mt-0.5">
                        📅 {b.date} at {b.time} · {b.guests} guests
                        {b.occasion !== "None" ? ` · ${b.occasion}` : ""}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() =>
                          setTableBookings((prev) =>
                            prev.map((tb) =>
                              tb.id === b.id
                                ? { ...tb, status: "confirmed" }
                                : tb,
                            ),
                          )
                        }
                        className="px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs font-semibold hover:bg-green-100 transition-all"
                      >
                        ✓ Confirm
                      </button>
                      <button
                        onClick={() =>
                          setTableBookings((prev) =>
                            prev.filter((tb) => tb.id !== b.id),
                          )
                        }
                        className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold hover:bg-red-100 transition-all"
                      >
                        ✕ Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── Guest POS (public, no login required) ────────────────────────────────

  return (
    <div className="min-h-screen bg-[#111827]">
      {/* Header */}
      <header className="bg-[#111827] border-b border-slate-700 shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="text-xl font-bold text-[#C9A96E] font-display"
          >
            The HOTELIER
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-slate-400">
              Hotel Services & POS
            </span>
            <button
              onClick={() => setShowAdmin(true)}
              className="px-3 py-1.5 text-xs font-semibold text-[#8B6914] bg-[rgba(201,169,110,0.12)] border border-[rgba(201,169,110,0.3)] rounded-lg hover:bg-[rgba(201,169,110,0.2)] transition-all"
            >
              🔐 Staff / Admin
            </button>
            <Link
              href="/auth/login?role=guest"
              className="px-3 py-1.5 text-xs font-semibold bg-[#C9A96E] text-white rounded-lg hover:bg-[#E8D5A3] transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3 font-display">
            Hotel Services
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Order food & drinks, book a table, reserve the pool, or request room
            services — no account needed.
          </p>
        </div>

        {/* Main Tabs */}
        <div className="flex gap-2 justify-center mb-8 bg-[#111827] rounded-2xl border border-slate-700 p-1.5 w-fit mx-auto shadow-sm">
          {(
            [
              {
                key: "menu",
                label: "🍽️ Order Now",
                desc: "Food, drinks & services",
              },
              {
                key: "table",
                label: "🍽️ Book a Table",
                desc: "Restaurant reservations",
              },
              {
                key: "pool",
                label: "🏊 Pool / Event",
                desc: "Pool & venue bookings",
              },
            ] as {
              key: "menu" | "table" | "pool";
              label: string;
              desc: string;
            }[]
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.key
                  ? "bg-[#C9A96E] text-white shadow-sm"
                  : "text-slate-400 hover:bg-[#111827]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── ORDER NOW TAB ──────────────────────────────────────────────────── */}
        {activeTab === "menu" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Menu grid */}
            <div className="lg:col-span-2 space-y-5">
              {/* Category filter */}
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
                      activeCategory === cat
                        ? "bg-[#C9A96E] text-white border-[#C9A96E] shadow-sm"
                        : "bg-[#111827] text-slate-400 border-slate-700 hover:border-[#C9A96E]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Menu cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredMenu.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => addToCart(item)}
                    className="bg-[#111827] border border-slate-700 rounded-2xl p-4 text-left hover:border-[#C9A96E] hover:shadow-md transition-all group flex gap-3 items-start"
                  >
                    <div className="w-12 h-12 bg-[#111827] rounded-xl flex items-center justify-center text-2xl flex-shrink-0 group-hover:bg-[rgba(201,169,110,0.1)] transition-colors">
                      {item.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-white text-sm group-hover:text-[#8B6914] transition-colors">
                        {item.name}
                      </div>
                      <div className="text-slate-400 text-xs mt-0.5 line-clamp-2 leading-relaxed">
                        {item.description}
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[#C9A96E] font-bold text-sm">
                          ₦{item.price.toLocaleString()}
                        </span>
                        <span className="text-[#C9A96E] text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity bg-[rgba(201,169,110,0.1)] px-2 py-0.5 rounded-full">
                          + Add
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Cart sidebar */}
            <div className="bg-[#111827] border border-slate-700 rounded-2xl shadow-sm flex flex-col sticky top-24 max-h-[calc(100vh-7rem)]">
              {/* Cart header */}
              <div className="px-5 py-4 border-b border-slate-700 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white font-display">
                    Your Order
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {cart.length === 0
                      ? "No items added yet"
                      : `${cart.reduce((s, c) => s + c.qty, 0)} item${cart.reduce((s, c) => s + c.qty, 0) !== 1 ? "s" : ""}`}
                  </p>
                </div>
                {cart.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="text-xs text-red-500 hover:text-red-700 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Cart items */}
              <div className="flex-1 overflow-y-auto px-5 py-3 space-y-3">
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <div className="text-4xl mb-3 opacity-30">🛒</div>
                    <p className="text-[#B8A88A] text-sm">
                      Select items from the menu
                    </p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 py-2 border-b border-slate-700 last:border-0"
                    >
                      <span className="text-xl flex-shrink-0 mt-0.5">
                        {item.emoji}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-white truncate">
                          {item.name}
                        </div>
                        <div className="text-xs text-[#C9A96E] font-medium">
                          ₦{(item.price * item.qty).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="w-6 h-6 bg-[#111827] border border-slate-700 rounded-full text-xs font-bold text-slate-400 hover:border-[#C9A96E] hover:text-[#C9A96E] transition-all flex items-center justify-center"
                        >
                          −
                        </button>
                        <span className="text-sm font-bold text-white w-4 text-center">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="w-6 h-6 bg-[#111827] border border-slate-700 rounded-full text-xs font-bold text-slate-400 hover:border-[#C9A96E] hover:text-[#C9A96E] transition-all flex items-center justify-center"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Cart footer */}
              {cart.length > 0 && (
                <div className="px-5 py-5 border-t border-slate-700 space-y-3">
                  {/* Totals */}
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-slate-400">
                      <span>Subtotal</span>
                      <span>₦{subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>VAT (7.5%)</span>
                      <span>₦{tax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-bold text-white text-base pt-1.5 border-t border-slate-700 mt-1.5">
                      <span>Total</span>
                      <span className="text-[#C9A96E]">
                        ₦{total.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Guest details */}
                  <div className="space-y-2 pt-1">
                    <input
                      placeholder="Your name *"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400"
                    />
                    <input
                      aria-label="Phone number"
                      title="Phone number"
                      placeholder="Phone number *"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400"
                    />
                    <input
                      aria-label="Room number"
                      title="Room number"
                      placeholder="Room number (optional)"
                      value={guestRoom}
                      onChange={(e) => setGuestRoom(e.target.value)}
                      className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400"
                    />
                  </div>

                  {/* Payment method */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wide">
                      Payment
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PAYMENT_METHODS.map((m) => (
                        <button
                          key={m}
                          onClick={() => setPaymentMethod(m)}
                          className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-all ${
                            paymentMethod === m
                              ? "bg-[#C9A96E] text-white border-[#C9A96E]"
                              : "bg-[#111827] text-slate-400 border-slate-700 hover:border-[#C9A96E]"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMethod === "Room Charge" && (
                    <input
                      aria-label="Room number"
                      title="Room number"
                      placeholder="Room number (required) *"
                      value={guestRoom}
                      onChange={(e) => setGuestRoom(e.target.value)}
                      className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400"
                    />
                  )}

                  <textarea
                    aria-label="Special requests"
                    title="Special requests"
                    placeholder="Special requests (optional)"
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    rows={2}
                    className="w-full border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400 resize-none"
                  />

                  <button
                    onClick={handleCheckout}
                    disabled={processing}
                    className="w-full py-3.5 bg-[#C9A96E] text-white font-bold rounded-xl hover:bg-[#E8D5A3] transition-all disabled:opacity-60 flex items-center justify-center gap-2 text-sm"
                  >
                    {processing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" />
                        Placing order…
                      </>
                    ) : (
                      <>🍽️ Place Order — ₦{total.toLocaleString()}</>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TABLE BOOKING TAB ──────────────────────────────────────────────── */}
        {activeTab === "table" && (
          <div className="max-w-xl mx-auto">
            <div className="bg-[#111827] border border-slate-700 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-7 py-5 border-b border-slate-700 bg-[#111827]">
                <h2 className="text-xl font-bold text-white font-display">
                  🍽️ Reserve a Table
                </h2>
                <p className="text-slate-400 text-sm mt-0.5">
                  Book your dining experience at our restaurant
                </p>
              </div>
              <div className="px-7 py-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Full Name *
                    </label>
                    <input
                      placeholder="Your name"
                      value={tableForm.name}
                      onChange={(e) =>
                        setTableForm((p) => ({ ...p, name: e.target.value }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Phone *
                    </label>
                    <input
                      placeholder="08XX XXX XXXX"
                      value={tableForm.phone}
                      onChange={(e) =>
                        setTableForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Date *
                    </label>
                    <input
                      aria-label="Booking date"
                      title="Booking date"
                      type="date"
                      value={tableForm.date}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) =>
                        setTableForm((p) => ({ ...p, date: e.target.value }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Time *
                    </label>
                    <select
                      aria-label="Booking time"
                      title="Booking time"
                      value={tableForm.time}
                      onChange={(e) =>
                        setTableForm((p) => ({ ...p, time: e.target.value }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]"
                    >
                      {TABLE_TIMES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Number of Guests
                    </label>
                    <select
                      aria-label="Number of guests"
                      title="Number of guests"
                      value={tableForm.guests}
                      onChange={(e) =>
                        setTableForm((p) => ({
                          ...p,
                          guests: Number(e.target.value),
                        }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Occasion
                    </label>
                    <select
                      aria-label="Occasion"
                      title="Occasion"
                      value={tableForm.occasion}
                      onChange={(e) =>
                        setTableForm((p) => ({
                          ...p,
                          occasion: e.target.value,
                        }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]"
                    >
                      {OCCASIONS.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                    Special Requests
                  </label>
                  <textarea
                    placeholder="Dietary requirements, seating preferences, decorations…"
                    value={tableForm.note}
                    onChange={(e) =>
                      setTableForm((p) => ({ ...p, note: e.target.value }))
                    }
                    rows={3}
                    className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400 resize-none"
                  />
                </div>
                <button
                  onClick={handleTableBooking}
                  disabled={processing}
                  className="w-full py-3.5 bg-[#C9A96E] text-white font-bold rounded-xl hover:bg-[#E8D5A3] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {processing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" />
                      Booking…
                    </>
                  ) : (
                    "🍽️ Reserve Table"
                  )}
                </button>
                <p className="text-xs text-[#B8A88A] text-center">
                  No payment required now. We will confirm via phone.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── POOL & EVENT TAB ───────────────────────────────────────────────── */}
        {activeTab === "pool" && (
          <div className="max-w-xl mx-auto">
            <div className="bg-[#111827] border border-slate-700 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-7 py-5 border-b border-slate-700 bg-[#111827]">
                <h2 className="text-xl font-bold text-white font-display">
                  🏊 Pool & Event Reservation
                </h2>
                <p className="text-slate-400 text-sm mt-0.5">
                  Book the pool, cabana or event venue
                </p>
              </div>
              <div className="px-7 py-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Full Name *
                    </label>
                    <input
                      placeholder="Your name"
                      value={poolForm.name}
                      onChange={(e) =>
                        setPoolForm((p) => ({ ...p, name: e.target.value }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Phone *
                    </label>
                    <input
                      placeholder="08XX XXX XXXX"
                      value={poolForm.phone}
                      onChange={(e) =>
                        setPoolForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Date *
                    </label>
                    <input
                      aria-label="Reservation date"
                      title="Reservation date"
                      type="date"
                      value={poolForm.date}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) =>
                        setPoolForm((p) => ({ ...p, date: e.target.value }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Start Time
                    </label>
                    <select
                      aria-label="Start time"
                      title="Start time"
                      value={poolForm.time}
                      onChange={(e) =>
                        setPoolForm((p) => ({ ...p, time: e.target.value }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]"
                    >
                      {[
                        "08:00",
                        "09:00",
                        "10:00",
                        "11:00",
                        "12:00",
                        "13:00",
                        "14:00",
                        "15:00",
                        "16:00",
                        "17:00",
                      ].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Guests
                    </label>
                    <select
                      aria-label="Number of guests"
                      title="Number of guests"
                      value={poolForm.guests}
                      onChange={(e) =>
                        setPoolForm((p) => ({
                          ...p,
                          guests: Number(e.target.value),
                        }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 50].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                      Event Type
                    </label>
                    <select
                      aria-label="Event type"
                      title="Event type"
                      value={poolForm.eventType}
                      onChange={(e) =>
                        setPoolForm((p) => ({
                          ...p,
                          eventType: e.target.value,
                        }))
                      }
                      className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]"
                    >
                      {EVENT_TYPES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
                    Additional Notes
                  </label>
                  <textarea
                    placeholder="Equipment needs, setup requirements, food & beverage requests…"
                    value={poolForm.note}
                    onChange={(e) =>
                      setPoolForm((p) => ({ ...p, note: e.target.value }))
                    }
                    rows={3}
                    className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#C9A96E] bg-[#111827] placeholder-slate-400 resize-none"
                  />
                </div>
                {/* Pricing reference */}
                <div className="bg-[#111827] rounded-xl border border-slate-700 p-4">
                  <p className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wide">
                    Pricing Reference
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                    <div>
                      🏊 Day Pass (per person) —{" "}
                      <span className="text-[#C9A96E] font-semibold">
                        ₦5,000
                      </span>
                    </div>
                    <div>
                      ⛱️ Cabana (half day) —{" "}
                      <span className="text-[#C9A96E] font-semibold">
                        ₦25,000
                      </span>
                    </div>
                    <div>
                      🎪 Event Hall (2 hrs) —{" "}
                      <span className="text-[#C9A96E] font-semibold">
                        ₦50,000
                      </span>
                    </div>
                    <div>
                      🍢 Poolside Catering —{" "}
                      <span className="text-[#C9A96E] font-semibold">
                        On request
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handlePoolReservation}
                  disabled={processing}
                  className="w-full py-3.5 bg-[#C9A96E] text-white font-bold rounded-xl hover:bg-[#E8D5A3] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {processing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" />
                      Submitting…
                    </>
                  ) : (
                    "🏊 Submit Reservation"
                  )}
                </button>
                <p className="text-xs text-[#B8A88A] text-center">
                  No payment required now. Our team will contact you to confirm.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

