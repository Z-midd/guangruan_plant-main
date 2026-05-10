import React from 'react';
import { cn } from '../../utils/cn';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  onClick?: () => void;
  className?: string;
  icon?: any;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export function Button({ children, variant = 'primary', onClick, className, icon: Icon, disabled, type }: ButtonProps) {
  const variants = {
    primary: "bg-primary text-white hover:bg-primary-hover shadow-sm",
    secondary: "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200",
    danger: "bg-rose-500 text-white hover:bg-rose-600 shadow-sm",
    ghost: "bg-transparent text-slate-500 hover:bg-slate-50",
  };
  return (
    <button onClick={onClick} disabled={disabled} type={type || 'button'}
      className={cn("flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed", variants[variant], className)}>
      {Icon && <Icon size={14} />}{children}
    </button>
  );
}
