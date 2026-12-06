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
    <section className="panel overflow-hidden">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Gesture Reference</h2>
          <p className="panel-subtitle">
            Supported kitchen gestures and their mapped commands
          </p>
        </div>
        <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
          {GESTURE_MAPPINGS.length} gestures
        </span>
      </div>

      {compact ? (
        <ul className="divide-y divide-border">
          {GESTURE_MAPPINGS.map(({ id, gesture, action, icon: Icon }) => {
            const isMatched =
              activeGesture &&
              gesture.toLowerCase().includes(activeGesture.toLowerCase());
            return (
              <li
                key={id}
                className={`relative flex items-center justify-between gap-3 px-5 py-2.5 transition-colors ${
                  isMatched ? 'bg-accent-soft' : 'hover:bg-elevated/40'
                }`}
              >
                {isMatched && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-accent"
                    aria-hidden="true"
                  />
                )}
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isMatched ? 'text-accent-text' : 'text-zinc-400'
                    }`}
                  />
                  <span
                    className={`text-[12px] font-medium truncate ${
                      isMatched ? 'text-zinc-50' : 'text-zinc-200'
                    }`}
                  >
                    {gesture}
                  </span>
                </div>
                <span className="text-[11px] text-zinc-400 text-right truncate">
                  {action}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {GESTURE_MAPPINGS.map(({ id, gesture, action, icon: Icon }) => {
            const isMatched =
              activeGesture &&
              gesture.toLowerCase().includes(activeGesture.toLowerCase());
            return (
              <div
                key={id}
                className={`relative flex items-start gap-3 p-4 transition-colors ${
                  isMatched ? 'bg-elevated' : 'bg-surface hover:bg-elevated/50'
                }`}
              >
                {isMatched && (
                  <span
                    className="absolute inset-x-0 top-0 h-[2px] bg-accent"
                    aria-hidden="true"
                  />
                )}
                <div
                  className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${
                    isMatched
                      ? 'bg-accent-soft border-accent/35 text-accent-text'
                      : 'bg-elevated border-border text-zinc-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-zinc-100 truncate">{gesture}</p>
                  <p className="text-[12px] text-zinc-400 mt-0.5 leading-snug">{action}</p>
                </div>
              </div>
            );
          })}
          {GESTURE_MAPPINGS.length % 2 === 1 && (
            <div className="hidden sm:block lg:hidden bg-surface" aria-hidden="true" />
          )}
        </div>
      )}
    </section>
  );
}
