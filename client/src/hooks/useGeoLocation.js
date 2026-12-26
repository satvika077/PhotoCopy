import { useState, useEffect, useCallback } from 'react';

/**
 * Returns the browser geolocation with loading/error states.
 * Also provides a `calculateDistance` utility for shop sorting.
 *
 * @param {object} options
 * @param {boolean} options.auto  — auto-request on mount (default: false)
 */
export function useGeoLocation({ auto = false } = {}) {
  const [coords, setCoords]   = useState(null);   // { lat, lng }
  const [error, setError]     = useState(null);
  const [loading, setLoading] = useState(false);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLoading(false);
      },
      (err) => {
        const messages = {
          1: 'Location access was denied. Please enable it in your browser settings.',
          2: 'Location unavailable. Please try again.',
          3: 'Location request timed out.',
        };
        setError(messages[err.code] || 'Could not get your location.');
        setLoading(false);
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  }, []);

  useEffect(() => {
    if (auto) requestLocation();
  }, [auto, requestLocation]);

  /**
   * Haversine distance between two lat/lng pairs.
   * @returns {number} distance in kilometres
   */
  function calculateDistance(lat1, lng1, lat2, lng2) {
    if (lat2 == null || lng2 == null) return Infinity;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  /**
   * Sorts a shops array by distance from the current coords.
   * Shops without lat/lng are pushed to the end.
   */
  function sortByDistance(shops) {
    if (!coords) return shops;
    return [...shops].sort((a, b) => {
      const dA = calculateDistance(coords.lat, coords.lng, a.lat, a.lng);
      const dB = calculateDistance(coords.lat, coords.lng, b.lat, b.lng);
      return dA - dB;
    });
  }

  /**
   * Returns distance string for a shop.
   */
  function getDistanceLabel(shopLat, shopLng) {
    if (!coords || shopLat == null || shopLng == null) return null;
    const d = calculateDistance(coords.lat, coords.lng, shopLat, shopLng);
    return d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`;
  }

  return {
    coords,
    error,
    loading,
    supported: !!navigator.geolocation,
    requestLocation,
    calculateDistance,
    sortByDistance,
    getDistanceLabel,
  };
}

export default useGeoLocation;
