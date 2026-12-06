import { Loader2, Menu, Settings as SettingsIcon, Video, VideoOff, ShieldCheck } from 'lucide-react';
import { CAMERA_STATUS } from '../services/cameraService';

const CAMERA_BADGE_MAP = {
  [CAMERA_STATUS.CONNECTED]: {
    label: 'Camera Connected',
    dot: 'bg-emerald-400',
    text: 'text-emerald-300',
    bg: 'bg-emerald-500/10 border-emerald-500/25',
    Icon: Video,
  },
  [CAMERA_STATUS.REQUESTING]: {
    label: 'Requesting Camera...',
    dot: 'bg-amber-400',
    text: 'text-amber-300',
    bg: 'bg-amber-500/10 border-amber-500/25',
    Icon: Video,
  },
  [CAMERA_STATUS.DENIED]: {
    label: 'Permission Denied',
    dot: 'bg-rose-400',
    text: 'text-rose-300',
    bg: 'bg-rose-500/10 border-rose-500/25',
    Icon: VideoOff,
  },
  [CAMERA_STATUS.UNAVAILABLE]: {
    label: 'No Camera Found',
    dot: 'bg-rose-400',
    text: 'text-rose-300',
    bg: 'bg-rose-500/10 border-rose-500/25',
    Icon: VideoOff,
  },
  [CAMERA_STATUS.ERROR]: {
    label: 'Camera Error',
    dot: 'bg-rose-400',
    text: 'text-rose-300',
    bg: 'bg-rose-500/10 border-rose-500/25',
    Icon: VideoOff,
  },
  [CAMERA_STATUS.DISCONNECTED]: {
    label: 'Camera Standby',
    dot: 'bg-slate-400',
    text: 'text-slate-300',
    bg: 'bg-elevated border-border',
    Icon: VideoOff,
  },
};

export default function Header({
  assistantActive,
  cameraStatus,
  backendStatus,
  onOpenMobileMenu,
  onOpenSettings,
}) {
  const camBadge = CAMERA_BADGE_MAP[cameraStatus] || CAMERA_BADGE_MAP[CAMERA_STATUS.DISCONNECTED];
  const CamIcon = camBadge.Icon;
  const isCheckingApi = backendStatus === 'checking';
  const isApiHealthy = backendStatus === 'healthy';

  return (
    <header className="h-16 bg-surface/90 backdrop-blur border-b border-border px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg border border-border bg-elevated text-slate-300 hover:text-slate-100"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-semibold text-slate-100 truncate">
            Welcome to your Touchless Kitchen
          </h1>
          <p className="text-xs text-slate-400 truncate hidden sm:block">
            Hands-free media and call control designed for cooking workflows
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <div
          className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
            isCheckingApi
              ? 'bg-elevated border-border text-slate-300'
              : isApiHealthy
                ? 'bg-elevated border-border text-slate-300'
                : 'bg-rose-500/10 border-rose-500/25 text-rose-300'
          }`}
          title="FastAPI Backend Status"
        >
          {isCheckingApi ? (
            <Loader2 className="h-3.5 w-3.5 text-accent animate-spin" />
          ) : (
            <ShieldCheck
              className={`h-3.5 w-3.5 ${isApiHealthy ? 'text-accent' : 'text-rose-400'}`}
            />
          )}
          <span>
            {isCheckingApi ? 'Checking API...' : isApiHealthy ? 'API Ready' : 'API Offline'}
          </span>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
            assistantActive
              ? 'bg-accent-soft border-accent/30 text-accent'
              : 'bg-elevated border-border text-slate-300'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              assistantActive ? 'bg-accent' : 'bg-slate-400'
            }`}
          />
          <span>{assistantActive ? 'Assistant Active' : 'Assistant Idle'}</span>
        </div>

        <div
          className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${camBadge.bg} ${camBadge.text}`}
        >
          <CamIcon className="h-3.5 w-3.5" />
          <span>{camBadge.label}</span>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="p-2 rounded-lg border border-border bg-elevated text-slate-300 hover:text-slate-100 hover:border-accent/40 transition-colors"
          title="Open Settings"
          aria-label="Open Settings"
        >
          <SettingsIcon className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
