import { AlertCircle, Eye, EyeOff, FlipHorizontal, Hand, Loader2, Play, Square } from 'lucide-react';
import CameraPreview from './CameraPreview';
import { CAMERA_STATUS } from '../services/cameraService';

export default function GestureRecognition({
  videoRef,
  canvasRef,
  assistantActive,
  assistantListening,
  cameraStatus,
  cameraLabel,
  cameraError,
  modelStatus,
  modelError,
  handPresent,
  detectedGesture,
  confidence,
  mirrorCamera,
  showLandmarks,
  onStartAssistant,
  onStopAssistant,
  onToggleMirror,
  onToggleLandmarks,
}) {
  const isBusy = cameraStatus === CAMERA_STATUS.REQUESTING || modelStatus === 'loading';
  const confidencePct =
    typeof confidence === 'number' && confidence > 0
      ? `${Math.round(confidence * 100)}%`
      : '—';

  const gestureReadout = !assistantActive
    ? 'Assistant Idle'
    : modelStatus === 'loading'
      ? 'Loading MediaPipe...'
      : !handPresent
        ? 'No Hand in Frame'
        : detectedGesture || 'Hand Detected';

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-100">
              Gesture Recognition Panel
            </h2>
            {assistantActive && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  assistantListening
                    ? 'bg-accent-soft text-accent border border-accent/30'
                    : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                }`}
              >
                {assistantListening ? 'Listening' : 'Paused (Wave to Resume)'}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400">
            Real-time MediaPipe hand landmark &amp; gesture recognition
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleMirror}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              mirrorCamera
                ? 'border-accent/30 bg-accent-soft text-accent'
                : 'border-border bg-elevated text-slate-300 hover:text-slate-100'
            }`}
            title="Mirror video horizontally"
          >
            <FlipHorizontal className="h-3.5 w-3.5" />
            Mirror
          </button>

          <button
            type="button"
            onClick={onToggleLandmarks}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              showLandmarks
                ? 'border-accent/30 bg-accent-soft text-accent'
                : 'border-border bg-elevated text-slate-300 hover:text-slate-100'
            }`}
            title="Toggle hand landmark overlay"
          >
            {showLandmarks ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
            Landmarks
          </button>

          {!assistantActive ? (
            <button
              type="button"
              onClick={onStartAssistant}
              disabled={isBusy}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-accent-hover transition-colors disabled:opacity-50"
            >
              {modelStatus === 'loading' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              Start Assistant
            </button>
          ) : (
            <button
              type="button"
              onClick={onStopAssistant}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors"
            >
              <Square className="h-3.5 w-3.5" />
              Stop Assistant
            </button>
          )}
        </div>
      </div>

      {modelError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{modelError}</span>
        </div>
      )}

      <CameraPreview
        videoRef={videoRef}
        canvasRef={canvasRef}
        cameraStatus={cameraStatus}
        cameraError={cameraError}
        mirrorCamera={mirrorCamera}
        showLandmarks={showLandmarks}
        onStartCamera={onStartAssistant}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-elevated/60 px-3.5 py-2.5">
          <span className="block text-[11px] uppercase tracking-wider text-slate-400">
            Detected Gesture
          </span>
          <div className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-100">
            <Hand className={`h-4 w-4 shrink-0 ${handPresent ? 'text-accent' : 'text-slate-500'}`} />
            <span className="truncate">{gestureReadout}</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-elevated/60 px-3.5 py-2.5">
          <span className="block text-[11px] uppercase tracking-wider text-slate-400">
            Confidence
          </span>
          <p className="mt-1 text-sm font-semibold text-slate-100">{confidencePct}</p>
        </div>

        <div className="rounded-xl border border-border bg-elevated/60 px-3.5 py-2.5">
          <span className="block text-[11px] uppercase tracking-wider text-slate-400">
            Camera Device
          </span>
          <p className="mt-1 text-xs font-medium text-slate-200 truncate">
            {cameraLabel || (cameraStatus === CAMERA_STATUS.DISCONNECTED ? 'Not active' : cameraStatus)}
          </p>
        </div>
      </div>
    </section>
  );
}
