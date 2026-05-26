"use client";
import React from "react";
import { Users, Wifi, Wind, Coffee, Star } from "lucide-react";
import { clsx } from "clsx";
import Badge from "./Badge";

interface Room {
  id: string;
  room_number: string;
  type: string;
  status: "available" | "occupied" | "maintenance" | "reserved";
  price_per_night: number;
  capacity: number;
  amenities?: string[];
  images?: string[];
  description?: string;
  floor?: number;
  rating?: number;
}

interface RoomCardProps {
  room: Room;
  onBook?: (room: Room) => void;
  onView?: (room: Room) => void;
  showActions?: boolean;
}

const statusVariant = {
  available: "success",
  occupied: "danger",
  maintenance: "warning",
  reserved: "info",
} as const;

const amenityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi size={14} />,
  ac: <Wind size={14} />,
  breakfast: <Coffee size={14} />,
};

export default function RoomCard({
  room,
  onBook,
  onView,
  showActions = true,
}: RoomCardProps) {
  const amenities = room.amenities || [];

  return (
    <div className="bg-[var(--espresso)] border border-[rgba(255,255,255,0.08)] rounded-xl overflow-hidden hover:border-camel/50 transition-all duration-200 group">
      {/* Image */}
      <div className="bg-secondary/30 h-48 bg-gradient-to-br from-[rgba(178,150,125,0.18)] to-[rgba(125,90,68,0.18)] relative">
        {room.images && room.images[0] ? (
          <img
            src={room.images[0]}
            alt={`Room ${room.room_number}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl text-gray-600">
            🏨
          </div>
        )}
        <div className="absolute top-3 right-3">
          <Badge variant={statusVariant[room.status] as any}>
            {room.status.charAt(0).toUpperCase() + room.status.slice(1)}
          </Badge>
        </div>
        <div className="absolute top-3 left-3 bg-black/60 text-white text-sm font-bold px-2 py-1 rounded-lg">
          #{room.room_number}
        </div>
      </div>

      {/* Content */}
      <div className=" p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="text-white font-semibold text-base">{room.type}</h3>
            {room.floor && (
              <p className="text-gray-500 text-xs">Floor {room.floor}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-accent/90 font-bold text-lg">
              ₦{room.price_per_night.toLocaleString()}
            </p>
            <p className="text-text-soft text-xs">per night</p>
          </div>
        </div>

        {room.description && (
          <p className="text-surface/90 text-sm mb-3 line-clamp-2">
            {room.description}
          </p>
        )}

        {/* Meta */}
        <div className="flex items-center gap-4 text-gray-400 text-sm mb-3">
          <span className="text-accent/80 flex items-center gap-1">
            <Users size={14} /> {room.capacity} guests
          </span>
          {room.rating && (
            <span className="text-secondary-light flex items-center gap-1">
              <Star size={14} className="text-camel" /> {room.rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Amenities */}
        {amenities.length > 0 && (
          <div className=" flex flex-wrap gap-1.5 mb-4">
            {amenities.slice(0, 4).map((a) => (
              <span
                key={a}
                className="text-surface/70 flex items-center gap-1 text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full"
              >
                {amenityIcons[a.toLowerCase()] || null} {a}
              </span>
            ))}
            {amenities.length > 4 && (
              <span className="text-xs text-secondary-light px-1">
                +{amenities.length - 4} more
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex gap-2">
            {onView && (
              <button
                onClick={() => onView(room)}
                className="flex-1 py-2 text-sm border border-text-soft text-background/80 rounded-lg hover:border-accent/60 hover:text-accent transition-colors"
              >
                View Details
              </button>
            )}
            {onBook && room.status === "available" && (
              <button
                onClick={() => onBook(room)}
                className="flex-1 py-2 text-sm bg-secondary/30 hover:text-accent hover:bg-accent-dark/20 text-surface rounded-lg transition-colors font-medium"
              >
                Book Now
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
