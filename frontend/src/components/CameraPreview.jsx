import { AlertTriangle, Camera, CameraOff, Loader2, RefreshCw } from 'lucide-react';
import { CAMERA_STATUS } from '../services/cameraService';

export default function CameraPreview({
  videoRef,
  canvasRef,
  cameraStatus,
  cameraError,
  mirrorCamera,
  showLandmarks,
  onStartCamera,
}) {
  const isConnected = cameraStatus === CAMERA_STATUS.CONNECTED;
  const isRequesting = cameraStatus === CAMERA_STATUS.REQUESTING;
  const hasError =
    cameraStatus === CAMERA_STATUS.DENIED ||
    cameraStatus === CAMERA_STATUS.UNAVAILABLE ||
    cameraStatus === CAMERA_STATUS.ERROR;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-canvas">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`h-full w-full object-cover transition-opacity duration-200 ${
          isConnected ? 'opacity-100' : 'opacity-0 pointer-events-none'
        } ${mirrorCamera ? '-scale-x-100' : ''}`}
      />

      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          isConnected && showLandmarks ? 'opacity-100' : 'opacity-0'
        } ${mirrorCamera ? '-scale-x-100' : ''}`}
      />

      {isConnected && (
        <div className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-full bg-canvas/80 backdrop-blur border border-border px-2.5 py-1 text-[11px] font-medium text-slate-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>Live Local Feed</span>
        </div>
      )}

      {!isConnected && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          {isRequesting ? (
            <>
              <Loader2 className="h-8 w-8 text-accent animate-spin mb-3" />
              <p className="text-sm font-medium text-slate-200">
                Requesting webcam permission...
              </p>
              <p className="mt-1 text-xs text-slate-400 max-w-sm">
                Confirm camera access in your browser prompt to start the preview.
              </p>
            </>
          ) : hasError ? (
            <>
              <div className="h-11 w-11 rounded-full bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400 mb-3">
                {cameraStatus === CAMERA_STATUS.DENIED ? (
                  <CameraOff className="h-5 w-5" />
                ) : (
                  <AlertTriangle className="h-5 w-5" />
                )}
              </div>
              <p className="text-sm font-medium text-slate-100">
                {cameraStatus === CAMERA_STATUS.DENIED
                  ? 'Camera Access Denied'
                  : 'Camera Unavailable'}
              </p>
              <p className="mt-1.5 text-xs text-slate-400 max-w-sm leading-relaxed">
                {cameraError}
              </p>
              <button
                type="button"
                onClick={onStartCamera}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border bg-elevated px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-accent/50 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Camera
              </button>
            </>
          ) : (
            <>
              <div className="h-11 w-11 rounded-full bg-elevated border border-border flex items-center justify-center text-slate-400 mb-3">
                <Camera className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium text-slate-200">
                Camera is on standby
              </p>
              <p className="mt-1 text-xs text-slate-400 max-w-sm leading-relaxed">
                Click <span className="text-slate-200 font-medium">Start Assistant</span> to
                grant webcam permission and preview your hand workspace locally.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
