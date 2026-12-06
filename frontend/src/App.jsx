import { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import GestureRecognition from './components/GestureRecognition';
import GestureGuide from './components/GestureGuide';
import YouTubePlayer from './components/YouTubePlayer';
import CallAssistant from './components/CallAssistant';
import ActivityLog from './components/ActivityLog';
import Settings from './components/Settings';
import AboutProject from './components/AboutProject';
import { apiService } from './services/apiService';
import {
  CAMERA_STATUS,
  mapCameraError,
  startCameraStream,
  stopCameraStream,
} from './services/cameraService';
import {
  drawHandLandmarks,
  GestureEngine,
  GestureValidator,
} from './services/gestureService';
import { dispatchCommand, resolveCommand } from './services/commandService';
import { CALL_STATE, createLoopbackPeerSession } from './services/callService';

function formatTimestamp() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [backendStatus, setBackendStatus] = useState('checking');
  const [backendError, setBackendError] = useState(null);
  const [settings, setSettings] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const [assistantActive, setAssistantActive] = useState(false);
  const [assistantListening, setAssistantListening] = useState(true);
  const [cameraStatus, setCameraStatus] = useState(CAMERA_STATUS.DISCONNECTED);
  const [cameraLabel, setCameraLabel] = useState('');
  const [cameraError, setCameraError] = useState(null);

  const [modelStatus, setModelStatus] = useState('idle');
  const [modelError, setModelError] = useState(null);
  const [handPresent, setHandPresent] = useState(false);
  const [detectedGesture, setDetectedGesture] = useState(null);
  const [confidence, setConfidence] = useState(0);

  const [videoId, setVideoId] = useState('Fb_IljnhwTo');
  const [activityLogs, setActivityLogs] = useState([]);

  // Call Assistant state (independent from YouTube media controls)
  const [callState, setCallState] = useState(CALL_STATE.IDLE);
  const [activeCaller, setActiveCaller] = useState(null);
  const [callDurationSec, setCallDurationSec] = useState(0);
  const [webrtcMode, setWebrtcMode] = useState('demo-only');
  const [signalingUrl, setSignalingUrl] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const frameCounterRef = useRef(0);
  const lastVideoTimeRef = useRef(-1);

  const engineRef = useRef(null);
  const validatorRef = useRef(new GestureValidator());
  const settingsRef = useRef(settings);
  const listeningRef = useRef(assistantListening);
  const playerControlRef = useRef(null);

  const callStateRef = useRef(callState);
  const activeCallerRef = useRef(activeCaller);
  const peerSessionRef = useRef(null);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    listeningRef.current = assistantListening;
  }, [assistantListening]);

  useEffect(() => {
    callStateRef.current = callState;
  }, [callState]);

  useEffect(() => {
    activeCallerRef.current = activeCaller;
  }, [activeCaller]);

  const addLog = useCallback((title, detail = '') => {
    setActivityLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        detail,
        timestamp: formatTimestamp(),
      },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const loadBackendState = useCallback(async () => {
    setBackendStatus('checking');
    setBackendError(null);
    try {
      const [healthData, settingsData] = await Promise.all([
        apiService.getHealth(),
        apiService.getSettings(),
      ]);
      setBackendStatus(healthData?.status === 'healthy' ? 'healthy' : 'offline');
      setSettings(settingsData);
    } catch (err) {
      setBackendStatus('offline');
      setBackendError(err?.message || 'Unable to connect to the FastAPI backend.');
    }
  }, []);

  useEffect(() => {
    loadBackendState();
  }, [loadBackendState]);

  useEffect(() => {
    if (callState !== CALL_STATE.ACTIVE) {
      setCallDurationSec(0);
      return undefined;
    }
    const timer = setInterval(() => {
      setCallDurationSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [callState]);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !streamRef.current) return;
    if (videoEl.srcObject !== streamRef.current) {
      videoEl.srcObject = streamRef.current;
      videoEl.play().catch(() => {});
    }
  }, [activeView, cameraStatus]);

  const stopDetectionLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (engineRef.current) {
      engineRef.current.close();
      engineRef.current = null;
    }
    validatorRef.current.reset();
    lastVideoTimeRef.current = -1;
    frameCounterRef.current = 0;

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  useEffect(() => {
    return () => {
      stopDetectionLoop();
      stopCameraStream(streamRef.current);
      streamRef.current = null;
      peerSessionRef.current?.close();
    };
  }, [stopDetectionLoop]);

  const handleSimulateIncomingCall = useCallback(
    (caller) => {
      peerSessionRef.current?.close();
      peerSessionRef.current = null;
      setActiveCaller(caller);
      setCallState(CALL_STATE.RINGING);
      callStateRef.current = CALL_STATE.RINGING;
      activeCallerRef.current = caller;
      addLog('Incoming Browser Call', `${caller.name} (${caller.label})`);
    },
    [addLog]
  );

  const handleAnswerCall = useCallback(async () => {
    if (callStateRef.current !== CALL_STATE.RINGING) return;
    const callerName = activeCallerRef.current?.name || 'Caller';
    try {
      const peer = await createLoopbackPeerSession();
      peerSessionRef.current = peer;
      setWebrtcMode(peer.mode);
    } catch {
      setWebrtcMode('demo-only');
    }
    setCallState(CALL_STATE.ACTIVE);
    callStateRef.current = CALL_STATE.ACTIVE;
    addLog('Call Answered', `Connected with ${callerName}`);
  }, [addLog]);

  const handleRejectOrEndCall = useCallback(() => {
    if (callStateRef.current === CALL_STATE.IDLE) return;
    const wasRinging = callStateRef.current === CALL_STATE.RINGING;
    const callerName = activeCallerRef.current?.name || 'Caller';

    peerSessionRef.current?.close();
    peerSessionRef.current = null;
    setCallState(CALL_STATE.IDLE);
    setActiveCaller(null);
    callStateRef.current = CALL_STATE.IDLE;
    activeCallerRef.current = null;
    addLog(wasRinging ? 'Call Rejected' : 'Call Ended', callerName);
  }, [addLog]);

  const handleCommandDispatch = useCallback(
    (gestureName, confScore) => {
      const command = resolveCommand(gestureName, {
        assistantListening: listeningRef.current,
      });
      if (!command) return;

      const handlers = {
        onTogglePlay: () => playerControlRef.current?.togglePlay(),
        onSeekForward: (sec) => playerControlRef.current?.seekForward(sec),
        onSeekBackward: (sec) => playerControlRef.current?.seekBackward(sec),
        onVolumeUp: (step) => playerControlRef.current?.volumeUp(step),
        onVolumeDown: (step) => playerControlRef.current?.volumeDown(step),
        onToggleSubtitles: () => playerControlRef.current?.toggleSubtitles(),
        onAnswerCall: () => {
          if (callStateRef.current === CALL_STATE.RINGING) {
            handleAnswerCall();
          } else {
            addLog('Call Gesture Ignored', 'No incoming call is currently ringing');
          }
        },
        onRejectOrEndCall: () => {
          if (callStateRef.current !== CALL_STATE.IDLE) {
            handleRejectOrEndCall();
          } else {
            addLog('Stop Gesture Ignored', 'No active or incoming call');
          }
        },
        onToggleAssistantListen: () => {
          const next = !listeningRef.current;
          listeningRef.current = next;
          setAssistantListening(next);
          addLog(
            next ? 'Assistant Resumed' : 'Assistant Paused',
            next ? 'Wave detected — gestures active' : 'Wave detected — wave again to resume'
          );
        },
      };

      const result = dispatchCommand(command, handlers, settingsRef.current || {});
      if (
        result.executed &&
        command.action !== 'TOGGLE_ASSISTANT_LISTEN' &&
        command.target !== 'call'
      ) {
        addLog(
          `${gestureName} (${Math.round(confScore * 100)}%)`,
          `${command.label} — ${result.detail}`
        );
      }
    },
    [addLog, handleAnswerCall, handleRejectOrEndCall]
  );

  const startDetectionLoop = useCallback(() => {
    const tick = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const engine = engineRef.current;
      const currentSettings = settingsRef.current || {};
      const frameSkip = Math.max(1, currentSettings.frame_skip ?? 1);

      if (video && engine && video.readyState >= 2) {
        frameCounterRef.current += 1;
        if (
          frameCounterRef.current % frameSkip === 0 &&
          video.currentTime !== lastVideoTimeRef.current
        ) {
          lastVideoTimeRef.current = video.currentTime;
          const nowMs = performance.now();
          const raw = engine.recognizeFrame(video, nowMs);

          if (canvas) {
            if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
              canvas.width = video.videoWidth || 640;
              canvas.height = video.videoHeight || 360;
            }
            const ctx = canvas.getContext('2d');
            if (currentSettings.show_landmarks ?? true) {
              drawHandLandmarks(ctx, raw?.landmarks, canvas.width, canvas.height);
            } else {
              ctx?.clearRect(0, 0, canvas.width, canvas.height);
            }
          }

          const evaluation = validatorRef.current.evaluate({
            landmarks: raw?.landmarks,
            mpGesture: raw?.mpGesture,
            mpScore: raw?.mpScore,
            settings: currentSettings,
            nowMs,
          });

          setHandPresent(evaluation.handPresent);
          setDetectedGesture(evaluation.detectedGesture);
          setConfidence(evaluation.confidence);

          if (evaluation.triggeredGesture) {
            handleCommandDispatch(evaluation.triggeredGesture, evaluation.confidence);
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [handleCommandDispatch]);

  const handleStartAssistant = async () => {
    if (cameraStatus === CAMERA_STATUS.REQUESTING || modelStatus === 'loading') return;

    setCameraStatus(CAMERA_STATUS.REQUESTING);
    setCameraError(null);
    setModelError(null);

    try {
      const { stream, label } = await startCameraStream();
      stopCameraStream(streamRef.current);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      setCameraStatus(CAMERA_STATUS.CONNECTED);
      setCameraLabel(label);

      setModelStatus('loading');
      const engine = new GestureEngine();
      await engine.initialize();
      engineRef.current = engine;
      setModelStatus('ready');

      setAssistantActive(true);
      setAssistantListening(true);
      addLog('Assistant Started', `Camera & MediaPipe ready (${label})`);

      startDetectionLoop();

      try {
        await apiService.startSession(label);
        setBackendStatus('healthy');
        setBackendError(null);
      } catch (sessionErr) {
        setBackendStatus('offline');
        setBackendError(sessionErr?.message || 'Session sync failed.');
      }
    } catch (err) {
      stopDetectionLoop();
      stopCameraStream(streamRef.current);
      streamRef.current = null;

      if (
        err?.name &&
        [
          'NotAllowedError',
          'PermissionDeniedError',
          'NotFoundError',
          'DevicesNotFoundError',
          'NotReadableError',
          'TrackStartError',
          'SecurityError',
          'OverconstrainedError',
        ].includes(err.name)
      ) {
        const mapped = mapCameraError(err);
        setCameraStatus(mapped.status);
        setCameraError(mapped.message);
        addLog('Camera Access Failed', mapped.message);
      } else {
        setCameraStatus(CAMERA_STATUS.DISCONNECTED);
        setModelStatus('error');
        const msg = err?.message || 'Failed to initialize MediaPipe Gesture Recognizer.';
        setModelError(msg);
        addLog('MediaPipe Initialization Failed', msg);
      }
      setAssistantActive(false);
    }
  };

  const handleStopAssistant = async () => {
    stopDetectionLoop();
    stopCameraStream(streamRef.current);
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setAssistantActive(false);
    setAssistantListening(true);
    setCameraStatus(CAMERA_STATUS.DISCONNECTED);
    setCameraLabel('');
    setCameraError(null);
    setModelStatus('idle');
    setHandPresent(false);
    setDetectedGesture(null);
    setConfidence(0);
    addLog('Assistant Stopped', 'Camera and MediaPipe stopped cleanly.');

    try {
      await apiService.stopSession();
      setBackendStatus('healthy');
      setBackendError(null);
    } catch (sessionErr) {
      setBackendStatus('offline');
      setBackendError(sessionErr?.message || 'Session stop sync failed.');
    }
  };

  const handleSaveSettings = async (nextSettings) => {
    setSavingSettings(true);
    try {
      const updated = await apiService.updateSettings(nextSettings);
      setSettings(updated);
      setBackendStatus('healthy');
      setBackendError(null);
      addLog('Settings Updated', 'Gesture thresholds saved to backend.');
    } catch (err) {
      setBackendStatus('offline');
      setBackendError(err?.message || 'Failed to save settings.');
      throw err;
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleDisplaySetting = async (field) => {
    if (!settings) return;
    const updatedLocal = { ...settings, [field]: !settings[field] };
    setSettings(updatedLocal);
    try {
      const saved = await apiService.updateSettings({ [field]: updatedLocal[field] });
      setSettings(saved);
    } catch {
      // Keep local preference active even if backend is offline.
    }
  };

  const gestureProps = {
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
    mirrorCamera: settings?.mirror_camera ?? true,
    showLandmarks: settings?.show_landmarks ?? true,
    onStartAssistant: handleStartAssistant,
    onStopAssistant: handleStopAssistant,
    onToggleMirror: () => handleToggleDisplaySetting('mirror_camera'),
    onToggleLandmarks: () => handleToggleDisplaySetting('show_landmarks'),
  };

  const youtubeProps = {
    playerControlRef,
    videoId,
    onChangeVideoId: setVideoId,
    seekSeconds: settings?.seek_seconds ?? 10,
    volumeStep: settings?.volume_step ?? 10,
    onActionLog: addLog,
  };

  const callProps = {
    callState,
    activeCaller,
    callDurationSec,
    webrtcMode,
    signalingUrl,
    onChangeSignalingUrl: setSignalingUrl,
    onSimulateIncoming: handleSimulateIncomingCall,
    onAnswerCall: handleAnswerCall,
    onRejectOrEndCall: handleRejectOrEndCall,
  };

  const renderContent = () => {
    switch (activeView) {
      case 'gestures':
        return (
          <div className="max-w-5xl space-y-5">
            <GestureRecognition {...gestureProps} />
            <GestureGuide activeGesture={detectedGesture} />
          </div>
        );
      case 'videos':
        return (
          <div className="max-w-5xl">
            <YouTubePlayer {...youtubeProps} />
          </div>
        );
      case 'calls':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <CallAssistant {...callProps} />
            </div>
            <div className="lg:col-span-5">
              <ActivityLog logs={activityLogs} onClear={() => setActivityLogs([])} />
            </div>
          </div>
        );
      case 'settings':
        return (
          <Settings
            settings={settings}
            loading={backendStatus === 'checking'}
            loadError={backendError}
            onRetryLoad={loadBackendState}
            onSaveSettings={handleSaveSettings}
            saving={savingSettings}
          />
        );
      case 'about':
        return <AboutProject />;
      case 'dashboard':
      default:
        return (
          <Dashboard
            gestureProps={gestureProps}
            youtubeProps={youtubeProps}
            callProps={callProps}
            activityLogs={activityLogs}
            onClearLogs={() => setActivityLogs([])}
            activeGesture={detectedGesture}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-zinc-100 flex">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        assistantActive={assistantActive}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeView={activeView}
          assistantActive={assistantActive}
          cameraStatus={cameraStatus}
          backendStatus={backendStatus}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSettings={() => setActiveView('settings')}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1440px] space-y-5">
            {backendStatus === 'offline' && backendError && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-[12px] text-rose-200">
                <span>
                  Backend API unavailable: <span className="text-rose-300/90">{backendError}</span>
                </span>
                <button
                  type="button"
                  onClick={loadBackendState}
                  className="btn-danger px-3 py-1"
                >
                  Retry Connection
                </button>
              </div>
            )}
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}
