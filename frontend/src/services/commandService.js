import { CANONICAL_GESTURES } from './gestureService';

export const COMMAND_ACTIONS = {
  TOGGLE_PLAY: 'TOGGLE_PLAY',
  SEEK_FORWARD: 'SEEK_FORWARD',
  SEEK_BACKWARD: 'SEEK_BACKWARD',
  VOLUME_UP: 'VOLUME_UP',
  VOLUME_DOWN: 'VOLUME_DOWN',
  ANSWER_CALL: 'ANSWER_CALL',
  REJECT_OR_END_CALL: 'REJECT_OR_END_CALL',
  TOGGLE_SUBTITLES: 'TOGGLE_SUBTITLES',
  TOGGLE_ASSISTANT_LISTEN: 'TOGGLE_ASSISTANT_LISTEN',
};

export const GESTURE_COMMAND_MAP = {
  [CANONICAL_GESTURES.OPEN_PALM]: {
    action: COMMAND_ACTIONS.TOGGLE_PLAY,
    target: 'media',
    label: 'Play / Pause Video',
  },
  [CANONICAL_GESTURES.SWIPE_RIGHT]: {
    action: COMMAND_ACTIONS.SEEK_FORWARD,
    target: 'media',
    label: 'Seek Forward',
  },
  [CANONICAL_GESTURES.SWIPE_LEFT]: {
    action: COMMAND_ACTIONS.SEEK_BACKWARD,
    target: 'media',
    label: 'Seek Backward',
  },
  [CANONICAL_GESTURES.THUMB_UP]: {
    action: COMMAND_ACTIONS.VOLUME_UP,
    target: 'media',
    label: 'Volume Up',
  },
  [CANONICAL_GESTURES.THUMB_DOWN]: {
    action: COMMAND_ACTIONS.VOLUME_DOWN,
    target: 'media',
    label: 'Volume Down',
  },
  [CANONICAL_GESTURES.CALL_SHAKA]: {
    action: COMMAND_ACTIONS.ANSWER_CALL,
    target: 'call',
    label: 'Answer Call',
  },
  [CANONICAL_GESTURES.STOP_GESTURE]: {
    action: COMMAND_ACTIONS.REJECT_OR_END_CALL,
    target: 'call',
    label: 'Reject / End Call',
  },
  [CANONICAL_GESTURES.TWO_FINGER]: {
    action: COMMAND_ACTIONS.TOGGLE_SUBTITLES,
    target: 'media',
    label: 'Toggle Subtitles',
  },
  [CANONICAL_GESTURES.WAVE_HAND]: {
    action: COMMAND_ACTIONS.TOGGLE_ASSISTANT_LISTEN,
    target: 'assistant',
    label: 'Toggle Assistant Listening',
  },
};

export function resolveCommand(gesture, { assistantListening = true } = {}) {
  if (!gesture) return null;
  const command = GESTURE_COMMAND_MAP[gesture] || null;
  if (!command) return null;

  if (!assistantListening && command.action !== COMMAND_ACTIONS.TOGGLE_ASSISTANT_LISTEN) {
    return null;
  }

  return command;
}

export function dispatchCommand(command, handlers, settings = {}) {
  if (!command || !handlers) return { executed: false, detail: 'No command handler.' };

  const seekSeconds = settings.seek_seconds ?? 10;
  const volumeStep = settings.volume_step ?? 10;

  switch (command.action) {
    case COMMAND_ACTIONS.TOGGLE_PLAY:
      handlers.onTogglePlay?.();
      return { executed: true, detail: 'Toggled YouTube playback' };
    case COMMAND_ACTIONS.SEEK_FORWARD:
      handlers.onSeekForward?.(seekSeconds);
      return { executed: true, detail: `Forwarded video by ${seekSeconds}s` };
    case COMMAND_ACTIONS.SEEK_BACKWARD:
      handlers.onSeekBackward?.(seekSeconds);
      return { executed: true, detail: `Rewound video by ${seekSeconds}s` };
    case COMMAND_ACTIONS.VOLUME_UP:
      handlers.onVolumeUp?.(volumeStep);
      return { executed: true, detail: `Increased volume by ${volumeStep}%` };
    case COMMAND_ACTIONS.VOLUME_DOWN:
      handlers.onVolumeDown?.(volumeStep);
      return { executed: true, detail: `Decreased volume by ${volumeStep}%` };
    case COMMAND_ACTIONS.ANSWER_CALL:
      handlers.onAnswerCall?.();
      return { executed: true, detail: 'Dispatched Answer Call' };
    case COMMAND_ACTIONS.REJECT_OR_END_CALL:
      handlers.onRejectOrEndCall?.();
      return { executed: true, detail: 'Dispatched Reject / End Call' };
    case COMMAND_ACTIONS.TOGGLE_SUBTITLES:
      handlers.onToggleSubtitles?.();
      return { executed: true, detail: 'Toggled subtitles' };
    case COMMAND_ACTIONS.TOGGLE_ASSISTANT_LISTEN:
      handlers.onToggleAssistantListen?.();
      return { executed: true, detail: 'Toggled assistant listening mode' };
    default:
      return { executed: false, detail: 'Unsupported command.' };
  }
}
