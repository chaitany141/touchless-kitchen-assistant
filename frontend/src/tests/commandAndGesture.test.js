import { describe, expect, it, vi } from 'vitest';
import { extractYouTubeVideoId, mapYouTubePlayerError } from '../services/youtubeService';
import {
  CANONICAL_GESTURES,
  classifyCustomStaticGesture,
  GestureValidator,
  MotionTracker,
} from '../services/gestureService';
import {
  COMMAND_ACTIONS,
  dispatchCommand,
  GESTURE_COMMAND_MAP,
  resolveCommand,
} from '../services/commandService';
import { formatCallDuration, SAMPLE_CALLERS } from '../services/callService';
import { resolveApiBaseUrl, toWebSocketUrl } from '../config/apiConfig';

function createBaseLandmarks(centerX = 0.5, centerY = 0.7) {
  const pts = Array.from({ length: 21 }, () => ({ x: centerX, y: centerY }));
  pts[0] = { x: centerX, y: centerY + 0.1 };
  pts[5] = { x: centerX - 0.05, y: centerY - 0.1 };
  pts[9] = { x: centerX, y: centerY - 0.1 };
  pts[17] = { x: centerX + 0.1, y: centerY - 0.1 };
  [
    [6, 8],
    [10, 12],
    [14, 16],
    [18, 20],
  ].forEach(([pip, tip], i) => {
    const x = centerX - 0.05 + i * 0.05;
    pts[pip] = { x, y: centerY - 0.25 };
    pts[tip] = { x, y: centerY - 0.12 };
  });
  pts[3] = { x: centerX - 0.08, y: centerY - 0.02 };
  pts[4] = { x: centerX - 0.06, y: centerY - 0.05 };
  return pts;
}

describe('YouTube URL extraction and error mapping', () => {
  it('extracts IDs from watch, short, shorts, live, and embed URLs', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=bJUiWdM__Qw')).toBe('bJUiWdM__Qw');
    expect(extractYouTubeVideoId('https://youtu.be/bJUiWdM__Qw?t=30')).toBe('bJUiWdM__Qw');
    expect(extractYouTubeVideoId('https://youtube.com/shorts/G-Fg7l7G1zw')).toBe('G-Fg7l7G1zw');
    expect(extractYouTubeVideoId('https://www.youtube.com/embed/G-Fg7l7G1zw')).toBe('G-Fg7l7G1zw');
    expect(extractYouTubeVideoId('bJUiWdM__Qw')).toBe('bJUiWdM__Qw');
  });

  it('rejects invalid URLs and maps player errors', () => {
    expect(extractYouTubeVideoId('')).toBeNull();
    expect(extractYouTubeVideoId('https://example.com/video')).toBeNull();
    expect(extractYouTubeVideoId('not-a-url')).toBeNull();
    expect(mapYouTubePlayerError(100)).toContain('private');
    expect(mapYouTubePlayerError(150)).toContain('Embedding');
  });
});

describe('Command resolution and dispatch', () => {
  it('contains all 9 required gesture mappings', () => {
    expect(Object.keys(GESTURE_COMMAND_MAP)).toHaveLength(9);
  });

  it('blocks non-wave commands when assistant is paused by wave', () => {
    expect(resolveCommand(CANONICAL_GESTURES.OPEN_PALM, { assistantListening: false })).toBeNull();
    const waveCmd = resolveCommand(CANONICAL_GESTURES.WAVE_HAND, { assistantListening: false });
    expect(waveCmd?.action).toBe(COMMAND_ACTIONS.TOGGLE_ASSISTANT_LISTEN);
  });

  it('dispatches media and call commands with configured settings', () => {
    const handlers = {
      onTogglePlay: vi.fn(),
      onSeekForward: vi.fn(),
      onSeekBackward: vi.fn(),
      onVolumeUp: vi.fn(),
      onVolumeDown: vi.fn(),
      onToggleSubtitles: vi.fn(),
      onAnswerCall: vi.fn(),
      onRejectOrEndCall: vi.fn(),
    };

    dispatchCommand(resolveCommand(CANONICAL_GESTURES.OPEN_PALM), handlers);
    expect(handlers.onTogglePlay).toHaveBeenCalledTimes(1);

    dispatchCommand(resolveCommand(CANONICAL_GESTURES.SWIPE_RIGHT), handlers, { seek_seconds: 15 });
    expect(handlers.onSeekForward).toHaveBeenCalledWith(15);

    dispatchCommand(resolveCommand(CANONICAL_GESTURES.SWIPE_LEFT), handlers, { seek_seconds: 15 });
    expect(handlers.onSeekBackward).toHaveBeenCalledWith(15);

    dispatchCommand(resolveCommand(CANONICAL_GESTURES.THUMB_UP), handlers, { volume_step: 20 });
    expect(handlers.onVolumeUp).toHaveBeenCalledWith(20);

    dispatchCommand(resolveCommand(CANONICAL_GESTURES.THUMB_DOWN), handlers, { volume_step: 20 });
    expect(handlers.onVolumeDown).toHaveBeenCalledWith(20);

    dispatchCommand(resolveCommand(CANONICAL_GESTURES.TWO_FINGER), handlers);
    expect(handlers.onToggleSubtitles).toHaveBeenCalledTimes(1);

    dispatchCommand(resolveCommand(CANONICAL_GESTURES.CALL_SHAKA), handlers);
    expect(handlers.onAnswerCall).toHaveBeenCalledTimes(1);

    dispatchCommand(resolveCommand(CANONICAL_GESTURES.STOP_GESTURE), handlers);
    expect(handlers.onRejectOrEndCall).toHaveBeenCalledTimes(1);
  });
});

describe('GestureValidator, custom landmarks, and motion gestures', () => {
  it('recognizes Shaka (Call Gesture) from custom hand landmarks', () => {
    const lm = createBaseLandmarks();
    lm[4] = { x: 0.25, y: 0.55 };
    lm[20] = { x: 0.72, y: 0.3 };
    const res = classifyCustomStaticGesture(lm);
    expect(res?.gesture).toBe(CANONICAL_GESTURES.CALL_SHAKA);
  });

  it('detects Swipe Right and Swipe Left across consecutive frames', () => {
    const tracker = new MotionTracker();
    const xs = [0.25, 0.32, 0.4, 0.5, 0.6];
    let detected = null;
    xs.forEach((x, idx) => {
      const lm = createBaseLandmarks(x, 0.5);
      const res = tracker.detectWithThreshold(lm, 1000 + idx * 50, false, 0.14);
      if (res) detected = res;
    });
    expect(detected?.gesture).toBe(CANONICAL_GESTURES.SWIPE_RIGHT);

    const trackerLeft = new MotionTracker();
    const xsLeft = [0.75, 0.68, 0.6, 0.5, 0.4];
    let detectedLeft = null;
    xsLeft.forEach((x, idx) => {
      const lm = createBaseLandmarks(x, 0.5);
      const res = trackerLeft.detectWithThreshold(lm, 2000 + idx * 50, false, 0.14);
      if (res) detectedLeft = res;
    });
    expect(detectedLeft?.gesture).toBe(CANONICAL_GESTURES.SWIPE_LEFT);
  });

  it('detects Wave Hand on horizontal oscillation reversals', () => {
    const tracker = new MotionTracker();
    const xs = [0.3, 0.45, 0.6, 0.45, 0.3, 0.48, 0.62];
    let detected = null;
    xs.forEach((x, idx) => {
      const lm = createBaseLandmarks(x, 0.5);
      const res = tracker.detectWithThreshold(lm, 3000 + idx * 80, false, 0.25);
      if (res) detected = res;
    });
    expect(detected?.gesture).toBe(CANONICAL_GESTURES.WAVE_HAND);
  });

  it('requires stability frames and prevents repeated firing while holding a static gesture', () => {
    const validator = new GestureValidator();
    const lm = createBaseLandmarks();
    const settings = { confidence_threshold: 0.7, stability_frames: 3, cooldown_ms: 1000 };

    const f1 = validator.evaluate({ landmarks: lm, mpGesture: 'Open_Palm', mpScore: 0.9, settings, nowMs: 2000 });
    const f2 = validator.evaluate({ landmarks: lm, mpGesture: 'Open_Palm', mpScore: 0.9, settings, nowMs: 2033 });
    const f3 = validator.evaluate({ landmarks: lm, mpGesture: 'Open_Palm', mpScore: 0.9, settings, nowMs: 2066 });
    const f4 = validator.evaluate({ landmarks: lm, mpGesture: 'Open_Palm', mpScore: 0.9, settings, nowMs: 4000 });

    expect(f1.triggeredGesture).toBeNull();
    expect(f2.triggeredGesture).toBeNull();
    expect(f3.triggeredGesture).toBe(CANONICAL_GESTURES.OPEN_PALM);
    expect(f4.triggeredGesture).toBeNull();
  });

  it('resets state when hand leaves camera frame', () => {
    const validator = new GestureValidator();
    const lm = createBaseLandmarks();
    const settings = { confidence_threshold: 0.7, stability_frames: 2, cooldown_ms: 500 };

    validator.evaluate({ landmarks: lm, mpGesture: 'Thumb_Up', mpScore: 0.9, settings, nowMs: 1000 });
    validator.evaluate({ landmarks: lm, mpGesture: 'Thumb_Up', mpScore: 0.9, settings, nowMs: 1030 });
    const left = validator.evaluate({ landmarks: null, mpGesture: null, mpScore: 0, settings, nowMs: 1060 });
    expect(left.handPresent).toBe(false);

    validator.evaluate({ landmarks: lm, mpGesture: 'Thumb_Up', mpScore: 0.9, settings, nowMs: 2000 });
    const reTriggered = validator.evaluate({ landmarks: lm, mpGesture: 'Thumb_Up', mpScore: 0.9, settings, nowMs: 2030 });
    expect(reTriggered.triggeredGesture).toBe(CANONICAL_GESTURES.THUMB_UP);
  });
});

describe('Call service helpers', () => {
  it('formats call durations and provides demo caller profiles', () => {
    expect(formatCallDuration(0)).toBe('00:00');
    expect(formatCallDuration(65)).toBe('01:05');
    expect(SAMPLE_CALLERS.length).toBeGreaterThanOrEqual(3);
  });
});

describe('API configuration', () => {
  it('uses VITE_API_URL and prevents localhost in production', () => {
    expect(
      resolveApiBaseUrl({
        viteApiUrl: 'https://touchless-kitchen-assistant.onrender.com/',
        isProd: true,
      })
    ).toBe('https://touchless-kitchen-assistant.onrender.com');

    expect(
      resolveApiBaseUrl({
        viteApiUrl: 'http://localhost:8000',
        isProd: true,
      })
    ).toBe('https://touchless-kitchen-assistant.onrender.com');

    expect(
      resolveApiBaseUrl({
        viteApiUrl: '',
        isProd: true,
      })
    ).toBe('https://touchless-kitchen-assistant.onrender.com');
  });

  it('converts HTTPS/HTTP URLs to WSS/WS for WebSockets', () => {
    expect(toWebSocketUrl('https://touchless-kitchen-assistant.onrender.com')).toBe(
      'wss://touchless-kitchen-assistant.onrender.com'
    );
    expect(toWebSocketUrl('http://example.com/ws')).toBe('ws://example.com/ws');
  });
});
