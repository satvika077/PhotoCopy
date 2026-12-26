import { useState, useEffect, useCallback } from 'react';
import { apiGet } from '@services/api.service';

/**
 * Fetches shop analytics from the backend API.
 * Used on the Shop Owner Dashboard.
 */
export function useAnalytics(shopId) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const fetch = useCallback(async () => {
    if (!shopId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiGet(`/analytics/shop/${shopId}`);
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [shopId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

export default useAnalytics;
