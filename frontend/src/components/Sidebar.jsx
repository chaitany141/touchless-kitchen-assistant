import {
  ChefHat,
  Hand,
  Info,
  LayoutDashboard,
  PhoneCall,
  Settings as SettingsIcon,
  Shield,
  X,
  Youtube,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'gestures', label: 'Gesture Controls', icon: Hand },
  { id: 'videos', label: 'Cooking Videos', icon: Youtube },
  { id: 'calls', label: 'Call Assistant', icon: PhoneCall },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
  { id: 'about', label: 'About Project', icon: Info },
];

export default function Sidebar({
  activeView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
  assistantActive,
}) {
  const handleSelect = (id) => {
    onSelectView(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-surface border-r border-border flex flex-col transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 px-4 flex items-center justify-between border-b border-border shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-7 w-7 rounded-lg bg-elevated border border-border-strong flex items-center justify-center text-accent-text shrink-0">
              <ChefHat className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[13px] font-semibold tracking-tight text-zinc-100 truncate">
                Touchless Kitchen
              </span>
              <span className="block text-[11px] text-zinc-500 leading-none mt-0.5 truncate">
                Gesture Assistant
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden btn-ghost p-1.5"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 px-2.5 py-4 space-y-0.5 overflow-y-auto" aria-label="Primary">
          <div className="px-2.5 pb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Workspace
          </div>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                  isActive
                    ? 'bg-elevated text-zinc-50'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-elevated/50'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-accent"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive ? 'text-accent-text' : 'text-zinc-500 group-hover:text-zinc-300'
                  }`}
                />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <div className="rounded-lg bg-canvas/70 border border-border px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-300">
                <Shield className="h-3 w-3 text-zinc-400" />
                Local CV Mode
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    assistantActive ? 'bg-accent' : 'bg-zinc-600'
                  }`}
                />
                {assistantActive ? 'Live' : 'Idle'}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500">
              Webcam frames stay in your browser and are never uploaded.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
