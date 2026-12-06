import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, RotateCcw, Save } from 'lucide-react';

function SettingRangeRow({
  id,
  label,
  description,
  valueLabel,
  min,
  max,
  step,
  value,
  onChange,
}) {
  return (
    <div className="py-3.5 first:pt-0 last:pb-0 space-y-2">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <label htmlFor={id} className="text-[13px] font-medium text-zinc-200">
            {label}
          </label>
          {description && (
            <p className="text-[11px] text-zinc-500 mt-0.5">{description}</p>
          )}
        </div>
        <span className="font-mono text-[12px] font-medium text-accent-text tabular-nums shrink-0">
          {valueLabel}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        className="studio-range"
      />
    </div>
  );
}

function SettingToggleRow({ id, label, description, checked, onToggle }) {
  return (
    <div className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
      <div>
        <label htmlFor={id} className="text-[13px] font-medium text-zinc-200 cursor-pointer">
          {label}
        </label>
        {description && (
          <p className="text-[11px] text-zinc-500 mt-0.5">{description}</p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border px-[1px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
          checked
            ? 'bg-accent border-accent'
            : 'bg-elevated border-border-strong'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-zinc-50 shadow-sm transition-transform duration-150 ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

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
        <div className="max-w-3xl panel border-rose-500/30 p-6 space-y-3">
          <div className="flex items-start gap-2.5 text-[12px] text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
            <div>
              <p className="font-semibold text-rose-100">
                Unable to load settings from backend
              </p>
              <p className="mt-1 text-rose-300/90">{loadError}</p>
            </div>
          </div>
          {onRetryLoad && (
            <button
              type="button"
              onClick={onRetryLoad}
              className="btn-secondary px-3 py-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="max-w-3xl panel p-6 flex items-center gap-2.5 text-[12px] text-zinc-300">
        <Loader2 className="h-4 w-4 text-accent-text animate-spin shrink-0" />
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
    <section className="max-w-3xl panel overflow-hidden">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Assistant Settings</h2>
          <p className="panel-subtitle">
            Configure gesture thresholds, cooldowns, and camera overlay behavior
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          disabled={saving}
          className="btn-secondary px-3 py-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="p-5 space-y-6">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-[12px] text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {savedNotice && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-[12px] text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Configuration saved to FastAPI backend.</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-6 border-b border-border">
            <div className="md:col-span-4">
              <h3 className="text-[13px] font-semibold text-zinc-100">
                Recognition Sensitivity
              </h3>
              <p className="text-[12px] text-zinc-500 mt-1 leading-relaxed">
                Control how strictly gestures are validated before triggering actions.
              </p>
            </div>
            <div className="md:col-span-8 divide-y divide-border">
              <SettingRangeRow
                id="confidence-threshold"
                label="Confidence Threshold"
                description="Minimum recognition confidence required to accept a gesture."
                valueLabel={`${Math.round(form.confidence_threshold * 100)}%`}
                min="0.3"
                max="0.95"
                step="0.01"
                value={form.confidence_threshold}
                onChange={(e) => updateField('confidence_threshold', parseFloat(e.target.value))}
              />
              <SettingRangeRow
                id="command-cooldown"
                label="Command Cooldown"
                description="Minimum delay between consecutive triggered commands."
                valueLabel={`${form.cooldown_ms} ms`}
                min="200"
                max="4000"
                step="100"
                value={form.cooldown_ms}
                onChange={(e) => updateField('cooldown_ms', parseInt(e.target.value, 10))}
              />
              <SettingRangeRow
                id="stability-frames"
                label="Stability Frames"
                description="Consecutive frames a static gesture must persist before firing."
                valueLabel={`${form.stability_frames} frames`}
                min="1"
                max="10"
                step="1"
                value={form.stability_frames}
                onChange={(e) => updateField('stability_frames', parseInt(e.target.value, 10))}
              />
              <SettingRangeRow
                id="swipe-threshold"
                label="Swipe Threshold"
                description="Normalized horizontal displacement required for swipe gestures."
                valueLabel={form.swipe_velocity_threshold.toFixed(2)}
                min="0.05"
                max="0.4"
                step="0.01"
                value={form.swipe_velocity_threshold}
                onChange={(e) =>
                  updateField('swipe_velocity_threshold', parseFloat(e.target.value))
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-6 border-b border-border">
            <div className="md:col-span-4">
              <h3 className="text-[13px] font-semibold text-zinc-100">
                Media Playback Steps
              </h3>
              <p className="text-[12px] text-zinc-500 mt-1 leading-relaxed">
                Adjust how far video seeks and volume change per gesture.
              </p>
            </div>
            <div className="md:col-span-8 divide-y divide-border">
              <SettingRangeRow
                id="volume-step"
                label="Volume Step"
                valueLabel={`${form.volume_step}%`}
                min="5"
                max="25"
                step="5"
                value={form.volume_step}
                onChange={(e) => updateField('volume_step', parseInt(e.target.value, 10))}
              />
              <SettingRangeRow
                id="seek-seconds"
                label="Seek Step"
                valueLabel={`${form.seek_seconds} sec`}
                min="5"
                max="30"
                step="5"
                value={form.seek_seconds}
                onChange={(e) => updateField('seek_seconds', parseInt(e.target.value, 10))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <h3 className="text-[13px] font-semibold text-zinc-100">
                Performance &amp; Display
              </h3>
              <p className="text-[12px] text-zinc-500 mt-1 leading-relaxed">
                Optimize frame processing and camera preview overlay defaults.
              </p>
            </div>
            <div className="md:col-span-8 divide-y divide-border">
              <SettingRangeRow
                id="frame-skip"
                label="Frame Skip"
                description="Increase frame skip on lower-powered devices to keep the UI smooth."
                valueLabel={`Every ${form.frame_skip} ${form.frame_skip === 1 ? 'frame' : 'frames'}`}
                min="1"
                max="5"
                step="1"
                value={form.frame_skip}
                onChange={(e) => updateField('frame_skip', parseInt(e.target.value, 10))}
              />
              <SettingToggleRow
                id="mirror-camera"
                label="Mirror Camera Preview"
                description="Flip webcam video horizontally like a natural mirror."
                checked={Boolean(form.mirror_camera)}
                onToggle={() => updateField('mirror_camera', !form.mirror_camera)}
              />
              <SettingToggleRow
                id="show-landmarks"
                label="Show Hand Landmarks"
                description="Draw 21-point hand skeleton overlay on the live feed."
                checked={Boolean(form.show_landmarks)}
                onToggle={() => updateField('show_landmarks', !form.show_landmarks)}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-border bg-canvas/50">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary px-4 py-2"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </section>
  );
}
