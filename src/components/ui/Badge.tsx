"use client";
import React from "react";
import { clsx } from "clsx";

type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "purple";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variants: Record<BadgeVariant, string> = {
  default: "bg-surface2 text-text border border-[rgba(12,59,46,0.15)]",
  success: "bg-green-900/50 text-green-400 border border-green-700/50",
  warning: "bg-accent/15 text-accent-dark border border-accent/30",
  danger: "bg-red-900/50 text-red-400 border border-red-700/50",
  info: "bg-secondary/20 text-secondary-light border border-secondary/30",
  purple: "bg-purple-900/50 text-purple-400 border border-purple-700/50",
};

export default function Badge({
  variant = "default",
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
