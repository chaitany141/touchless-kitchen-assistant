/**
 * Browser-local webcam service using navigator.mediaDevices.getUserMedia.
 * Ensures camera access is requested strictly on user action and tracks are cleanly released.
 */

export const CAMERA_STATUS = {
  DISCONNECTED: 'disconnected',
  REQUESTING: 'requesting',
  CONNECTED: 'connected',
  DENIED: 'denied',
  UNAVAILABLE: 'unavailable',
  ERROR: 'error',
};

export function isCameraSupported() {
  return Boolean(
    typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function'
  );
}

export function mapCameraError(error) {
  if (!error) {
    return {
      status: CAMERA_STATUS.ERROR,
      message: 'An unknown camera error occurred.',
    };
  }

  switch (error.name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return {
        status: CAMERA_STATUS.DENIED,
        message:
          'Camera permission was denied. Allow webcam access in your browser site settings and try again.',
      };
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return {
        status: CAMERA_STATUS.UNAVAILABLE,
        message: 'No webcam device was found. Connect a camera and try again.',
      };
    case 'NotReadableError':
    case 'TrackStartError':
      return {
        status: CAMERA_STATUS.ERROR,
        message:
          'Your webcam is currently in use by another application. Close other camera apps and retry.',
      };
    case 'OverconstrainedError':
      return {
        status: CAMERA_STATUS.ERROR,
        message: 'Requested camera resolution is unsupported by your device.',
      };
    case 'SecurityError':
      return {
        status: CAMERA_STATUS.ERROR,
        message: 'Webcam access requires a secure HTTPS or localhost origin.',
      };
    default:
      return {
        status: CAMERA_STATUS.ERROR,
        message: error.message || 'Failed to access webcam.',
      };
  }
}

export async function startCameraStream(constraints = {}) {
  if (!isCameraSupported()) {
    const err = new Error(
      'Webcam API is unavailable in this browser or requires HTTPS/localhost.'
    );
    err.name = 'SecurityError';
    throw err;
  }

  const videoConstraints = {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    facingMode: 'user',
    ...constraints,
  };

  const stream = await navigator.mediaDevices.getUserMedia({
    video: videoConstraints,
    audio: false,
  });

  const [videoTrack] = stream.getVideoTracks();
  const label = videoTrack?.label || 'Local Webcam';
  const settings = videoTrack?.getSettings ? videoTrack.getSettings() : {};

  return {
    stream,
    label,
    width: settings.width || null,
    height: settings.height || null,
  };
}

export function stopCameraStream(stream) {
  if (!stream) return;
  stream.getTracks().forEach((track) => {
    try {
      track.stop();
    } catch {
      // Ignore already-stopped track errors.
    }
  });
}
