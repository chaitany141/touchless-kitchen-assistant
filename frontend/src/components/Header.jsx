import { Loader2, Menu, Settings as SettingsIcon, Video, VideoOff } from 'lucide-react';
import { CAMERA_STATUS } from '../services/cameraService';

const VIEW_META = {
  dashboard: {
    title: 'Kitchen Overview',
    subtitle: 'Hands-free media, gesture vision, and call control',
  },
  gestures: {
    title: 'Gesture Controls',
    subtitle: 'Real-time MediaPipe hand landmark detection and command reference',
  },
  videos: {
    title: 'Cooking Videos',
    subtitle: 'YouTube playback controlled by gestures or manual transport',
  },
  calls: {
    title: 'Call Assistant',
    subtitle: 'Browser-based VoIP / WebRTC call control and recent event log',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Tune gesture thresholds, cooldown timing, and camera overlay',
  },
  about: {
    title: 'About Project',
    subtitle: 'Architecture, browser-local privacy, and supported capabilities',
  },
};

const CAMERA_BADGE_MAP = {
  [CAMERA_STATUS.CONNECTED]: {
    label: 'Camera Live',
    dot: 'bg-emerald-400',
    text: 'text-zinc-200',
    border: 'border-border bg-elevated',
    Icon: Video,
  },
  [CAMERA_STATUS.REQUESTING]: {
    label: 'Requesting Camera',
    dot: 'bg-amber-400',
    text: 'text-amber-200',
    border: 'border-amber-500/30 bg-amber-500/10',
    Icon: Video,
  },
  [CAMERA_STATUS.DENIED]: {
    label: 'Camera Denied',
    dot: 'bg-rose-400',
    text: 'text-rose-200',
    border: 'border-rose-500/30 bg-rose-500/10',
    Icon: VideoOff,
  },
  [CAMERA_STATUS.UNAVAILABLE]: {
    label: 'No Camera',
    dot: 'bg-rose-400',
    text: 'text-rose-200',
    border: 'border-rose-500/30 bg-rose-500/10',
    Icon: VideoOff,
  },
  [CAMERA_STATUS.ERROR]: {
    label: 'Camera Error',
    dot: 'bg-rose-400',
    text: 'text-rose-200',
    border: 'border-rose-500/30 bg-rose-500/10',
    Icon: VideoOff,
  },
  [CAMERA_STATUS.DISCONNECTED]: {
    label: 'Camera Standby',
    dot: 'bg-zinc-500',
    text: 'text-zinc-400',
    border: 'border-border bg-elevated/60',
    Icon: VideoOff,
  },
};

export default function Header({
  activeView = 'dashboard',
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
  const meta = VIEW_META[activeView] || VIEW_META.dashboard;

  return (
    <header className="h-14 bg-surface/85 backdrop-blur-md border-b border-border px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden btn-secondary p-1.5"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0 flex items-baseline gap-2.5">
          <h1 className="text-[14px] sm:text-[15px] font-semibold tracking-tight text-zinc-100 truncate">
            {meta.title}
          </h1>
          <span className="hidden md:inline text-[12px] text-zinc-500 truncate">
            {meta.subtitle}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div
          className={`hidden md:inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
            isCheckingApi || isApiHealthy
              ? 'bg-elevated/60 border-border text-zinc-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          }`}
          title="FastAPI Backend Status"
        >
          {isCheckingApi ? (
            <Loader2 className="h-3 w-3 text-accent-text animate-spin" />
          ) : (
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isApiHealthy ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
            />
          )}
          <span>
            {isCheckingApi ? 'Connecting' : isApiHealthy ? 'API Ready' : 'API Offline'}
          </span>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
            assistantActive
              ? 'bg-accent-soft border-accent/30 text-accent-text'
              : 'bg-elevated/60 border-border text-zinc-400'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              assistantActive ? 'bg-accent' : 'bg-zinc-500'
            }`}
          />
          <span>{assistantActive ? 'Assistant Active' : 'Assistant Idle'}</span>
        </div>

        <div
          className={`hidden sm:inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium ${camBadge.border} ${camBadge.text}`}
        >
          <CamIcon className="h-3 w-3 opacity-80" />
          <span>{camBadge.label}</span>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="btn-secondary p-1.5"
          title="Open Settings"
          aria-label="Open Settings"
        >
          <SettingsIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
