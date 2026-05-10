import React from 'react';
import { Button } from './Button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  variant?: 'danger' | 'primary';
  children?: React.ReactNode;
}

export function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmText, variant, children }: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel}></div>
      <div className="relative bg-white rounded-2xl shadow-2xl border border-border w-full max-w-md p-6">
        <h3 className="font-bold text-slate-800 mb-2">{title}</h3>
        <p className="text-sm text-slate-500 mb-6">{message}</p>
        {children}
        <div className="flex justify-end gap-3 mt-4">
          <Button variant="secondary" onClick={onCancel}>取消</Button>
          <Button variant={variant || 'danger'} onClick={onConfirm}>{confirmText || '确认'}</Button>
        </div>
      </div>
    </div>
  );
}
