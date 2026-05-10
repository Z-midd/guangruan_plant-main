import React from 'react';
import { cn } from '../../utils/cn';

type BadgeType= 'success' | 'warning' | 'error' | 'default';

const styles: Record<BadgeType, string> = {
  success: "bg-emerald-50 text-emerald-600 border-emerald-100",
  warning: "bg-amber-50 text-amber-600 border-amber-100",
  error: "bg-rose-50 text-rose-600 border-rose-100",
  default: "bg-slate-50 text-slate-500 border-slate-100",
};

interface StatusBadgeProps {
  children: React.ReactNode;
  type?: BadgeType;
}

export function StatusBadge({ children, type = 'default' }: StatusBadgeProps) {
  return <span className={cn("px-2 py-1 text-[10px] font-bold uppercase tracking-wider border rounded-full", styles[type])}>{children}</span>;
}

export { type BadgeType };
