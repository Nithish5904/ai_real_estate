import { Link } from 'react-router-dom';

export default function Logo({ to = '/', size = 32, withWordmark = true }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 select-none">
      <div
        style={{ width: size, height: size }}
        className="relative grid place-items-center rounded-xl bg-brand-gradient shadow-glow"
      >
        <svg viewBox="0 0 64 64" className="h-[58%] w-[58%]" fill="white">
          <path d="M14 34 L32 18 L50 34 V48 H38 V38 H26 V48 H14 Z" />
        </svg>
      </div>
      {withWordmark && (
        <div className="leading-tight">
          <div className="font-display text-base font-extrabold tracking-tight text-slate-900">
            EstateIQ
          </div>
          <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">
            AI Valuations
          </div>
        </div>
      )}
    </Link>
  );
}
