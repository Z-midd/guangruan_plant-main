import { useState, useCallback } from 'react';

export function usePagination(initialPageSize = 10) {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(initialPageSize);
  const [total, setTotal] = useState(0);

  const resetPage = useCallback(() => setPage(1), []);

  return { page, pageSize, total, setPage, setTotal, resetPage };
}
