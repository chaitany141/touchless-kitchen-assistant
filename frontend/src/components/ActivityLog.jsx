import { Clock, Trash2 } from 'lucide-react';

export default function ActivityLog({ logs = [], onClear, compact = false }) {
  const visibleLogs = compact ? logs.slice(0, 6) : logs;

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Activity Log</h2>
          <p className="text-xs text-slate-400">
            Recent system events, gestures, and dispatched actions
          </p>
        </div>

        {logs.length > 0 && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-slate-100 hover:border-accent/40 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      {visibleLogs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-elevated/30 py-8 px-4 text-center">
          <Clock className="h-5 w-5 text-slate-500 mx-auto mb-2" />
          <p className="text-xs font-medium text-slate-300">No activity recorded yet</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Start the assistant or interact with controls to see timestamped events.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {visibleLogs.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border bg-elevated/50 px-3.5 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="font-medium text-slate-100 truncate">{entry.title}</p>
                {entry.detail && (
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">{entry.detail}</p>
                )}
              </div>
              <span className="text-[11px] text-slate-500 shrink-0 tabular-nums">
                {entry.timestamp}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
