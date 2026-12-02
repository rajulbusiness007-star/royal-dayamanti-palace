import React, { useState } from 'react';
import { Globe, Search } from 'lucide-react';

interface GroundedSource {
  uri: string;
  title: string;
}

export const DestinationSearchBox: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [sources, setSources] = useState<GroundedSource[]>([]);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (customQuery?: string) => {
    const q = (customQuery ?? query).trim();
    if (!q || loading) return;
    if (customQuery) setQuery(customQuery);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/destination-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not retrieve live search intelligence.');
        return;
      }
      setSummary(json.summary);
      setSources(json.sources || []);
    } catch {
      setError('Network error while querying live destination search.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#071B49]">
        <Globe className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
        <span>Live Destination Intelligence · Search Grounding</span>
      </div>
      <h2 className="text-2xl font-serif font-medium text-[#071B49]">
        Ask About Current Local Weather, Events & Transport
      </h2>
      <p className="text-xs text-[#292A32]/80">
        Query live Google Search citations so you can plan arrivals, evening dining, and cultural visits with up-to-date facts.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch();
        }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <label htmlFor="dest-search-input" className="sr-only">
          Destination travel question
        </label>
        <input
          id="dest-search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Current Damoh weather forecast, railway arrival, and local heritage tips"
          className="flex-1 h-11 px-4 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-full text-sm text-[#292A32]"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-11 px-6 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          <span>{loading ? 'Searching Web...' : 'Search Live Info'}</span>
        </button>
      </form>

      <div className="flex flex-wrap gap-2 text-xs">
        {[
          'Current local weather & sunset hours',
          'Best cultural museums & heritage sites',
          'Airport & railway transfer tips',
        ].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => runSearch(preset)}
            className="px-3 py-1.5 rounded-full bg-[#FFFDF8] border border-[#C99A42]/40 text-[#071B49] font-medium hover:border-[#C99A42] transition-colors cursor-pointer"
          >
            {preset}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-xs text-[#FFFFFF] bg-[#641927] rounded-xl p-3">
          {error}
        </p>
      )}

      {summary && (
        <div className="p-5 rounded-xl bg-[#FFFDF8] border border-[#C99A42]/35 space-y-3">
          <div className="text-sm text-[#292A32] leading-relaxed whitespace-pre-wrap">{summary}</div>
          {sources.length > 0 && (
            <div className="pt-3 border-t border-[#C99A42]/25">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#071B49] mb-1.5">
                Verified Search Sources
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                {sources.map((s) => (
                  <li key={s.uri}>
                    <a
                      href={s.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#071B49] underline hover:text-[#641927] truncate block"
                    >
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
