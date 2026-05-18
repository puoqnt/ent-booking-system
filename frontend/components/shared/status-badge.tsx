"use client";

import {
  BOOKING_STATUS_CONFIG,
  DEFAULT_STATUS_CONFIG,
} from "@/constants/status.constant";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const config = BOOKING_STATUS_CONFIG[status] ?? DEFAULT_STATUS_CONFIG;

  return (
    <span
      className={`px-2.5 py-1 text-[12px] font-bold rounded-lg border transition-all ${config.badgeCls} ${className}`}
    >
      {config.label}
    </span>
  );
}
