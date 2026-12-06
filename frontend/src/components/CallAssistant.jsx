import { useEffect, useState } from 'react';
import {
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneOff,
  Radio,
  ShieldAlert,
  UserRound,
} from 'lucide-react';
import {
  CALL_STATE,
  formatCallDuration,
  isWebRTCSupported,
  SAMPLE_CALLERS,
} from '../services/callService';
import { toWebSocketUrl } from '../config/apiConfig';

export default function CallAssistant({
  callState,
  activeCaller,
  callDurationSec,
  webrtcMode,
  signalingUrl,
  onChangeSignalingUrl,
  onSimulateIncoming,
  onAnswerCall,
  onRejectOrEndCall,
}) {
  const [selectedCallerId, setSelectedCallerId] = useState(SAMPLE_CALLERS[0].id);
  const [showSignaling, setShowSignaling] = useState(false);

  const selectedCaller =
    SAMPLE_CALLERS.find((c) => c.id === selectedCallerId) || SAMPLE_CALLERS[0];

  useEffect(() => {
    if (activeCaller) {
      setSelectedCallerId(activeCaller.id);
    }
  }, [activeCaller]);

  const isRinging = callState === CALL_STATE.RINGING;
  const isActive = callState === CALL_STATE.ACTIVE;

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Call Assistant</h2>
          <p className="text-xs text-slate-400">
            Browser-based VoIP / WebRTC call demonstration
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
            isRinging
              ? 'border-amber-500/35 bg-amber-500/15 text-amber-300'
              : isActive
                ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                : 'border-border bg-elevated text-slate-300'
          }`}
        >
          <Radio className="h-3 w-3" />
          {isRinging
            ? 'Incoming Call'
            : isActive
              ? `Connected · ${formatCallDuration(callDurationSec)}`
              : 'Standby'}
        </span>
      </div>

      {isRinging && activeCaller ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-sm font-semibold text-amber-200 shrink-0">
              {activeCaller.avatarInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-100 truncate">
                {activeCaller.name}
              </p>
              <p className="text-xs text-amber-200/80 truncate">{activeCaller.label}</p>
            </div>
            <PhoneIncoming className="h-5 w-5 text-amber-300 shrink-0" />
          </div>

          <p className="text-[11px] text-slate-300">
            Show <strong className="text-accent">Shaka (Call)</strong> gesture to answer or{' '}
            <strong className="text-rose-300">Stop (Closed Fist)</strong> to reject.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onAnswerCall}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              Answer
            </button>
            <button
              type="button"
              onClick={onRejectOrEndCall}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors"
            >
              <PhoneOff className="h-3.5 w-3.5" />
              Reject
            </button>
          </div>
        </div>
      ) : isActive && activeCaller ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-full bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-xs font-semibold text-emerald-200 shrink-0">
                {activeCaller.avatarInitials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-100 truncate">
                  {activeCaller.name}
                </p>
                <p className="text-[11px] text-emerald-300/90">
                  {webrtcMode === 'webrtc-loopback'
                    ? 'WebRTC RTCPeerConnection active'
                    : 'Browser VoIP demo session active'}
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-200 tabular-nums">
              {formatCallDuration(callDurationSec)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-300">
              Show <strong className="text-rose-300">Stop (Closed Fist)</strong> to end call.
            </span>
            <button
              type="button"
              onClick={onRejectOrEndCall}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors"
            >
              <PhoneOff className="h-3.5 w-3.5" />
              End Call
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-elevated/50 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <UserRound className="h-3.5 w-3.5 text-accent" />
              Demo Caller Profile
            </label>
            <button
              type="button"
              onClick={() => setShowSignaling((prev) => !prev)}
              className="text-[11px] text-slate-400 hover:text-accent transition-colors"
            >
              {showSignaling ? 'Hide WebRTC Options' : 'WebRTC Options'}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={selectedCallerId}
              onChange={(e) => setSelectedCallerId(e.target.value)}
              className="flex-1 rounded-xl border border-border bg-canvas px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-accent"
            >
              {SAMPLE_CALLERS.map((caller) => (
                <option key={caller.id} value={caller.id}>
                  {caller.name} ({caller.label})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onSimulateIncoming(selectedCaller)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-accent-hover transition-colors shrink-0"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Simulate Incoming Call
            </button>
          </div>

          {showSignaling && (
            <div className="pt-2 border-t border-border space-y-1.5">
              <label className="block text-[11px] text-slate-400">
                Optional WebRTC Signaling URL (blank = local RTCPeerConnection loopback)
              </label>
              <input
                type="text"
                value={signalingUrl}
                onChange={(e) => onChangeSignalingUrl(toWebSocketUrl(e.target.value))}
                placeholder="wss://touchless-kitchen-assistant.onrender.com/ws"
                className="w-full rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-accent"
              />
              <p className="text-[11px] text-slate-500">
                Browser WebRTC API: {isWebRTCSupported() ? 'Supported' : 'Unavailable'}
              </p>
            </div>
          )}
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-canvas/70 px-3.5 py-2.5 text-[11px] text-slate-400">
        <ShieldAlert className="h-4 w-4 text-accent shrink-0 mt-0.5" />
        <span>
          Standard browsers cannot answer cellular/SIM phone calls or access the mobile dialer.
          This module provides browser-based VoIP/WebRTC call demonstration only.
        </span>
      </div>
    </section>
  );
}
