import React, { useEffect, useState } from 'react';
import { LogOut, UserCheck } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { useHotel } from '../context/HotelContext';
import { ReservationRecord } from '../types/hotel';

export const GuestPortalPage: React.FC = () => {
  const { guestToken, guestUser, setGuestSession, navigate } = useHotel();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);

  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [preferences, setPreferences] = useState('');
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [editConsent, setEditConsent] = useState(false);

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!guestToken) return;
    fetch('/api/guest/me', {
      headers: { Authorization: `Bearer ${guestToken}` },
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.guest) {
          setGuestSession(guestToken, json.guest);
          setEditName(json.guest.fullName || '');
          setEditPhone(json.guest.phone || '');
          setEditCountry(json.guest.country || '');
          setPreferences(json.guest.preferences || '');
          setEditConsent(Boolean(json.guest.marketingConsent));
          setReservations(json.reservations || []);
        }
      })
      .catch(() => {});
  }, [guestToken, setGuestSession]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (mode === 'reset') {
      const res = await fetch('/api/guest/reset-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) setError(json.error);
      else setMessage(json.message);
      return;
    }

    const endpoint = mode === 'login' ? '/api/guest/login' : '/api/guest/register';
    const payload =
      mode === 'login'
        ? { email, password }
        : { fullName, email, password, phone, country, marketingConsent };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || 'Authentication failed.');
      return;
    }
    setGuestSession(json.token, json.guest);
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestToken) return;
    setError(null);
    setMessage(null);
    const res = await fetch('/api/guest/me', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${guestToken}`,
      },
      body: JSON.stringify({
        fullName: editName,
        phone: editPhone,
        country: editCountry,
        preferences,
        marketingConsent: editConsent,
      }),
    });
    const json = await res.json();
    if (!res.ok) setError(json.error || 'Update failed.');
    else {
      setGuestSession(guestToken, json.guest);
      setMessage('Guest preferences and profile saved.');
    }
  };

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Guest Account"
        title="Guest Portal & Stay Preferences"
        subtitle="Access upcoming reservation requests, manage personal preferences, and update communication consent."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Guest Portal' }]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!guestToken || !guestUser ? (
          <div className="max-w-md mx-auto bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
            <div className="flex gap-2 border-b border-[#C99A42]/25 pb-3 text-xs font-semibold">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(null); setMessage(null); }}
                className={`px-3 py-1.5 rounded-full cursor-pointer transition-colors ${mode === 'login' ? 'bg-[#071B49] text-[#FFFFFF]' : 'text-[#292A32]/80 hover:text-[#071B49]'}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(null); setMessage(null); }}
                className={`px-3 py-1.5 rounded-full cursor-pointer transition-colors ${mode === 'register' ? 'bg-[#071B49] text-[#FFFFFF]' : 'text-[#292A32]/80 hover:text-[#071B49]'}`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => { setMode('reset'); setError(null); setMessage(null); }}
                className={`px-3 py-1.5 rounded-full cursor-pointer transition-colors ${mode === 'reset' ? 'bg-[#071B49] text-[#FFFFFF]' : 'text-[#292A32]/80 hover:text-[#071B49]'}`}
              >
                Reset Password
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#071B49] mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                />
              </div>

              {mode !== 'reset' && (
                <div>
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">Password (min 8 characters) *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                  />
                </div>
              )}

              {mode === 'register' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#071B49] mb-1">Phone</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full h-11 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#071B49] mb-1">Country</label>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full h-11 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                      />
                    </div>
                  </div>
                  <label className="flex items-start gap-2 text-xs text-[#292A32]/85">
                    <input
                      type="checkbox"
                      checked={marketingConsent}
                      onChange={(e) => setMarketingConsent(e.target.checked)}
                      className="mt-0.5 accent-[#071B49]"
                    />
                    <span>Receive occasional seasonal offers and dispatches.</span>
                  </label>
                </>
              )}

              {error && <p role="alert" className="text-xs text-[#FFFFFF] bg-[#641927] px-3 py-2 rounded-lg">{error}</p>}
              {message && <p className="text-xs font-semibold text-[#071B49]">{message}</p>}

              <button
                type="submit"
                className="w-full h-11 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
              >
                {mode === 'login' ? 'Sign In to Guest Portal' : mode === 'register' ? 'Create Guest Account' : 'Request Password Reset'}
              </button>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <UserCheck className="w-5 h-5 text-[#C99A42]" aria-hidden="true" />
                  <div>
                    <h2 className="text-xl font-serif font-medium text-[#071B49]">{guestUser.fullName}</h2>
                    <p className="text-xs text-[#292A32]/80">{guestUser.email} · {guestUser.loyaltyTierLabel}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGuestSession(null, null)}
                  className="px-4 py-2 rounded-full bg-[#FFFDF8] border border-[#C99A42]/45 text-[#071B49] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#C99A42] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>

              <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-serif font-medium text-[#071B49]">Your Reservations</h3>
                  <button
                    type="button"
                    onClick={() => navigate('/book')}
                    className="text-xs font-semibold text-[#071B49] hover:text-[#641927] hover:underline cursor-pointer"
                  >
                    + New Stay Request
                  </button>
                </div>

                {reservations.length === 0 ? (
                  <p className="text-sm text-[#292A32]/80">No reservation requests linked to your account yet.</p>
                ) : (
                  <div className="space-y-3">
                    {reservations.map((r) => (
                      <div key={r.reference} className="p-4 rounded-xl bg-[#FFFDF8] border border-[#C99A42]/35 text-xs space-y-1">
                        <div className="flex justify-between font-semibold">
                          <span className="font-mono text-[#071B49]">{r.reference}</span>
                          <span className="text-[#C99A42]">{r.status}</span>
                        </div>
                        <p className="text-sm font-serif font-medium text-[#071B49]">{r.roomName}</p>
                        <p className="font-mono text-[#292A32]/75">{r.checkIn} → {r.checkOut} ({r.nights} nights)</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={handleProfileSave} className="lg:col-span-5 bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 space-y-4 shadow-sm">
              <h3 className="text-2xl font-serif font-medium text-[#071B49]">Stay Preferences & Consent</h3>
              <div>
                <label className="block text-xs font-semibold text-[#071B49] mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#071B49] mb-1">Phone</label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#071B49] mb-1">Country</label>
                <input
                  type="text"
                  value={editCountry}
                  onChange={(e) => setEditCountry(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#071B49] mb-1">Room & Dietary Preferences</label>
                <textarea
                  rows={3}
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  placeholder="Pillow type, quiet floor, allergies..."
                  className="w-full p-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                />
              </div>
              <label className="flex items-start gap-2 text-xs text-[#292A32]/85">
                <input
                  type="checkbox"
                  checked={editConsent}
                  onChange={(e) => setEditConsent(e.target.checked)}
                  className="mt-0.5 accent-[#071B49]"
                />
                <span>Opt in to hospitality & seasonal offers emails</span>
              </label>

              {message && <p className="text-xs font-semibold text-[#071B49]">{message}</p>}
              {error && <p className="text-xs text-[#FFFFFF] bg-[#641927] px-3 py-2 rounded-lg">{error}</p>}

              <button
                type="submit"
                className="w-full py-2.5 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
              >
                Save Preferences
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
