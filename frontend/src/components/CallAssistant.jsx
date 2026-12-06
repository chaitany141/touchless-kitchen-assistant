import { useEffect, useState } from 'react';
import {
  Info,
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneOff,
  SlidersHorizontal,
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
    <section className="panel overflow-hidden">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Call Assistant</h2>
          <p className="panel-subtitle">
            Browser-based VoIP and WebRTC call control
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
            isRinging
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
              : isActive
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-border bg-elevated/70 text-zinc-400'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isRinging
                ? 'bg-amber-400'
                : isActive
                  ? 'bg-emerald-400'
                  : 'bg-zinc-500'
            }`}
          />
          {isRinging ? (
            'Incoming Call'
          ) : isActive ? (
            <span className="font-mono tabular-nums">
              Connected · {formatCallDuration(callDurationSec)}
            </span>
          ) : (
            'Standby'
          )}
        </span>
      </div>

      <div className="p-5 space-y-4">
        {isRinging && activeCaller ? (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/[0.06] p-4 space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-[13px] font-semibold text-amber-200 shrink-0">
                {activeCaller.avatarInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-zinc-100 truncate">
                  {activeCaller.name}
                </p>
                <p className="text-[12px] text-amber-200/80 truncate">{activeCaller.label}</p>
              </div>
              <PhoneIncoming className="h-4 w-4 text-amber-300 shrink-0" />
            </div>

            <p className="text-[12px] text-zinc-300 leading-relaxed">
              Show <span className="font-medium text-accent-text">Shaka (Call)</span> gesture to
              answer or <span className="font-medium text-rose-300">Stop (Closed Fist)</span> to
              reject.
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onAnswerCall}
                className="btn-base bg-emerald-500 px-3.5 py-1.5 font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                <Phone className="h-3.5 w-3.5" />
                Answer
              </button>
              <button
                type="button"
                onClick={onRejectOrEndCall}
                className="btn-danger px-3.5 py-1.5 font-semibold"
              >
                <PhoneOff className="h-3.5 w-3.5" />
                Reject
              </button>
            </div>
          </div>
        ) : isActive && activeCaller ? (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/[0.06] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-full bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-[12px] font-semibold text-emerald-200 shrink-0">
                  {activeCaller.avatarInitials}
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-zinc-100 truncate">
                    {activeCaller.name}
                  </p>
                  <p className="text-[11px] text-emerald-300/90">
                    {webrtcMode === 'webrtc-loopback'
                      ? 'WebRTC RTCPeerConnection active'
                      : 'Browser VoIP demo session active'}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[13px] font-medium text-emerald-200 tabular-nums">
                {formatCallDuration(callDurationSec)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[12px] text-zinc-300">
                Show <span className="font-medium text-rose-300">Stop (Closed Fist)</span> to end
                call.
              </span>
              <button
                type="button"
                onClick={onRejectOrEndCall}
                className="btn-danger px-3 py-1.5 font-semibold"
              >
                <PhoneOff className="h-3.5 w-3.5" />
                End Call
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="demo-caller-select"
                className="text-[12px] font-medium text-zinc-300 flex items-center gap-1.5"
              >
                <UserRound className="h-3.5 w-3.5 text-zinc-400" />
                Demo Caller Profile
              </label>
              <button
                type="button"
                onClick={() => setShowSignaling((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 rounded"
              >
                <SlidersHorizontal className="h-3 w-3" />
                {showSignaling ? 'Hide WebRTC Options' : 'WebRTC Options'}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <select
                id="demo-caller-select"
                value={selectedCallerId}
                onChange={(e) => setSelectedCallerId(e.target.value)}
                className="field-input flex-1 px-3 py-2 text-[12px]"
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
                className="btn-primary px-3.5 py-2 shrink-0"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Simulate Incoming Call
              </button>
            </div>

            {showSignaling && (
              <div className="pt-3 border-t border-border space-y-1.5">
                <label
                  htmlFor="webrtc-signaling-url"
                  className="block text-[11px] font-medium text-zinc-400"
                >
                  Optional WebRTC Signaling URL (blank = local RTCPeerConnection loopback)
                </label>
                <input
                  id="webrtc-signaling-url"
                  type="text"
                  value={signalingUrl}
                  onChange={(e) => onChangeSignalingUrl(toWebSocketUrl(e.target.value))}
                  placeholder="wss://touchless-kitchen-assistant.onrender.com/ws"
                  className="field-input w-full px-3 py-1.5 text-[12px] font-mono"
                />
                <p className="text-[11px] text-zinc-500">
                  Browser WebRTC API:{' '}
                  <span className="text-zinc-300">
                    {isWebRTCSupported() ? 'Supported' : 'Unavailable'}
                  </span>
                </p>
              </div>
            )}
          </div>
        )}

        <div className="flex items-start gap-2 pt-3 border-t border-border text-[11px] leading-relaxed text-zinc-500">
          <Info className="h-3.5 w-3.5 text-zinc-500 shrink-0 mt-0.5" />
          <span>
            Standard browsers cannot answer cellular/SIM phone calls or access mobile dialers. This
            module provides browser-based VoIP/WebRTC call demonstration only.
          </span>
        </div>
      </div>
    </section>
  );
}
