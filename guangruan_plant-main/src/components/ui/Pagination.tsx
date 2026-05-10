import { cn } from '../../utils/cn';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onChange: (p: number) => void;
}

export function Pagination({ page, pageSize, total, onChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-4 text-sm text-slate-500">
      <span>共 {total} 条记录，第 {page}/{totalPages} 页</span>
      <div className="flex gap-1">
        <button disabled={page <= 1} onClick={() => onChange(page - 1)} className="px-3 py-1 bg-white border border-slate-200 rounded disabled:opacity-40">上一页</button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const p = i + 1;
          return <button key={p} onClick={() => onChange(p)} className={cn("px-3 py-1 rounded font-medium", p === page ? "bg-emerald-500 text-white" : "bg-white border border-slate-200 hover:bg-slate-50")}>{p}</button>;
        })}
        <button disabled={page >= totalPages} onClick={() => onChange(page + 1)} className="px-3 py-1 bg-white border border-slate-200 rounded disabled:opacity-40">下一页</button>
      </div>
    </div>
  );
}
