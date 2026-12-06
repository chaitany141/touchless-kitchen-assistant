import {
  ArrowLeft,
  ArrowRight,
  Captions,
  Hand,
  OctagonAlert,
  PhoneIncoming,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';

export const GESTURE_MAPPINGS = [
  {
    id: 'open_palm',
    gesture: 'Open Palm',
    action: 'Play / Pause YouTube video',
    icon: Hand,
  },
  {
    id: 'swipe_right',
    gesture: 'Swipe Right',
    action: 'Forward video by 10 seconds',
    icon: ArrowRight,
  },
  {
    id: 'swipe_left',
    gesture: 'Swipe Left',
    action: 'Rewind video by 10 seconds',
    icon: ArrowLeft,
  },
  {
    id: 'thumb_up',
    gesture: 'Thumb Up',
    action: 'Increase video volume',
    icon: ThumbsUp,
  },
  {
    id: 'thumb_down',
    gesture: 'Thumb Down',
    action: 'Decrease video volume',
    icon: ThumbsDown,
  },
  {
    id: 'call_shaka',
    gesture: 'Call Gesture (Shaka)',
    action: 'Answer incoming browser call',
    icon: PhoneIncoming,
  },
  {
    id: 'stop_gesture',
    gesture: 'Stop Gesture',
    action: 'Reject / End call (Closed Fist)',
    icon: OctagonAlert,
  },
  {
    id: 'two_finger',
    gesture: 'Two-Finger Gesture',
    action: 'Enable / Disable subtitles',
    icon: Captions,
  },
  {
    id: 'wave_hand',
    gesture: 'Wave Hand',
    action: 'Activate / Deactivate assistant',
    icon: Sparkles,
  },
];

export default function GestureGuide({ compact = false, activeGesture = null }) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-slate-100">Gesture Reference</h2>
        <p className="text-xs text-slate-400">
          Supported kitchen gestures and their mapped commands
        </p>
      </div>

      <div
        className={`grid gap-2.5 ${
          compact ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {GESTURE_MAPPINGS.map(({ id, gesture, action, icon: Icon }) => {
          const isMatched =
            activeGesture &&
            gesture.toLowerCase().includes(activeGesture.toLowerCase());
          return (
            <div
              key={id}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                isMatched
                  ? 'border-accent/50 bg-accent-soft'
                  : 'border-border bg-elevated/50'
              }`}
            >
            <div className="h-8 w-8 rounded-lg bg-accent-soft border border-accent/20 flex items-center justify-center text-accent shrink-0">
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-100 truncate">{gesture}</p>
              <p className="text-[11px] text-slate-400 truncate">{action}</p>
            </div>
          </div>
          );
        })}
      </div>
    </section>
  );
}
