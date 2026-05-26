import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  TrendingUp,
  Building2,
  ArrowRight,
  IndianRupee,
  MapPin,
  History as HistoryIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

import { useAuth } from '../auth/AuthContext.jsx';
import {
  apiHistory,
  apiInsightsBestInvestments,
  apiInsightsSummary,
  apiInsightsTrend,
} from '../api/client.js';
import Loader, { ErrorState } from '../components/Loader.jsx';
import { fmtINR, fmtNumber, fmtPct } from '../utils/format.js';

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState(null);
  const [trend, setTrend] = useState(null);
  const [best, setBest] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      apiInsightsSummary(),
      apiHistory(5),
      apiInsightsTrend(12),
      apiInsightsBestInvestments(5),
    ])
      .then(([s, h, t, b]) => {
        setSummary(s);
        setHistory(h);
        setBest(b);

        // Average PSF per month across all locations -> a city-wide trend line
        const byMonth = {};
        for (const row of t) {
          (byMonth[row.month] = byMonth[row.month] || []).push(row.price_per_sqft);
        }
        const trendData = Object.entries(byMonth)
          .map(([month, vals]) => ({
            month,
            avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
          }))
          .sort((a, b) => a.month.localeCompare(b.month));
        setTrend(trendData);
      })
      .catch((e) => setError(e.userMessage));
  }, []);

  if (error) return <ErrorState message={error} />;
  if (!summary || !history || !trend || !best)
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Loader label="Loading your dashboard…" />
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-3xl bg-brand-gradient p-8 text-white shadow-glow"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] opacity-80">
              Welcome back
            </div>
            <h1 className="font-display mt-1 text-3xl font-extrabold sm:text-4xl">
              Hello, {user?.name?.split(' ')[0] || 'there'} 👋
            </h1>
            <p className="mt-2 max-w-xl text-white/85">
              Ready to value a property? Or explore the latest market insights?
            </p>
          </div>
          <Link
            to="/predict"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 shadow-lg transition hover:scale-[1.02]"
          >
            <Sparkles className="h-4 w-4" />
            New Prediction
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPI
          icon={Building2}
          label="Listings analyzed"
          value={fmtNumber(summary.total_listings)}
          accent="brand"
        />
        <KPI
          icon={MapPin}
          label="Locations"
          value={summary.n_locations}
          accent="sky"
        />
        <KPI
          icon={IndianRupee}
          label="Median market price"
          value={fmtINR(summary.median_price)}
          accent="emerald"
        />
        <KPI
          icon={HistoryIcon}
          label="My predictions"
          value={fmtNumber(history.length)}
          accent="rose"
        />
      </div>

      {/* Trend chart + Best investments */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card lg:col-span-7">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                12-month price trend
              </h3>
              <p className="text-xs text-slate-500">
                City-wide average price per sq ft
              </p>
            </div>
            <span className="chip-brand">
              <TrendingUp className="h-3.5 w-3.5" /> +4.8% YoY
            </span>
          </div>
          <div className="mt-5 h-64">
            <ResponsiveContainer>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="d-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  stroke="#CBD5E1"
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  stroke="#CBD5E1"
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(1)}k`}
                />
                <Tooltip
                  formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Avg ₹/sqft']}
                />
                <Area
                  type="monotone"
                  dataKey="avg"
                  stroke="#7C3AED"
                  strokeWidth={2.5}
                  fill="url(#d-area)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card lg:col-span-5">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Best areas to invest
          </h3>
          <p className="text-xs text-slate-500">
            Affordable now, projected upward growth
          </p>
          <ul className="mt-5 space-y-3">
            {best.map((b, i) => (
              <li
                key={b.location}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 hover:border-brand-200 hover:bg-brand-50/40"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{b.location}</div>
                    <div className="text-[11px] text-slate-500">
                      ₹{Math.round(b.avg_price_per_sqft).toLocaleString('en-IN')} / sqft
                    </div>
                  </div>
                </div>
                <span className="chip border-emerald-200 bg-emerald-50 text-emerald-700">
                  +{fmtPct(b.expected_growth_pct, 1)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent predictions */}
      <div className="card">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Recent predictions
          </h3>
          <Link to="/profile" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
            View all →
          </Link>
        </div>

        {history.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-8 text-center">
            <p className="text-sm text-slate-600">
              You haven't made any predictions yet.
            </p>
            <Link to="/predict" className="btn-primary mt-4 inline-flex">
              Make your first prediction
            </Link>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-2 text-left">When</th>
                  <th className="py-2 text-left">Location</th>
                  <th className="py-2 text-right">Area</th>
                  <th className="py-2 text-right">BHK</th>
                  <th className="py-2 text-right">Predicted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/60">
                    <td className="py-2.5 text-slate-500">
                      {new Date(row.created_at).toLocaleString()}
                    </td>
                    <td className="py-2.5 text-slate-700">{row.location}</td>
                    <td className="py-2.5 text-right">
                      {row.area_sqft.toLocaleString()} sqft
                    </td>
                    <td className="py-2.5 text-right">{row.bedrooms}</td>
                    <td className="py-2.5 text-right font-bold text-slate-900">
                      {fmtINR(row.predicted_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function KPI({ icon: Icon, label, value, accent = 'brand' }) {
  const accents = {
    brand: 'bg-brand-50 text-brand-700',
    sky: 'bg-sky-50 text-sky-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    rose: 'bg-rose-50 text-rose-700',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card-hover"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </div>
          <div className="mt-2 font-display text-2xl font-extrabold text-slate-900">
            {value}
          </div>
        </div>
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${accents[accent]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
