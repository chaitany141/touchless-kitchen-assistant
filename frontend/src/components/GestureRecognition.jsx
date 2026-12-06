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
  const confidenceValue = typeof confidence === 'number' && confidence > 0 ? Math.round(confidence * 100) : 0;
  const confidencePct = confidenceValue > 0 ? `${confidenceValue}%` : '—';

  const gestureReadout = !assistantActive
    ? 'Assistant Idle'
    : modelStatus === 'loading'
      ? 'Loading MediaPipe...'
      : !handPresent
        ? 'No Hand in Frame'
        : detectedGesture || 'Hand Detected';

  return (
    <section className="panel overflow-hidden">
      <div className="panel-header">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="panel-title">Gesture Recognition</h2>
            {assistantActive && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium border ${
                  assistantListening
                    ? 'bg-accent-soft text-accent-text border-accent/25'
                    : 'bg-amber-500/10 text-amber-300 border-amber-500/25'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    assistantListening ? 'bg-accent' : 'bg-amber-400'
                  }`}
                />
                {assistantListening ? 'Listening' : 'Paused (Wave to Resume)'}
              </span>
            )}
          </div>
          <p className="panel-subtitle">
            Real-time MediaPipe hand landmark and gesture recognition
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-border bg-canvas/70 p-0.5">
            <button
              type="button"
              onClick={onToggleMirror}
              aria-pressed={mirrorCamera}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                mirrorCamera
                  ? 'bg-elevated text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Mirror video horizontally"
            >
              <FlipHorizontal className={`h-3.5 w-3.5 ${mirrorCamera ? 'text-accent-text' : ''}`} />
              Mirror
            </button>

            <button
              type="button"
              onClick={onToggleLandmarks}
              aria-pressed={showLandmarks}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                showLandmarks
                  ? 'bg-elevated text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Toggle hand landmark overlay"
            >
              {showLandmarks ? (
                <Eye className="h-3.5 w-3.5 text-accent-text" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
              Landmarks
            </button>
          </div>

          {!assistantActive ? (
            <button
              type="button"
              onClick={onStartAssistant}
              disabled={isBusy}
              className="btn-primary px-3.5 py-1.5"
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
              className="btn-danger px-3.5 py-1.5"
            >
              <Square className="h-3.5 w-3.5" />
              Stop Assistant
            </button>
          )}
        </div>
      </div>

      <div className="p-5 space-y-3.5">
        {modelError && (
          <div className="flex items-start gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-[12px] text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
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

        <div className="grid grid-cols-1 sm:grid-cols-3 rounded-lg border border-border bg-canvas/60 divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="px-3.5 py-2.5">
            <span className="block text-[11px] font-medium text-zinc-500">
              Detected Gesture
            </span>
            <div className="mt-1 flex items-center gap-2 text-[13px] font-medium text-zinc-100">
              <Hand
                className={`h-3.5 w-3.5 shrink-0 ${
                  handPresent ? 'text-accent-text' : 'text-zinc-600'
                }`}
              />
              <span className="truncate">{gestureReadout}</span>
            </div>
          </div>

          <div className="px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-zinc-500">Confidence</span>
              <span className="font-mono text-[12px] font-medium text-zinc-200 tabular-nums">
                {confidencePct}
              </span>
            </div>
            <div className="mt-2 h-1 w-full rounded-full bg-elevated overflow-hidden">
              <div
                className="h-full rounded-full bg-accent transition-all duration-150"
                style={{ width: `${confidenceValue}%` }}
              />
            </div>
          </div>

          <div className="px-3.5 py-2.5">
            <span className="block text-[11px] font-medium text-zinc-500">
              Camera Device
            </span>
            <p className="mt-1 text-[12px] font-medium text-zinc-300 truncate">
              {cameraLabel || (cameraStatus === CAMERA_STATUS.DISCONNECTED ? 'Not active' : cameraStatus)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
