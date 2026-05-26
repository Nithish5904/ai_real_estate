export default function Loader({ label = 'Loading…', rows = 3 }) {
  return (
    <div className="card animate-fade-up">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600" />
        <span className="text-sm text-slate-600">{label}</span>
      </div>
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="shimmer h-3 rounded"
            style={{ width: `${85 - i * 12}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card border-rose-200 bg-rose-50/50">
      <div className="text-sm font-semibold text-rose-700">Something went wrong</div>
      <div className="mt-1 text-sm text-rose-700/80">{message}</div>
      {onRetry && (
        <button onClick={onRetry} className="btn-outline mt-4">
          Retry
        </button>
      )}
    </div>
  );
}

export function Spinner({ className = 'h-4 w-4' }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-white/40 border-t-white ${className}`}
    />
  );
}
