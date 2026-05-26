"use client";
import React from "react";
import { clsx } from "clsx";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon?: React.ReactNode;
  color?: "amber" | "green" | "blue" | "purple" | "red";
  prefix?: string;
  suffix?: string;
}

const colorMap = {
  amber: {
    bg: "bg-accent/20",
    icon: "text-accent",
    border: "border-accent/30",
  },
  green: {
    bg: "bg-secondary-light/20",
    icon: "text-secondary-light",
    border: "border-secondary-light/30",
  },
  blue: {
    bg: "bg-blue-500/20",
    icon: "text-blue-400",
    border: "border-blue-500/30",
  },
  purple: {
    bg: "bg-purple-500/20",
    icon: "text-purple-400",
    border: "border-purple-500/30",
  },
  red: {
    bg: "bg-red-500/20",
    icon: "text-red-400",
    border: "border-red-500/30",
  },
};

export default function StatCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  color = "amber",
  prefix,
  suffix,
}: StatCardProps) {
  const colors = colorMap[color];
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <div
      className={clsx(
        "bg-primary border rounded-[1.5rem] p-5 flex flex-col gap-3 shadow-card",
        colors.border,
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-text-soft text-sm font-medium">{title}</p>
          <p className="text-surface text-2xl font-bold mt-1">
            {prefix}
            {typeof value === "number" ? value.toLocaleString() : value}
            {suffix}
          </p>
        </div>
        {icon && (
          <div className={clsx("p-3 rounded-[1.5rem]", colors.bg)}>
            <span className={colors.icon}>{icon}</span>
          </div>
        )}
      </div>
      {change !== undefined && (
        <div className="flex items-center gap-1.5">
          {isPositive && <TrendingUp size={14} className="text-green-400" />}
          {isNegative && <TrendingDown size={14} className="text-red-400" />}
          {!isPositive && !isNegative && (
            <Minus size={14} className="text-gray-400" />
          )}
          <span
            className={clsx(
              "text-xs font-medium",
              isPositive
                ? "text-green-400"
                : isNegative
                  ? "text-red-400"
                  : "text-gray-400",
            )}
          >
            {isPositive ? "+" : ""}
            {change.toFixed(1)}%
          </span>
          {changeLabel && (
            <span className="text-xs text-gray-500">{changeLabel}</span>
          )}
        </div>
      )}
    </div>
  );
}
