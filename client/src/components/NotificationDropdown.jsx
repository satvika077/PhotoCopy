import { useRef, useState } from 'react';
import { Bell, BellRing, CheckCheck, Package, CreditCard, Printer } from 'lucide-react';
import { useNotifications } from '@hooks/useNotifications';
import { useClickOutside } from '@hooks/useClickOutside';
import { formatRelativeTime } from '@utils/formatters';

const TYPE_ICONS = {
  new_order:           <Package size={15} className="text-primary-500" />,
  payment_confirmed:   <CreditCard size={15} className="text-success-500" />,
  order_status_update: <Printer size={15} className="text-accent-500" />,
};

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  useClickOutside(ref, () => setOpen(false));

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
      >
        {unreadCount > 0 ? <BellRing size={20} /> : <Bell size={20} />}
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-danger-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-strong border border-slate-100 z-50 overflow-hidden animate-fade-up">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <span className="font-semibold text-slate-800 text-sm">Notifications</span>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800 font-medium"
              >
                <CheckCheck size={13} />
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <ul className="max-h-80 overflow-y-auto divide-y divide-slate-50">
            {notifications.length === 0 && (
              <li className="py-8 text-center text-sm text-slate-400">No notifications yet</li>
            )}
            {notifications.map((n) => (
              <li
                key={n.id}
                onClick={() => markRead(n.id)}
                className={[
                  'flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-slate-50 transition-colors',
                  !n.read ? 'bg-primary-50/40' : '',
                ].join(' ')}
              >
                <div className="mt-0.5 p-1.5 rounded-lg bg-slate-100">
                  {TYPE_ICONS[n.type] ?? <Bell size={15} className="text-slate-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-snug ${n.read ? 'text-slate-600' : 'text-slate-800 font-medium'}`}>
                    {n.message}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{formatRelativeTime(n.createdAt)}</p>
                </div>
                {!n.read && <span className="w-2 h-2 rounded-full bg-primary-500 mt-1.5 shrink-0" />}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default NotificationDropdown;
