import { Loader2 } from 'lucide-react';

export function Spinner() {
  return <div className="flex items-center justify-center py-12"><Loader2 size={32} className="animate-spin text-primary" /></div>;
}

export function Empty({ text }: { text: string }) {
  return <div className="text-center py-12 text-slate-400 text-sm">{text}</div>;
}
