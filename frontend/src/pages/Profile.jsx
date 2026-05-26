import { useEffect, useState } from 'react';
import { Mail, Calendar, History as HistoryIcon, MapPin } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.jsx';
import { apiHistory } from '../api/client.js';
import Loader, { ErrorState } from '../components/Loader.jsx';
import { fmtINR, initials } from '../utils/format.js';

export default function Profile() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiHistory(50).then(setItems).catch((e) => setError(e.userMessage));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="card mb-8 flex flex-col items-center gap-5 sm:flex-row">
        <div className="grid h-20 w-20 place-items-center rounded-2xl bg-brand-gradient text-2xl font-bold text-white shadow-glow">
          {initials(user?.name)}
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            {user?.name}
          </h1>
          <div className="mt-1.5 flex flex-col flex-wrap items-center justify-start gap-x-5 gap-y-1 text-sm text-slate-600 sm:flex-row">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-4 w-4 text-brand-600" /> {user?.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-brand-600" />
              Joined {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
            </span>
          </div>
        </div>
      </header>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <HistoryIcon className="h-5 w-5 text-brand-600" />
          <h2 className="font-display text-xl font-bold text-slate-900">
            Prediction history
          </h2>
          {items && (
            <span className="chip-brand ml-2">{items.length} entries</span>
          )}
        </div>

        {!items && !error && <Loader label="Loading your history…" />}
        {error && <ErrorState message={error} />}
        {items && items.length === 0 && (
          <div className="card text-center text-slate-600">
            You haven't made any predictions yet. Head to the Predict page to make your first one.
          </div>
        )}

        {items && items.length > 0 && (
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3 text-left">When</th>
                    <th className="px-5 py-3 text-left">Location</th>
                    <th className="px-5 py-3 text-right">Area</th>
                    <th className="px-5 py-3 text-right">BHK</th>
                    <th className="px-5 py-3 text-right">Bath</th>
                    <th className="px-5 py-3 text-right">Predicted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3 text-slate-500">
                        {new Date(row.created_at).toLocaleString()}
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-brand-600" />
                          {row.location}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">{row.area_sqft.toLocaleString()} sqft</td>
                      <td className="px-5 py-3 text-right">{row.bedrooms}</td>
                      <td className="px-5 py-3 text-right">{row.bathrooms}</td>
                      <td className="px-5 py-3 text-right font-bold text-slate-900">
                        {fmtINR(row.predicted_price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
