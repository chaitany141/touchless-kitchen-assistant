import {
  ChefHat,
  Hand,
  Info,
  LayoutDashboard,
  PhoneCall,
  Settings as SettingsIcon,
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
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-surface border-r border-border flex flex-col transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-accent-soft border border-accent/30 flex items-center justify-center text-accent">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-semibold tracking-tight text-slate-100">
                Touchless Kitchen
              </span>
              <span className="block text-[11px] text-slate-400">
                Gesture Assistant
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-elevated"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent-soft text-accent border border-accent/25'
                    : 'text-slate-300 hover:text-slate-100 hover:bg-elevated/70 border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-accent' : 'text-slate-400'}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="rounded-xl bg-elevated/70 border border-border px-3.5 py-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">Local CV Mode</span>
              <span
                className={`h-2 w-2 rounded-full ${
                  assistantActive ? 'bg-accent' : 'bg-slate-500'
                }`}
              />
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Webcam frames stay in your browser and are never uploaded.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
