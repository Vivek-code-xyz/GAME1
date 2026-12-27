import { BellOff } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export function NotificationsView() {
  const notificationLog = useGameStore((s) => s.notificationLog);

  return (
    <section className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-text">Notifications</h2>
        <p className="text-xs text-muted">
          {notificationLog.length} logged alert
          {notificationLog.length === 1 ? '' : 's'}
        </p>
      </div>

      {notificationLog.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-[12px] border border-border bg-surface p-6 text-center text-muted">
          <BellOff className="h-6 w-6" strokeWidth={2} />
          <span className="text-sm">No notifications</span>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {notificationLog.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-1 rounded-[12px] border border-border bg-surface p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-text">
                  {item.sender}
                </span>
                <span className="font-mono text-xs text-muted">
                  {item.time}
                </span>
              </div>
              <p className="text-sm text-muted">{item.message}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
