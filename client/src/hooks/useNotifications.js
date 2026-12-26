import { useNotificationContext } from '@context/NotificationContext';

/**
 * Convenience hook for notifications.
 */
export function useNotifications() {
  return useNotificationContext();
}

export default useNotifications;
