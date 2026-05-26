import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  AlertCircle,
  MapPin,
  Building2,
  Bath,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';

import { apiLocations, apiPredict } from '../api/client.js';
import { Spinner } from '../components/Loader.jsx';
import { fmtINR, fmtINRPlain, fmtNumber } from '../utils/format.js';

export default function Predict() {
  const [locations, setLocations] = useState([]);
  const [loadingLoc, setLoadingLoc] = useState(true);

  const [form, setForm] = useState({
    location: '',
    area_sqft: 1200,
    bedrooms: 3,
    bathrooms: 2,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    apiLocations()
      .then((locs) => {
        setLocations(locs);
        setForm((f) => ({ ...f, location: locs[0] || '' }));
      })
      .catch((e) => setError(e.userMessage))
      .finally(() => setLoadingLoc(false));
  }, []);

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const reset = () => {
    setResult(null);
    setError(null);
    setForm({ location: locations[0] || '', area_sqft: 1200, bedrooms: 3, bathrooms: 2 });
  };

  const submit = async (e) => {
    e?.preventDefault();
    if (!form.location) return setError('Please choose a location.');
    setError(null);
    setSubmitting(true);
    try {
      const r = await apiPredict(form);
      setResult(r);
    } catch (err) {
      setError(err.userMessage || 'Prediction failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <div className="chip-brand">
          <Sparkles className="h-3.5 w-3.5" /> AI Property Valuation
        </div>
        <h1 className="font-display mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Predict your property's value
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Enter the property details and our model will estimate a fair market
          price along with a confidence range.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* ---------- Form ---------- */}
        <form onSubmit={submit} className="card lg:col-span-7">
          <div className="space-y-5">
            <div>
              <label className="label">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-brand-600" /> Location
                </span>
              </label>
              <select
                className="input"
                value={form.location}
                onChange={(e) => update('location', e.target.value)}
                disabled={loadingLoc}
              >
                {loadingLoc && <option>Loading locations…</option>}
                {!loadingLoc && locations.length === 0 && (
                  <option value="">No locations available</option>
                )}
                {locations.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="label !mb-0">Area (sq ft)</label>
                <span className="text-sm font-semibold text-slate-900">
                  {fmtNumber(form.area_sqft)} sqft
                </span>
              </div>
              <input
                type="range"
                min={300}
                max={5000}
                step={10}
                value={form.area_sqft}
                onChange={(e) => update('area_sqft', parseInt(e.target.value))}
                className="mt-2"
              />
              <input
                type="number"
                min={300}
                max={5000}
                value={form.area_sqft}
                onChange={(e) =>
                  update('area_sqft', Math.max(300, Math.min(5000, parseInt(e.target.value) || 0)))
                }
                className="input mt-2"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Counter
                label={<span className="inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5 text-brand-600" /> Bedrooms (BHK)</span>}
                value={form.bedrooms}
                onChange={(v) => update('bedrooms', v)}
                min={1}
                max={6}
              />
              <Counter
                label={<span className="inline-flex items-center gap-1.5"><Bath className="h-3.5 w-3.5 text-brand-600" /> Bathrooms</span>}
                value={form.bathrooms}
                onChange={(v) => update('bathrooms', v)}
                min={1}
                max={6}
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={reset}
                className="btn-ghost text-sm"
                disabled={submitting}
              >
                <RefreshCw className="h-3.5 w-3.5" /> Reset
              </button>
              <button type="submit" className="btn-primary" disabled={submitting || loadingLoc}>
                {submitting ? (
                  <>
                    <Spinner /> Predicting…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Predict Price
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* ---------- Result ---------- */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="card text-center"
              >
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-gradient text-white shadow-glow">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                  Your estimate appears here
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Fill out the property details and click <strong>Predict Price</strong>.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={result.predicted_price}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="overflow-hidden rounded-3xl bg-brand-gradient p-7 text-white shadow-glow"
              >
                <div className="text-xs uppercase tracking-widest text-white/80">
                  Estimated value
                </div>
                <div className="mt-2 font-display text-5xl font-extrabold">
                  {fmtINR(result.predicted_price)}
                </div>
                <div className="mt-1 text-xs text-white/70">
                  {fmtINRPlain(result.predicted_price)}
                </div>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Range {fmtINR(result.price_low)} – {fmtINR(result.price_high)}
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                  <Stat label="Price / sqft" value={`₹${Math.round(result.price_per_sqft).toLocaleString('en-IN')}`} />
                  <Stat label="Total area" value={`${result.area_sqft} sqft`} />
                  <Stat label="Configuration" value={`${result.bedrooms} BHK · ${result.bathrooms} bath`} />
                  <Stat label="Location" value={result.location} truncate />
                </div>

                <div className="mt-6 rounded-xl bg-white/10 p-3 text-[11px] text-white/85 backdrop-blur">
                  This is a model-based estimate, not a guaranteed valuation.
                  Actual prices vary based on factors not captured by the model
                  (interior quality, amenities, exact micro-location, etc.).
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Counter({ label, value, onChange, min, max }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          className="grid h-11 w-11 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 disabled:opacity-40"
          disabled={value <= min}
          aria-label="Decrease"
        >
          −
        </button>
        <div className="text-base font-bold text-slate-900">{value}</div>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          className="grid h-11 w-11 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 disabled:opacity-40"
          disabled={value >= max}
          aria-label="Increase"
        >
          +
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, truncate }) {
  return (
    <div className="rounded-xl bg-white/10 p-3 backdrop-blur">
      <div className="text-[10px] uppercase tracking-wider text-white/70">
        {label}
      </div>
      <div className={`mt-1 text-sm font-bold ${truncate ? 'truncate' : ''}`}>
        {value}
      </div>
    </div>
  );
}
