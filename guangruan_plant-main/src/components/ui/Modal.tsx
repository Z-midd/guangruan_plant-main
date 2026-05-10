import React from 'react';
import { XCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}

export function Modal({ title, open, onClose, children, wide }: ModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>
      <div className={cn("relative bg-white rounded-2xl shadow-2xl border border-border max-h-[85vh] overflow-y-auto w-full", wide ? "max-w-3xl" : "max-w-lg")}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded text-slate-400"><XCircle size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
