import { Clock, Trash2 } from 'lucide-react';

export default function ActivityLog({ logs = [], onClear, compact = false }) {
  const visibleLogs = compact ? logs.slice(0, 6) : logs;

  return (
    <section className="panel overflow-hidden">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Activity Log</h2>
          <p className="panel-subtitle">
            Recent system events, gestures, and dispatched actions
          </p>
        </div>

        {logs.length > 0 && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="btn-ghost px-2.5 py-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      {visibleLogs.length === 0 ? (
        <div className="py-10 px-5 text-center">
          <div className="h-9 w-9 rounded-lg bg-elevated border border-border flex items-center justify-center text-zinc-500 mx-auto mb-2.5">
            <Clock className="h-4 w-4" />
          </div>
          <p className="text-[13px] font-medium text-zinc-300">No activity recorded yet</p>
          <p className="text-[12px] text-zinc-500 mt-1 max-w-xs mx-auto">
            Start the assistant or interact with controls to see timestamped events.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {visibleLogs.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start justify-between gap-3 px-5 py-2.5 hover:bg-elevated/35 transition-colors"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <span
                  className="mt-1.5 h-1.5 w-1.5 rounded-full bg-accent/80 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-zinc-100 truncate">{entry.title}</p>
                  {entry.detail && (
                    <p className="text-[11px] text-zinc-400 mt-0.5 truncate">{entry.detail}</p>
                  )}
                </div>
              </div>
              <span className="font-mono text-[11px] text-zinc-500 shrink-0 tabular-nums pt-0.5">
                {entry.timestamp}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
