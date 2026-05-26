import { Mail, MapPin, Phone, Github } from 'lucide-react';
import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-slate-600">
            AI-powered property valuations for the Indian real estate market —
            instant, transparent, and free to try.
          </p>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Product
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><a href="/predict" className="hover:text-brand-700">Price Prediction</a></li>
            <li><a href="/insights" className="hover:text-brand-700">Market Insights</a></li>
            <li><a href="/dashboard" className="hover:text-brand-700">Dashboard</a></li>
            <li>
              <a href="/api/docs" target="_blank" rel="noreferrer" className="hover:text-brand-700">
                API Documentation
              </a>
            </li>
          </ul>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Company
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><a href="/" className="hover:text-brand-700">About</a></li>
            <li><a href="/" className="hover:text-brand-700">Privacy</a></li>
            <li><a href="/" className="hover:text-brand-700">Terms</a></li>
          </ul>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Contact
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-brand-600" /> hello@estateiq.app
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-brand-600" /> +91 80 1234 5678
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand-600" /> Bangalore, India
            </li>
            <li className="flex items-center gap-2">
              <Github className="h-4 w-4 text-brand-600" />
              <a
                href="https://github.com/Nithish5904/ai_real_estate"
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-700"
              >
                Source on GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} EstateIQ. AI predictions are model-based
        estimates, not financial advice.
      </div>
    </footer>
  );
}
