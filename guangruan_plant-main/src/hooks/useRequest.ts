import { useState, useCallback } from 'react';

export function useRequest<T>() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const run = useCallback(async (fn: () => Promise<T>): Promise<T | undefined> => {
    setLoading(true);
    setError('');
    try {
      const res = await fn();
      return res;
    } catch (e: any) {
      const msg = e.response?.data?.message || '请求失败';
      setError(msg);
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, setError, run };
}
