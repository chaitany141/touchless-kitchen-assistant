import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, RotateCcw, Save } from 'lucide-react';

export default function Settings({
  settings,
  loading,
  loadError,
  onRetryLoad,
  onSaveSettings,
  saving,
}) {
  const [form, setForm] = useState(settings);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  if (!form) {
    if (loadError && !loading) {
      return (
        <div className="max-w-3xl rounded-2xl border border-rose-500/30 bg-surface p-6 space-y-3">
          <div className="flex items-start gap-2.5 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-rose-200">
                Unable to load settings from backend
              </p>
              <p className="mt-1 text-rose-300/90">{loadError}</p>
            </div>
          </div>
          {onRetryLoad && (
            <button
              type="button"
              onClick={onRetryLoad}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-accent/50 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="max-w-3xl rounded-2xl border border-border bg-surface p-6 flex items-center gap-2.5 text-xs text-slate-300">
        <Loader2 className="h-4 w-4 text-accent animate-spin shrink-0" />
        <span>Loading gesture configuration from backend...</span>
      </div>
    );
  }

  const updateField = (key, value) => {
    setSavedNotice(false);
    setError(null);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await onSaveSettings(form);
      setSavedNotice(true);
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    }
  };

  const handleResetDefaults = async () => {
    const defaults = {
      confidence_threshold: 0.72,
      cooldown_ms: 1200,
      stability_frames: 3,
      swipe_velocity_threshold: 0.14,
      volume_step: 10,
      seek_seconds: 10,
      frame_skip: 1,
      mirror_camera: true,
      show_landmarks: true,
    };
    setForm(defaults);
    try {
      await onSaveSettings(defaults);
      setSavedNotice(true);
    } catch (err) {
      setError(err.message || 'Failed to reset settings.');
    }
  };

  return (
    <section className="max-w-3xl rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Assistant Settings</h2>
          <p className="text-xs text-slate-400">
            Configure gesture thresholds, cooldowns, and camera overlay behavior
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-slate-100 transition-colors disabled:opacity-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          Configuration saved to FastAPI backend.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block rounded-xl border border-border bg-elevated/50 p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-200">Confidence Threshold</span>
              <span className="text-accent font-semibold">
                {Math.round(form.confidence_threshold * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.3"
              max="0.95"
              step="0.01"
              value={form.confidence_threshold}
              onChange={(e) => updateField('confidence_threshold', parseFloat(e.target.value))}
              className="w-full accent-teal-500"
            />
          </label>

          <label className="block rounded-xl border border-border bg-elevated/50 p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-200">Command Cooldown</span>
              <span className="text-accent font-semibold">{form.cooldown_ms} ms</span>
            </div>
            <input
              type="range"
              min="200"
              max="4000"
              step="100"
              value={form.cooldown_ms}
              onChange={(e) => updateField('cooldown_ms', parseInt(e.target.value, 10))}
              className="w-full accent-teal-500"
            />
          </label>

          <label className="block rounded-xl border border-border bg-elevated/50 p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-200">Stability Frames</span>
              <span className="text-accent font-semibold">{form.stability_frames} frames</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={form.stability_frames}
              onChange={(e) => updateField('stability_frames', parseInt(e.target.value, 10))}
              className="w-full accent-teal-500"
            />
          </label>

          <label className="block rounded-xl border border-border bg-elevated/50 p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-200">Swipe Threshold</span>
              <span className="text-accent font-semibold">
                {form.swipe_velocity_threshold.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.4"
              step="0.01"
              value={form.swipe_velocity_threshold}
              onChange={(e) =>
                updateField('swipe_velocity_threshold', parseFloat(e.target.value))
              }
              className="w-full accent-teal-500"
            />
          </label>

          <label className="block rounded-xl border border-border bg-elevated/50 p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-200">Volume Step</span>
              <span className="text-accent font-semibold">{form.volume_step}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="25"
              step="5"
              value={form.volume_step}
              onChange={(e) => updateField('volume_step', parseInt(e.target.value, 10))}
              className="w-full accent-teal-500"
            />
          </label>

          <label className="block rounded-xl border border-border bg-elevated/50 p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-200">Seek Step</span>
              <span className="text-accent font-semibold">{form.seek_seconds} sec</span>
            </div>
            <input
              type="range"
              min="5"
              max="30"
              step="5"
              value={form.seek_seconds}
              onChange={(e) => updateField('seek_seconds', parseInt(e.target.value, 10))}
              className="w-full accent-teal-500"
            />
          </label>

          <label className="block rounded-xl border border-border bg-elevated/50 p-4 space-y-2 sm:col-span-2">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-200">
                Frame Skip (Performance Optimization)
              </span>
              <span className="text-accent font-semibold">
                Every {form.frame_skip} {form.frame_skip === 1 ? 'frame' : 'frames'}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={form.frame_skip}
              onChange={(e) => updateField('frame_skip', parseInt(e.target.value, 10))}
              className="w-full accent-teal-500"
            />
            <p className="text-[11px] text-slate-400">
              Increase frame skip on lower-powered devices to keep the UI smooth.
            </p>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-accent-hover transition-colors disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </section>
  );
}
