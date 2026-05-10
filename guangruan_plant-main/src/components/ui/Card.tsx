import React from 'react';
import { cn } from '../../utils/cn';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  [key: string]: any;
}

export function Card({ children, className, title, ...rest }: CardProps) {
  return (
    <div className={cn("bg-white rounded-2xl border border-border shadow-sm overflow-hidden", className)} {...rest}>
      {title && <div className="px-6 py-4 border-b border-border font-bold text-xs uppercase tracking-widest text-slate-700 bg-border-light">{title}</div>}
      <div className="p-6">{children}</div>
    </div>
  );
}
