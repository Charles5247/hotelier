"use client";
import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import RoomCard from "@/components/ui/RoomCard";
import Modal from "@/components/ui/Modal";
import { Search, Filter } from "lucide-react";
import { toast } from "sonner";

interface Room {
  id: string;
  room_number: string;
  type: string;
  status: "available" | "occupied" | "maintenance" | "reserved";
  price_per_night: number;
  capacity: number;
  amenities?: string[];
  floor?: number;
  rating?: number;
  description?: string;
}

const ROOMS: Room[] = [
  {
    id: "1",
    room_number: "101",
    type: "Standard Room",
    status: "available",
    price_per_night: 25000,
    capacity: 2,
    amenities: ["WiFi", "AC", "TV", "Breakfast"],
    floor: 1,
    rating: 4.3,
    description: "Cozy standard room with modern amenities and garden view.",
  },
  {
    id: "2",
    room_number: "204",
    type: "Deluxe Suite",
    status: "available",
    price_per_night: 75000,
    capacity: 3,
    amenities: ["WiFi", "AC", "TV", "Breakfast", "Mini Bar", "Bathtub"],
    floor: 2,
    rating: 4.7,
    description:
      "Spacious deluxe suite with city view and premium furnishings.",
  },
  {
    id: "3",
    room_number: "305",
    type: "Executive Room",
    status: "occupied",
    price_per_night: 45000,
    capacity: 2,
    amenities: ["WiFi", "AC", "TV", "Work Desk"],
    floor: 3,
    rating: 4.5,
    description:
      "Business-friendly room with ergonomic workspace and fast WiFi.",
  },
  {
    id: "4",
    room_number: "401",
    type: "Presidential Suite",
    status: "available",
    price_per_night: 150000,
    capacity: 6,
    amenities: [
      "WiFi",
      "AC",
      "TV",
      "Breakfast",
      "Mini Bar",
      "Bathtub",
      "Living Room",
      "Kitchen",
    ],
    floor: 4,
    rating: 4.9,
    description:
      "The pinnacle of luxury — panoramic views, butler service, private lounge.",
  },
  {
    id: "5",
    room_number: "202",
    type: "Family Room",
    status: "available",
    price_per_night: 55000,
    capacity: 4,
    amenities: ["WiFi", "AC", "TV", "Breakfast", "Extra Beds"],
    floor: 2,
    rating: 4.4,
    description:
      "Perfect for families with extra space and bunk beds for kids.",
  },
  {
    id: "6",
    room_number: "307",
    type: "Standard Room",
    status: "maintenance",
    price_per_night: 25000,
    capacity: 2,
    amenities: ["WiFi", "AC", "TV"],
    floor: 3,
    rating: 4.1,
    description: "Currently under maintenance — available from Jan 8.",
  },
];

const TYPES = [
  "All",
  "Standard Room",
  "Deluxe Suite",
  "Executive Room",
  "Presidential Suite",
  "Family Room",
];

export default function GuestRoomsPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [maxPrice, setMaxPrice] = useState(200000);
  const [booking, setBooking] = useState<Room | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filtered = ROOMS.filter((r) => {
    if (
      search &&
      !r.room_number.includes(search) &&
      !r.type.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    if (type !== "All" && r.type !== type) return false;
    if (r.price_per_night > maxPrice) return false;
    return true;
  });

  const nights =
    checkIn && checkOut
      ? Math.max(
          0,
          Math.round(
            (new Date(checkOut).getTime() - new Date(checkIn).getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        )
      : 0;

  const handleBook = async () => {
    if (!checkIn || !checkOut) {
      toast.error("Select check-in and check-out dates");
      return;
    }
    if (nights < 1) {
      toast.error("Check-out must be after check-in");
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1500));
    setSubmitting(false);
    setBooking(null);
    toast.success(
      `Room ${booking?.room_number} booked for ${nights} night${nights !== 1 ? "s" : ""}!`,
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Browse Rooms</h1>
          <p className="text-text-soft text-sm mt-0.5">
            Find and book your perfect room
          </p>
        </div>

        {/* Filters */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <label htmlFor="room-search" className="sr-only">
                Search rooms
              </label>
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                id="room-search"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                placeholder="Search rooms…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="relative">
              <label htmlFor="room-type" className="sr-only">
                Filter by room type
              </label>
              <select
                id="room-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="bg-secondary/70 border border-gray-600 rounded-lg px-3 py-2 text-sm text-surface/80 focus:outline-none focus:ring-2 focus:ring-accent/80"
              >
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-text-soft text-sm shrink-0">
                Max: ₦{maxPrice.toLocaleString()}
              </span>
              <div className="flex items-center gap-2 w-full">
                <label htmlFor="max-price" className="sr-only">
                  Maximum price filter
                </label>
                <input
                  id="max-price"
                  type="range"
                  min={20000}
                  max={200000}
                  step={5000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="accent-amber-500 w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <p className="text-surface text-sm">
          {filtered.length} room{filtered.length !== 1 ? "s" : ""} found
        </p>
        <div className="grid text-background/80 grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              onBook={(r) => setBooking(r)}
              onView={(r) => setBooking(r)}
            />
          ))}
        </div>

        {/* Booking Modal */}
        <Modal
          open={!!booking}
          onClose={() => setBooking(null)}
          title={`Book Room ${booking?.room_number}`}
          size="md"
          footer={
            <>
              <button
                onClick={() => setBooking(null)}
                className="px-4 py-2 border border-surface text-text-soft rounded-lg text-sm hover:border-accent hover:text-accent transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleBook}
                disabled={submitting}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white hover:text-accent rounded-lg text-sm font-medium transition-colors disabled:opacity-60 flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white hover:text-accent border-t-transparent rounded-full animate-spin" />
                    Booking…
                  </>
                ) : (
                  "Confirm Booking"
                )}
              </button>
            </>
          }
        >
          {booking && (
            <div className="w-full bg-accent-dark/10 rounded-xl text-surface2 space-y-4">
              <div className="rounded-xl p-4">
                <h3 className="text-surface/70 font-semibold">
                  {booking.type} — #{booking.room_number}
                </h3>
                <p className="text-surface font-bold text-lg mt-1">
                  ₦{booking.price_per_night.toLocaleString()}
                  <span className="text-surface/70 font-normal text-sm">
                    /night
                  </span>
                </p>
                <p className="text-surface/80 text-sm mt-1">
                  {booking.description}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="modal-checkin"
                    className="text-sm text-surface mb-1.5 block"
                  >
                    Check-In *
                  </label>
                  <input
                    id="modal-checkin"
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full bg-text-muted/25 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="modal-checkout"
                    className="text-sm text-accent mb-1.5 block"
                  >
                    Check-Out *
                  </label>
                  <input
                    id="modal-checkout"
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    min={checkIn || new Date().toISOString().split("T")[0]}
                    className="w-full bg-text-muted/25 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
              {nights > 0 && (
                <div className="bg-amber-900/15 border border-amber-700/30 rounded-xl p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-surface/80">
                      ₦{booking.price_per_night.toLocaleString()} × {nights}{" "}
                      nights
                    </span>
                    <span className="text-white/90 font-semibold">
                      ₦{(booking.price_per_night * nights).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-1">
                    <span className="text-surface/80">Taxes & fees</span>
                    <span className="text-accent/80">
                      ₦
                      {Math.round(
                        booking.price_per_night * nights * 0.075,
                      ).toLocaleString()}
                    </span>
                  </div>
                  <div className="border-t border-amber-700/30 mt-2 pt-2 flex items-center justify-between font-semibold">
                    <span className="text-surface/80">Total</span>
                    <span className="text-amber-300 text-lg">
                      ₦
                      {Math.round(
                        booking.price_per_night * nights * 1.075,
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
