import { Bell, Footprints, Home, MapPin } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AppId } from '../../config/gameConfig';
import { useGameStore } from '../../store/gameStore';

interface DockItem {
  id: AppId;
  label: string;
  icon: LucideIcon;
}

const DOCK_ITEMS: DockItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'map', label: 'Map', icon: MapPin },
  { id: 'walk', label: 'Walk', icon: Footprints },
  { id: 'notifications', label: 'Alerts', icon: Bell },
];

export function AppDock() {
  const activeApp = useGameStore((s) => s.activeApp);
  const setActiveApp = useGameStore((s) => s.setActiveApp);
  const unreadCount = useGameStore((s) => s.notificationLog.length);

  return (
    <nav
      aria-label="App dock"
      className="grid h-18 shrink-0 grid-cols-4 gap-2 border-t border-border bg-surface px-4 py-2"
    >
      {DOCK_ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = activeApp === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setActiveApp(id)}
            className={`relative flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-[12px] transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer ${
              isActive
                ? 'bg-bg text-accent'
                : 'text-muted hover:text-text'
            }`}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
            <span className="text-[11px] font-medium leading-none">{label}</span>
            {id === 'notifications' && unreadCount > 0 && (
              <span className="absolute right-3 top-2 h-2 w-2 rounded-full bg-accent" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
