import { FilesetResolver, GestureRecognizer } from '@mediapipe/tasks-vision';

export const CANONICAL_GESTURES = {
  OPEN_PALM: 'Open Palm',
  SWIPE_RIGHT: 'Swipe Right',
  SWIPE_LEFT: 'Swipe Left',
  THUMB_UP: 'Thumb Up',
  THUMB_DOWN: 'Thumb Down',
  CALL_SHAKA: 'Call Gesture',
  STOP_GESTURE: 'Stop Gesture',
  TWO_FINGER: 'Two-Finger Gesture',
  WAVE_HAND: 'Wave Hand',
};

const MEDIAPIPE_CATEGORY_MAP = {
  Open_Palm: CANONICAL_GESTURES.OPEN_PALM,
  Thumb_Up: CANONICAL_GESTURES.THUMB_UP,
  Thumb_Down: CANONICAL_GESTURES.THUMB_DOWN,
  Victory: CANONICAL_GESTURES.TWO_FINGER,
  Closed_Fist: CANONICAL_GESTURES.STOP_GESTURE,
};

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];

const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

function dist2D(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

export function isFingerExtended(landmarks, tipIdx, pipIdx) {
  if (!landmarks || landmarks.length < 21) return false;
  const wrist = landmarks[0];
  return dist2D(wrist, landmarks[tipIdx]) > dist2D(wrist, landmarks[pipIdx]) * 1.12;
}

export function isThumbExtended(landmarks) {
  if (!landmarks || landmarks.length < 21) return false;
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const pinkyMcp = landmarks[17];
  const indexMcp = landmarks[5];
  return (
    dist2D(thumbTip, pinkyMcp) > dist2D(thumbIp, pinkyMcp) * 1.12 &&
    dist2D(thumbTip, indexMcp) > 0.08
  );
}

/**
 * Custom landmark classifier for gestures unavailable or ambiguous in MediaPipe's default set.
 */
export function classifyCustomStaticGesture(landmarks) {
  if (!landmarks || landmarks.length < 21) return null;

  const thumbOut = isThumbExtended(landmarks);
  const indexOut = isFingerExtended(landmarks, 8, 6);
  const middleOut = isFingerExtended(landmarks, 12, 10);
  const ringOut = isFingerExtended(landmarks, 16, 14);
  const pinkyOut = isFingerExtended(landmarks, 20, 18);

  // Shaka / Call gesture: thumb & pinky extended, middle three curled
  if (thumbOut && pinkyOut && !indexOut && !middleOut && !ringOut) {
    return { gesture: CANONICAL_GESTURES.CALL_SHAKA, confidence: 0.9 };
  }

  // Two-finger (peace/victory) reinforcement when MediaPipe misses at oblique angles
  if (indexOut && middleOut && !ringOut && !pinkyOut) {
    return { gesture: CANONICAL_GESTURES.TWO_FINGER, confidence: 0.85 };
  }

  return null;
}

/**
 * Tracks wrist/palm center motion across frames to detect Wave Hand, Swipe Right, and Swipe Left.
 */
export class MotionTracker {
  constructor() {
    this.samples = [];
  }

  reset() {
    this.samples = [];
  }

  addSample(landmarks, timestampMs, mirrorCamera = true) {
    if (!landmarks || landmarks.length < 21) {
      this.reset();
      return null;
    }

    // Palm center average of wrist (0) and middle MCP (9) for stability
    const rawX = (landmarks[0].x + landmarks[9].x) / 2;
    const rawY = (landmarks[0].y + landmarks[9].y) / 2;
    const x = mirrorCamera ? 1 - rawX : rawX;
    const y = rawY;

    this.samples.push({ x, y, t: timestampMs });
    // Keep last 900ms of samples
    this.samples = this.samples.filter((s) => timestampMs - s.t <= 900);

    if (this.samples.length < 5) return null;

    // 1. Check Wave Hand: >= 2 direction reversals with meaningful horizontal swing
    const waveDetected = this._detectWave();
    if (waveDetected) {
      this.reset();
      return { gesture: CANONICAL_GESTURES.WAVE_HAND, confidence: 0.88 };
    }

    // 2. Check Swipe Left / Right over recent 450ms window
    const swipe = this._detectSwipe(timestampMs);
    if (swipe) {
      this.reset();
      return swipe;
    }

    return null;
  }

  _detectWave() {
    const minMovement = 0.045;
    let lastAnchor = this.samples[0].x;
    let lastDir = 0;
    let reversals = 0;

    for (let i = 1; i < this.samples.length; i += 1) {
      const dx = this.samples[i].x - lastAnchor;
      if (Math.abs(dx) >= minMovement) {
        const dir = dx > 0 ? 1 : -1;
        if (lastDir !== 0 && dir !== lastDir) {
          reversals += 1;
        }
        lastDir = dir;
        lastAnchor = this.samples[i].x;
      }
    }

    return reversals >= 2;
  }

  _detectSwipe(timestampMs, threshold = 0.14) {
    const recent = this.samples.filter((s) => timestampMs - s.t <= 450);
    if (recent.length < 4) return null;

    const first = recent[0];
    const last = recent[recent.length - 1];
    const dt = last.t - first.t;
    if (dt < 80) return null;

    const dx = last.x - first.x;
    const dy = last.y - first.y;

    if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 1.5) {
      return {
        gesture: dx > 0 ? CANONICAL_GESTURES.SWIPE_RIGHT : CANONICAL_GESTURES.SWIPE_LEFT,
        confidence: Math.min(0.97, 0.72 + Math.abs(dx)),
      };
    }

    return null;
  }

  detectWithThreshold(landmarks, timestampMs, mirrorCamera, swipeThreshold) {
    if (!landmarks || landmarks.length < 21) {
      this.reset();
      return null;
    }

    const rawX = (landmarks[0].x + landmarks[9].x) / 2;
    const rawY = (landmarks[0].y + landmarks[9].y) / 2;
    const x = mirrorCamera ? 1 - rawX : rawX;
    const y = rawY;

    this.samples.push({ x, y, t: timestampMs });
    this.samples = this.samples.filter((s) => timestampMs - s.t <= 900);

    if (this.samples.length < 5) return null;

    if (this._detectWave()) {
      this.reset();
      return { gesture: CANONICAL_GESTURES.WAVE_HAND, confidence: 0.88 };
    }

    const swipe = this._detectSwipe(timestampMs, swipeThreshold);
    if (swipe) {
      this.reset();
      return swipe;
    }

    return null;
  }
}

/**
 * Enforces confidence threshold, stability frames, hold-release latch, and cooldown intervals.
 */
export class GestureValidator {
  constructor() {
    this.motionTracker = new MotionTracker();
    this.candidateGesture = null;
    this.candidateCount = 0;
    this.latchedStaticGesture = null;
    this.lastCommandTime = 0;
  }

  reset() {
    this.motionTracker.reset();
    this.candidateGesture = null;
    this.candidateCount = 0;
    this.latchedStaticGesture = null;
  }

  evaluate({ landmarks, mpGesture, mpScore, settings, nowMs = performance.now() }) {
    const confidenceThreshold = settings?.confidence_threshold ?? 0.72;
    const cooldownMs = settings?.cooldown_ms ?? 1200;
    const stabilityFrames = settings?.stability_frames ?? 3;
    const swipeThreshold = settings?.swipe_velocity_threshold ?? 0.14;
    const mirrorCamera = settings?.mirror_camera ?? true;

    if (!landmarks || landmarks.length === 0) {
      this.reset();
      return {
        handPresent: false,
        detectedGesture: null,
        confidence: 0,
        triggeredGesture: null,
      };
    }

    // 1. Dynamic motion gestures (Swipe Left/Right, Wave Hand)
    const motion = this.motionTracker.detectWithThreshold(
      landmarks,
      nowMs,
      mirrorCamera,
      swipeThreshold
    );

    if (motion && motion.confidence >= confidenceThreshold) {
      const cooldownElapsed = nowMs - this.lastCommandTime >= cooldownMs;
      if (cooldownElapsed) {
        this.lastCommandTime = nowMs;
        this.candidateGesture = null;
        this.candidateCount = 0;
        return {
          handPresent: true,
          detectedGesture: motion.gesture,
          confidence: motion.confidence,
          triggeredGesture: motion.gesture,
        };
      }
      return {
        handPresent: true,
        detectedGesture: motion.gesture,
        confidence: motion.confidence,
        triggeredGesture: null,
      };
    }

    // 2. Static gesture: custom landmarks first (Shaka), then MediaPipe category, then custom fallback
    let staticResult = null;
    const custom = classifyCustomStaticGesture(landmarks);
    if (custom?.gesture === CANONICAL_GESTURES.CALL_SHAKA) {
      staticResult = custom;
    } else if (mpGesture && MEDIAPIPE_CATEGORY_MAP[mpGesture]) {
      staticResult = {
        gesture: MEDIAPIPE_CATEGORY_MAP[mpGesture],
        confidence: mpScore ?? 0,
      };
    } else if (custom) {
      staticResult = custom;
    }

    if (!staticResult || staticResult.confidence < confidenceThreshold) {
      this.candidateGesture = null;
      this.candidateCount = 0;
      this.latchedStaticGesture = null;
      return {
        handPresent: true,
        detectedGesture: staticResult?.gesture || null,
        confidence: staticResult?.confidence || 0,
        triggeredGesture: null,
      };
    }

    if (this.candidateGesture === staticResult.gesture) {
      this.candidateCount += 1;
    } else {
      this.candidateGesture = staticResult.gesture;
      this.candidateCount = 1;
    }

    const isStable = this.candidateCount >= stabilityFrames;
    const isNewHold = this.latchedStaticGesture !== staticResult.gesture;
    const cooldownElapsed = nowMs - this.lastCommandTime >= cooldownMs;

    let triggeredGesture = null;
    if (isStable && isNewHold && cooldownElapsed) {
      this.latchedStaticGesture = staticResult.gesture;
      this.lastCommandTime = nowMs;
      triggeredGesture = staticResult.gesture;
    }

    return {
      handPresent: true,
      detectedGesture: staticResult.gesture,
      confidence: staticResult.confidence,
      triggeredGesture,
    };
  }
}

export function drawHandLandmarks(ctx, landmarks, width, height) {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  if (!landmarks || landmarks.length < 21) return;

  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(20, 184, 166, 0.85)';

  for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
    const start = landmarks[startIdx];
    const end = landmarks[endIdx];
    ctx.beginPath();
    ctx.moveTo(start.x * width, start.y * height);
    ctx.lineTo(end.x * width, end.y * height);
    ctx.stroke();
  }

  for (let i = 0; i < landmarks.length; i += 1) {
    const pt = landmarks[i];
    ctx.beginPath();
    ctx.arc(pt.x * width, pt.y * height, i === 0 ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fillStyle = i % 4 === 0 && i !== 0 ? '#F8FAFC' : '#14B8A6';
    ctx.fill();
  }
}

export class GestureEngine {
  constructor() {
    this.recognizer = null;
  }

  async initialize() {
    if (this.recognizer) return;

    try {
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
      this.recognizer = await GestureRecognizer.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 1,
      });
    } catch (gpuError) {
      try {
        const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
        this.recognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_URL,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });
      } catch (cpuError) {
        const message =
          cpuError?.message ||
          gpuError?.message ||
          'Failed to load MediaPipe Gesture Recognizer model or WASM assets.';
        throw new Error(message);
      }
    }
  }

  recognizeFrame(videoElement, timestampMs) {
    if (!this.recognizer || !videoElement || videoElement.readyState < 2) {
      return null;
    }

    const result = this.recognizer.recognizeForVideo(videoElement, timestampMs);
    const landmarks = result?.landmarks?.[0] || null;
    const topGesture = result?.gestures?.[0]?.[0] || null;

    return {
      landmarks,
      mpGesture: topGesture?.categoryName || null,
      mpScore: topGesture?.score || 0,
    };
  }

  close() {
    if (this.recognizer) {
      try {
        this.recognizer.close();
      } catch {
        // Ignore cleanup errors.
      }
      this.recognizer = null;
    }
  }
}
