import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  AlertCircle,
  Captions,
  Link2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Youtube,
} from 'lucide-react';
import {
  extractYouTubeVideoId,
  loadYouTubeIframeAPI,
  mapYouTubePlayerError,
} from '../services/youtubeService';

const DEFAULT_SAMPLE_VIDEOS = [
  { label: 'Pasta Recipe Demo', id: 'bJUiWdM__Qw' },
  { label: 'Knife Skills Tutorial', id: 'G-Fg7l7G1zw' },
];

export default function YouTubePlayer({
  playerControlRef,
  videoId,
  onChangeVideoId,
  seekSeconds = 10,
  volumeStep = 10,
  onActionLog,
}) {
  const [urlInput, setUrlInput] = useState(videoId ? `https://www.youtube.com/watch?v=${videoId}` : '');
  const [urlError, setUrlError] = useState(null);
  const [playerError, setPlayerError] = useState(null);
  const [playerReady, setPlayerReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(70);
  const [subtitlesOn, setSubtitlesOn] = useState(false);
  const [subtitleStatus, setSubtitleStatus] = useState('Off');

  const containerRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const isPlayingRef = useRef(false);
  const volumeRef = useRef(70);
  const subtitlesRef = useRef(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    subtitlesRef.current = subtitlesOn;
  }, [subtitlesOn]);

  useEffect(() => {
    if (!videoId || !containerRef.current) return undefined;

    let cancelled = false;
    setPlayerReady(false);
    setPlayerError(null);
    setIsPlaying(false);
    setSubtitlesOn(false);
    setSubtitleStatus('Off');

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !containerRef.current) return;

        if (ytPlayerRef.current) {
          try {
            ytPlayerRef.current.destroy();
          } catch {
            // Ignore cleanup errors.
          }
          ytPlayerRef.current = null;
        }

        const mountEl = document.createElement('div');
        containerRef.current.innerHTML = '';
        containerRef.current.appendChild(mountEl);

        ytPlayerRef.current = new YT.Player(mountEl, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            rel: 0,
            modestbranding: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              setPlayerReady(true);
              event.target.setVolume(volumeRef.current);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const playing = event.data === YT.PlayerState.PLAYING;
              setIsPlaying(playing);
            },
            onError: (event) => {
              if (cancelled) return;
              setPlayerError(mapYouTubePlayerError(event.data));
              setPlayerReady(false);
            },
          },
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setPlayerError(err.message || 'Unable to load YouTube IFrame API.');
        }
      });

    return () => {
      cancelled = true;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore cleanup errors.
        }
        ytPlayerRef.current = null;
      }
    };
  }, [videoId]);

  const togglePlay = () => {
    const player = ytPlayerRef.current;
    if (!player || !playerReady) return false;
    if (isPlayingRef.current) {
      player.pauseVideo();
      onActionLog?.('YouTube Paused', `Video ${videoId}`);
    } else {
      player.playVideo();
      onActionLog?.('YouTube Playing', `Video ${videoId}`);
    }
    return true;
  };

  const seekBy = (deltaSeconds) => {
    const player = ytPlayerRef.current;
    if (!player || !playerReady) return false;
    const current = typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : 0;
    const duration = typeof player.getDuration === 'function' ? player.getDuration() : 0;
    const target = Math.max(
      0,
      duration > 0 ? Math.min(duration, current + deltaSeconds) : current + deltaSeconds
    );
    player.seekTo(target, true);
    onActionLog?.(
      deltaSeconds >= 0 ? 'Seek Forward' : 'Seek Backward',
      `${deltaSeconds >= 0 ? '+' : ''}${deltaSeconds}s (to ${Math.round(target)}s)`
    );
    return true;
  };

  const adjustVolume = (delta) => {
    const player = ytPlayerRef.current;
    if (!player || !playerReady) return false;
    const currentVol = typeof player.getVolume === 'function' ? player.getVolume() : volumeRef.current;
    const nextVol = Math.max(0, Math.min(100, currentVol + delta));
    if (typeof player.unMute === 'function' && nextVol > 0) {
      player.unMute();
    }
    player.setVolume(nextVol);
    setVolume(nextVol);
    onActionLog?.('Volume Adjusted', `Volume set to ${nextVol}%`);
    return true;
  };

  const toggleSubtitles = () => {
    const player = ytPlayerRef.current;
    if (!player || !playerReady) return false;

    const nextEnabled = !subtitlesRef.current;
    try {
      if (nextEnabled) {
        if (typeof player.loadModule === 'function') {
          player.loadModule('captions');
        }
        const tracks =
          typeof player.getOption === 'function'
            ? player.getOption('captions', 'tracklist')
            : null;
        if (Array.isArray(tracks) && tracks.length > 0) {
          player.setOption('captions', 'track', tracks[0]);
          setSubtitlesOn(true);
          setSubtitleStatus(`On (${tracks[0].languageCode || 'CC'})`);
          onActionLog?.('Subtitles Enabled', tracks[0].displayName || 'Captions active');
        } else {
          setSubtitlesOn(false);
          setSubtitleStatus('Unavailable for this video');
          onActionLog?.('Subtitles Unavailable', 'No caption tracks exposed by player');
        }
      } else {
        if (typeof player.setOption === 'function') {
          player.setOption('captions', 'track', {});
        }
        if (typeof player.unloadModule === 'function') {
          player.unloadModule('captions');
        }
        setSubtitlesOn(false);
        setSubtitleStatus('Off');
        onActionLog?.('Subtitles Disabled', 'Captions turned off');
      }
      return true;
    } catch {
      setSubtitleStatus('Unavailable');
      return false;
    }
  };

  useImperativeHandle(
    playerControlRef,
    () => ({
      togglePlay,
      seekForward: (sec = seekSeconds) => seekBy(Math.abs(sec)),
      seekBackward: (sec = seekSeconds) => seekBy(-Math.abs(sec)),
      volumeUp: (step = volumeStep) => adjustVolume(Math.abs(step)),
      volumeDown: (step = volumeStep) => adjustVolume(-Math.abs(step)),
      toggleSubtitles,
    }),
    [playerReady, videoId, seekSeconds, volumeStep]
  );

  const handleLoadSubmit = (e) => {
    e.preventDefault();
    const id = extractYouTubeVideoId(urlInput);
    if (!id) {
      setUrlError('Invalid YouTube URL. Paste a valid watch, youtu.be, shorts, or video ID.');
      return;
    }
    setUrlError(null);
    onChangeVideoId(id);
    onActionLog?.('Video Loaded', `YouTube ID: ${id}`);
  };

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Cooking Video Player</h2>
          <p className="text-xs text-slate-400">
            Control playback with gestures or manual buttons below
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {DEFAULT_SAMPLE_VIDEOS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setUrlInput(`https://www.youtube.com/watch?v=${sample.id}`);
                setUrlError(null);
                onChangeVideoId(sample.id);
              }}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                videoId === sample.id
                  ? 'border-accent/40 bg-accent-soft text-accent'
                  : 'border-border bg-elevated text-slate-300 hover:text-slate-100'
              }`}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleLoadSubmit} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Link2 className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste a YouTube cooking video URL..."
            className="w-full rounded-xl border border-border bg-canvas pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-accent"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-accent-hover transition-colors shrink-0"
        >
          Load Video
        </button>
      </form>

      {urlError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{urlError}</span>
        </div>
      )}

      {playerError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{playerError}</span>
        </div>
      )}

      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-canvas">
        {videoId ? (
          <div ref={containerRef} className="h-full w-full" />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center">
            <Youtube className="h-8 w-8 text-slate-500 mb-2" />
            <p className="text-sm font-medium text-slate-200">No cooking video loaded</p>
            <p className="mt-1 text-xs text-slate-400">
              Paste a YouTube URL above or select a sample recipe video.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!playerReady}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-slate-100 hover:border-accent/50 transition-colors disabled:opacity-40"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => seekBy(-seekSeconds)}
            disabled={!playerReady}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-accent/50 transition-colors disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            -{seekSeconds}s
          </button>

          <button
            type="button"
            onClick={() => seekBy(seekSeconds)}
            disabled={!playerReady}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-accent/50 transition-colors disabled:opacity-40"
          >
            <RotateCw className="h-3.5 w-3.5" />
            +{seekSeconds}s
          </button>

          <button
            type="button"
            onClick={() => adjustVolume(-volumeStep)}
            disabled={!playerReady}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-accent/50 transition-colors disabled:opacity-40"
            title="Decrease Volume"
          >
            <VolumeX className="h-3.5 w-3.5" />
            Vol -
          </button>

          <button
            type="button"
            onClick={() => adjustVolume(volumeStep)}
            disabled={!playerReady}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-accent/50 transition-colors disabled:opacity-40"
            title="Increase Volume"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Vol +
          </button>

          <button
            type="button"
            onClick={toggleSubtitles}
            disabled={!playerReady}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 ${
              subtitlesOn
                ? 'border-accent/40 bg-accent-soft text-accent'
                : 'border-border bg-elevated text-slate-200 hover:border-accent/50'
            }`}
          >
            <Captions className="h-3.5 w-3.5" />
            Subtitles
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span>
            Volume: <strong className="text-slate-200">{volume}%</strong>
          </span>
          <span>
            Captions: <strong className="text-slate-200">{subtitleStatus}</strong>
          </span>
        </div>
      </div>
    </section>
  );
}
