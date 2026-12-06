/**
 * Independent browser-based VoIP / WebRTC call demonstration service.
 * Standard web browsers cannot access cellular SIM dialers; this module handles
 * browser-local demonstration calls and optional WebRTC peer signaling.
 */

export const CALL_STATE = {
  IDLE: 'idle',
  RINGING: 'ringing',
  ACTIVE: 'active',
  ENDED: 'ended',
};

export const SAMPLE_CALLERS = [
  {
    id: 'caller-1',
    name: 'Ananya Sharma',
    label: 'Kitchen VoIP · Mobile WebRTC',
    avatarInitials: 'AS',
  },
  {
    id: 'caller-2',
    name: 'Rohan Kulkarni',
    label: 'Family Group · Browser Audio',
    avatarInitials: 'RK',
  },
  {
    id: 'caller-3',
    name: 'Chef Mentor',
    label: 'Live Recipe Desk · WebRTC',
    avatarInitials: 'CM',
  },
];

export function formatCallDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (totalSeconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export function isWebRTCSupported() {
  return typeof window !== 'undefined' && typeof window.RTCPeerConnection === 'function';
}

/**
 * Creates a lightweight local WebRTC loopback connection to demonstrate real
 * RTCPeerConnection negotiation when an external signaling server is not configured.
 */
export async function createLoopbackPeerSession() {
  if (!isWebRTCSupported()) {
    return { mode: 'demo-only', close: () => {} };
  }

  const pc1 = new RTCPeerConnection();
  const pc2 = new RTCPeerConnection();

  pc1.onicecandidate = (e) => {
    if (e.candidate) pc2.addIceCandidate(e.candidate).catch(() => {});
  };
  pc2.onicecandidate = (e) => {
    if (e.candidate) pc1.addIceCandidate(e.candidate).catch(() => {});
  };

  pc1.createDataChannel('kitchen-call-control');
  const offer = await pc1.createOffer();
  await pc1.setLocalDescription(offer);
  await pc2.setRemoteDescription(offer);
  const answer = await pc2.createAnswer();
  await pc2.setLocalDescription(answer);
  await pc1.setRemoteDescription(answer);

  return {
    mode: 'webrtc-loopback',
    close: () => {
      try {
        pc1.close();
        pc2.close();
      } catch {
        // Ignore cleanup errors.
      }
    },
  };
}
