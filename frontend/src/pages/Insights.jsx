import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Cell,
} from 'recharts';
import { TrendingUp, MapPin, IndianRupee, Sparkles, Trophy } from 'lucide-react';

import {
  apiInsightsBestInvestments,
  apiInsightsByBhk,
  apiInsightsByLocation,
  apiInsightsSummary,
  apiInsightsTrend,
} from '../api/client.js';
import Loader, { ErrorState } from '../components/Loader.jsx';
import { fmtINR, fmtNumber, fmtPct } from '../utils/format.js';

const SERIES_COLORS = ['#6366F1', '#8B5CF6', '#A855F7', '#EC4899', '#F59E0B', '#10B981'];

export default function Insights() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      apiInsightsSummary(),
      apiInsightsByLocation(10),
      apiInsightsByBhk(),
      apiInsightsTrend(12),
      apiInsightsBestInvestments(5),
    ])
      .then(([summary, byLocation, byBhk, trend, best]) => {
        setData({ summary, byLocation, byBhk, trend, best });
      })
      .catch((e) => setError(e.userMessage));
  }, []);

  const trendByTopLocations = useMemo(() => {
    if (!data) return null;
    const top = data.byLocation.slice(0, 5).map((x) => x.location);
    const months = Array.from(new Set(data.trend.map((r) => r.month))).sort();
    return months.map((m) => {
      const row = { month: m };
      for (const loc of top) {
        const hit = data.trend.find((r) => r.month === m && r.location === loc);
        row[loc] = hit ? Math.round(hit.price_per_sqft) : null;
      }
      return row;
    });
  }, [data]);

  if (error) return <div className="mx-auto max-w-7xl px-6 py-10"><ErrorState message={error} /></div>;
  if (!data)
    return (
      <div className="mx-auto max-w-7xl px-6 py-10">
        <Loader label="Loading market insights…" />
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <header>
        <div className="chip-brand">
          <Sparkles className="h-3.5 w-3.5" /> Market Insights
        </div>
        <h1 className="font-display mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          What's happening in the market
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Live aggregations across {data.summary.n_locations} locations
          and {fmtNumber(data.summary.total_listings)} listings.
        </p>
      </header>

      {/* KPI strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Mini icon={IndianRupee} label="Median price" value={fmtINR(data.summary.median_price)} />
        <Mini icon={TrendingUp} label="Avg price" value={fmtINR(data.summary.avg_price)} />
        <Mini
          icon={MapPin}
          label="Avg ₹/sqft"
          value={`₹${Math.round(data.summary.avg_price_per_sqft).toLocaleString('en-IN')}`}
        />
        <Mini icon={Trophy} label="Locations tracked" value={data.summary.n_locations} />
      </div>

      {/* By location */}
      <div className="card">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Median price by location
            </h3>
            <p className="text-xs text-slate-500">Top 10 locations, descending.</p>
          </div>
        </div>
        <div className="mt-5 h-80">
          <ResponsiveContainer>
            <BarChart data={data.byLocation} margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
              <defs>
                <linearGradient id="grad-bar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity={0.85} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="location"
                tick={{ fill: '#64748B', fontSize: 10 }}
                stroke="#CBD5E1"
                interval={0}
                angle={-25}
                textAnchor="end"
                height={70}
              />
              <YAxis
                tick={{ fill: '#64748B', fontSize: 11 }}
                stroke="#CBD5E1"
                tickFormatter={(v) => (v >= 1e7 ? `₹${(v / 1e7).toFixed(1)}Cr` : `₹${(v / 1e5).toFixed(0)}L`)}
              />
              <Tooltip formatter={(v) => fmtINR(v)} />
              <Bar dataKey="median_price" radius={[6, 6, 0, 0]} fill="url(#grad-bar)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Trend lines + best investments */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card lg:col-span-7">
          <h3 className="font-display text-lg font-bold text-slate-900">
            12-month trend — top 5 locations
          </h3>
          <p className="text-xs text-slate-500">
            Price per sq ft over the last 12 months
          </p>
          <div className="mt-5 h-80">
            <ResponsiveContainer>
              <LineChart data={trendByTopLocations}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 11 }} stroke="#CBD5E1" />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  stroke="#CBD5E1"
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(1)}k`}
                />
                <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {data.byLocation.slice(0, 5).map((r, i) => (
                  <Line
                    key={r.location}
                    type="monotone"
                    dataKey={r.location}
                    stroke={SERIES_COLORS[i % SERIES_COLORS.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card lg:col-span-5">
          <h3 className="font-display text-lg font-bold text-slate-900">
            🏆 Best to invest
          </h3>
          <p className="text-xs text-slate-500">
            Affordable now with strong projected growth
          </p>
          <ul className="mt-5 space-y-3">
            {data.best.map((b, i) => (
              <li
                key={b.location}
                className="rounded-xl border border-slate-200 p-3.5 transition hover:border-brand-200 hover:bg-brand-50/40"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-gradient text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{b.location}</div>
                      <div className="text-[11px] text-slate-500">
                        {fmtNumber(b.listings)} listings analyzed
                      </div>
                    </div>
                  </div>
                  <span className="chip border-emerald-200 bg-emerald-50 text-emerald-700">
                    +{fmtPct(b.expected_growth_pct, 1)}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>Avg ₹/sqft</span>
                  <span className="font-bold text-slate-900">
                    ₹{Math.round(b.avg_price_per_sqft).toLocaleString('en-IN')}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* By BHK */}
      <div className="card">
        <h3 className="font-display text-lg font-bold text-slate-900">
          Median price by configuration (BHK)
        </h3>
        <p className="text-xs text-slate-500">How price scales with number of bedrooms</p>
        <div className="mt-5 h-72">
          <ResponsiveContainer>
            <AreaChart data={data.byBhk}>
              <defs>
                <linearGradient id="b-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A855F7" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#A855F7" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="bedrooms"
                tickFormatter={(v) => `${v} BHK`}
                tick={{ fill: '#64748B', fontSize: 11 }}
                stroke="#CBD5E1"
              />
              <YAxis
                tick={{ fill: '#64748B', fontSize: 11 }}
                stroke="#CBD5E1"
                tickFormatter={(v) => (v >= 1e7 ? `₹${(v / 1e7).toFixed(1)}Cr` : `₹${(v / 1e5).toFixed(0)}L`)}
              />
              <Tooltip
                formatter={(v) => fmtINR(v)}
                labelFormatter={(v) => `${v} BHK`}
              />
              <Area
                type="monotone"
                dataKey="median_price"
                stroke="#A855F7"
                strokeWidth={2.5}
                fill="url(#b-area)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Mini({ icon: Icon, label, value }) {
  return (
    <div className="card-hover">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </div>
          <div className="mt-2 font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
            {value}
          </div>
        </div>
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
