import { useState, useEffect, useCallback } from 'react';
import { getAllShops, getShopById, getShopPricing, getShopReviews } from '@services/firestore.service';

/**
 * Fetches and filters the shop list directly from Firestore.
 *
 * @param {object} filters - { city?, isOpen?, search? }
 */
export function useShops(filters = {}) {
  const [shops, setShops]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const fetchShops = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllShops({
        city:   filters.city,
        isOpen: filters.isOpen,
      });

      // Client-side search filter
      const filtered = filters.search
        ? data.filter(
            (s) =>
              s.name.toLowerCase().includes(filters.search.toLowerCase()) ||
              s.city.toLowerCase().includes(filters.search.toLowerCase()) ||
              s.address.toLowerCase().includes(filters.search.toLowerCase())
          )
        : data;

      setShops(filtered);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters.city, filters.isOpen, filters.search]);

  useEffect(() => {
    fetchShops();
  }, [fetchShops]);

  return { shops, loading, error, refetch: fetchShops };
}

/**
 * Fetches a single shop with its pricing and reviews.
 */
export function useShopDetail(shopId) {
  const [shop, setShop]       = useState(null);
  const [pricing, setPricing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!shopId) return;

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [shopData, pricingData, reviewsData] = await Promise.all([
          getShopById(shopId),
          getShopPricing(shopId),
          getShopReviews(shopId, 10),
        ]);
        if (!cancelled) {
          setShop(shopData);
          setPricing(pricingData);
          setReviews(reviewsData);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [shopId]);

  return { shop, pricing, reviews, loading, error };
}

export default useShops;
