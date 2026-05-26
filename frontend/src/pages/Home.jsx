import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  TrendingUp,
  Shield,
  Zap,
  ArrowRight,
  CheckCircle2,
  Building2,
  BarChart3,
  Brain,
  MapPin,
} from 'lucide-react';

const features = [
  {
    icon: Sparkles,
    title: 'AI-powered predictions',
    body: 'Random Forest model trained on thousands of property listings across 20+ locations.',
  },
  {
    icon: BarChart3,
    title: 'Market insights',
    body: 'Trend lines, location rankings, and "best to invest" recommendations at a glance.',
  },
  {
    icon: Shield,
    title: 'Secure auth',
    body: 'Bcrypt-hashed passwords, JWT sessions, and per-user prediction history.',
  },
  {
    icon: Zap,
    title: 'Instant valuations',
    body: 'Get a price estimate, confidence range, and price/sqft in under 200ms.',
  },
];

const steps = [
  { icon: Building2, title: 'Enter property details', body: 'Location, area, BHK, bathrooms.' },
  { icon: Brain, title: 'AI estimates value', body: 'Random Forest with location encoding.' },
  { icon: TrendingUp, title: 'Compare to market', body: 'Confidence range and price/sqft.' },
];

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-soft-gradient">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-7">
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="chip-brand"
            >
              <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-emerald-500" />
              Now powered by Random Forest · R² 0.97
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="font-display mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl"
            >
              Know what your property is{' '}
              <span className="gradient-text">really worth.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg"
            >
              EstateIQ predicts property prices across India in seconds — clean
              UI, transparent confidence ranges, and live market insights.
              Sign up free.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link to="/signup" className="btn-primary">
                Get started — free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/insights" className="btn-outline">
                Explore market trends
              </Link>
            </motion.div>

            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              {['No credit card', 'Predictions in 200ms', '20+ locations', 'Free forever'].map((t) => (
                <li key={t} className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Hero card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.18 }}
            className="lg:col-span-5"
          >
            <div className="relative">
              <div className="absolute -inset-3 rounded-3xl bg-mesh blur-2xl opacity-70" />
              <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="chip-brand">
                    <Sparkles className="h-3 w-3" /> AI Estimate
                  </span>
                  <span className="text-xs text-slate-500">Live</span>
                </div>
                <div className="mt-4">
                  <div className="text-xs uppercase tracking-widest text-slate-500">
                    Estimated value
                  </div>
                  <div className="mt-1 font-display text-4xl font-extrabold text-slate-900">
                    ₹1.42 <span className="text-slate-400">Cr</span>
                  </div>
                  <div className="mt-1 text-sm text-slate-500">
                    Range ₹1.28 Cr – ₹1.56 Cr · ₹11,800 / sqft
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  {[
                    { k: 'Location', v: 'Indiranagar, Bangalore', icon: MapPin },
                    { k: 'BHK', v: '3', icon: Building2 },
                    { k: 'Area', v: '1,200 sq ft', icon: TrendingUp },
                    { k: 'Bathrooms', v: '2', icon: Shield },
                  ].map(({ k, v, icon: Icon }) => (
                    <div key={k} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                        <Icon className="h-3 w-3" /> {k}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-slate-900">{v}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Below median</span>
                    <span>Above median</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-3/4 rounded-full bg-brand-gradient" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <div className="chip-brand mx-auto">Why EstateIQ</div>
          <h2 className="font-display mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Built for accuracy, designed for clarity.
          </h2>
          <p className="mt-3 text-slate-600">
            Everything you need to value, explore, and explain Indian residential property prices.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, body }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              className="card-hover"
            >
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-50/60 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="chip-brand mx-auto">How it works</div>
            <h2 className="font-display mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Three steps to a confident estimate.
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, body }, i) => (
              <div key={title} className="relative card-hover">
                <div className="absolute -top-3 left-6 rounded-full bg-brand-gradient px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Step {i + 1}
                </div>
                <div className="mt-1 grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-700">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="overflow-hidden rounded-3xl bg-brand-gradient p-10 text-center shadow-glow sm:p-16">
          <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
            Ready to value your property?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">
            Sign up in under 30 seconds. No card, no spam — just instant estimates.
          </p>
          <Link
            to="/signup"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 shadow-lg transition hover:scale-[1.02]"
          >
            Create free account <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
