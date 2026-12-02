import React, { useEffect, useState } from 'react';
import { Lock, LogOut, Save, ShieldCheck } from 'lucide-react';
import { AdminSeoSettings } from '../components/AdminSeoSettings';
import { PageHeader } from '../components/PageHeader';
import { useHotel } from '../context/HotelContext';
import { HotelDatabaseState, InquiryRecord, NewsletterRecord, ReservationRecord } from '../types/hotel';

export const AdminDashboardPage: React.FC = () => {
  const { data, setHotelDataLocal, adminToken, setAdminToken } = useHotel();

  const [statusLoaded, setStatusLoaded] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<'overview' | 'brand' | 'rooms' | 'offers' | 'gallery' | 'reviews' | 'seo'>('overview');
  const [draft, setDraft] = useState<HotelDatabaseState>(data);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [newsletter, setNewsletter] = useState<NewsletterRecord[]>([]);
  const [guestsCount, setGuestsCount] = useState(0);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(data);
  }, [data]);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((json) => {
        setEnvConfigured(Boolean(json.envConfigured));
        setClaimed(Boolean(json.claimed));
      })
      .finally(() => setStatusLoaded(true));
  }, []);

  const loadOverview = async (token: string) => {
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Your staff session has expired. Please sign in again.');
        return;
      }
      if (!res.ok) return;
      const json = await res.json();
      setReservations(json.reservations || []);
      setInquiries(json.inquiries || []);
      setNewsletter(json.newsletter || []);
      setGuestsCount(json.guestsCount || 0);
    } catch {
      setSaveError('Unable to load property overview right now. Please refresh and try again.');
    }
  };

  useEffect(() => {
    if (adminToken) {
      loadOverview(adminToken);
    }
  }, [adminToken]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const isClaimMode = !envConfigured && !claimed;
    const endpoint = isClaimMode ? '/api/admin/claim' : '/api/admin/login';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Authentication failed.');
        return;
      }
      setClaimed(true);
      setAdminToken(json.token);
      setPassword('');
    } catch {
      setAuthError('Unable to reach the authentication service. Please try again.');
    }
  };

  const saveDraft = async () => {
    if (!adminToken) return;
    setSaveMessage(null);
    setSaveError(null);
    try {
      const res = await fetch('/api/admin/hotel-data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(draft),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Your staff session expired. Please sign in again to publish changes.');
        return;
      }
      if (!res.ok || !json.hotelData) {
        setSaveError(json.error || 'Could not save changes. Please review your entries and try again.');
        return;
      }
      setHotelDataLocal(json.hotelData);
      setSaveMessage('All changes published live across the hotel website.');
    } catch {
      setSaveError('Network error while publishing changes. Please check your connection and try again.');
    }
  };

  const markInquiryReviewed = async (id: string) => {
    if (!adminToken) return;
    setSaveError(null);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status: 'REVIEWED' }),
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Your staff session has expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setSaveError('Unable to update inquiry status.');
        return;
      }
      loadOverview(adminToken);
    } catch {
      setSaveError('Network error while updating inquiry status.');
    }
  };

  if (!adminToken) {
    const needsFirstRunClaim = statusLoaded && !envConfigured && !claimed;
    return (
      <div className="bg-[#FFFDF8]">
        <PageHeader
          kicker="Staff Console"
          title="Hotel Administration & CMS"
          subtitle="Manage property details, room categories, pricing placeholders, gallery photography, inquiries, and SEO metadata."
          breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Staff Admin' }]}
        />

        <div className="max-w-md mx-auto px-4 py-14">
          <form onSubmit={handleAuth} className="bg-[#F4E7D0] border border-[#C99A42]/45 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
            <div className="flex items-center gap-2.5 text-[#071B49]">
              <Lock className="w-5 h-5 text-[#C99A42]" aria-hidden="true" />
              <h2 className="text-2xl font-serif font-medium text-[#071B49]">
                {needsFirstRunClaim ? 'First-Run Admin Setup' : 'Staff Administrator Sign In'}
              </h2>
            </div>

            <p className="text-xs text-[#292A32]/85 leading-relaxed">
              {needsFirstRunClaim
                ? 'No ADMIN_PASSCODE environment secret is set yet. Create the initial staff administrator password (min 8 characters) to claim CMS access.'
                : 'Enter your staff administrator passcode to open the CMS and reservations console.'}
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#071B49] mb-1">
                {needsFirstRunClaim ? 'Set Administrator Password *' : 'Administrator Passcode *'}
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
              />
            </div>

            {authError && <p role="alert" className="text-xs text-[#FFFFFF] bg-[#641927] px-3 py-2 rounded-lg">{authError}</p>}

            <button
              type="submit"
              className="w-full h-11 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
            >
              {needsFirstRunClaim ? 'Claim Staff Admin Access' : 'Sign In to CMS'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Staff CMS"
        title="Property Operations & Content Manager"
        subtitle="Changes saved here update the live public website and database immediately."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Staff Admin' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#C99A42]/30">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['overview', 'Operations Overview'],
                ['brand', 'Brand & Contact'],
                ['rooms', 'Rooms & Rates'],
                ['offers', 'Offers & Promos'],
                ['gallery', 'Gallery Photos'],
                ['reviews', 'Testimonials & FAQs'],
                ['seo', 'SEO Settings'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                  tab === key
                    ? 'bg-[#071B49] text-[#FFFFFF] border-[#C99A42]'
                    : 'bg-[#F4E7D0]/65 border-[#C99A42]/35 text-[#292A32] hover:border-[#C99A42]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {tab !== 'overview' && (
              <button
                type="button"
                onClick={saveDraft}
                className="px-5 py-2.5 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Publish Content Changes</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setAdminToken(null)}
              className="px-4 py-2.5 rounded-full border border-[#C99A42]/45 bg-[#FFFDF8] text-[#071B49] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#C99A42] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className="p-4 rounded-xl bg-[#F4E7D0] border border-[#C99A42] text-xs font-semibold text-[#071B49] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
        )}

        {saveError && (
          <div role="alert" className="p-4 rounded-xl bg-[#641927] text-[#FFFFFF] text-xs font-semibold">
            {saveError}
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-xl p-5 shadow-sm">
                <p className="text-xs font-medium text-[#292A32]/80">Booking Requests</p>
                <p className="mt-1 text-3xl font-serif text-[#071B49] tabular-nums">{reservations.length}</p>
              </div>
              <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-xl p-5 shadow-sm">
                <p className="text-xs font-medium text-[#292A32]/80">Guest Inquiries</p>
                <p className="mt-1 text-3xl font-serif text-[#071B49] tabular-nums">{inquiries.length}</p>
              </div>
              <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-xl p-5 shadow-sm">
                <p className="text-xs font-medium text-[#292A32]/80">Newsletter Subscribers</p>
                <p className="mt-1 text-3xl font-serif text-[#071B49] tabular-nums">{newsletter.length}</p>
              </div>
              <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-xl p-5 shadow-sm">
                <p className="text-xs font-medium text-[#292A32]/80">Registered Guests</p>
                <p className="mt-1 text-3xl font-serif text-[#071B49] tabular-nums">{guestsCount}</p>
              </div>
            </div>

            <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 space-y-4 shadow-sm">
              <h2 className="text-2xl font-serif font-medium text-[#071B49]">Recent Reservation Requests</h2>
              {reservations.length === 0 ? (
                <p className="text-sm text-[#292A32]/80">No reservation requests submitted yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse min-w-[650px]">
                    <thead>
                      <tr className="border-b border-[#C99A42]/40 text-[#071B49]">
                        <th className="py-2 pr-4">Reference</th>
                        <th className="py-2 px-4">Guest</th>
                        <th className="py-2 px-4">Room</th>
                        <th className="py-2 px-4">Dates</th>
                        <th className="py-2 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C99A42]/20">
                      {reservations.map((r) => (
                        <tr key={r.reference}>
                          <td className="py-3 pr-4 font-mono text-[#071B49] font-semibold">{r.reference}</td>
                          <td className="py-3 px-4 text-[#292A32]">{r.guestName} ({r.guestEmail})</td>
                          <td className="py-3 px-4 text-[#292A32]">{r.roomName}</td>
                          <td className="py-3 px-4 font-mono text-[#292A32]">{r.checkIn} → {r.checkOut}</td>
                          <td className="py-3 px-4 text-[#071B49] font-semibold">{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 space-y-4 shadow-sm">
              <h2 className="text-2xl font-serif font-medium text-[#071B49]">Hospitality Inquiries Inbox</h2>
              {inquiries.length === 0 ? (
                <p className="text-sm text-[#292A32]/80">No inquiries received yet.</p>
              ) : (
                <div className="space-y-3">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="p-4 rounded-xl bg-[#FFFDF8] border border-[#C99A42]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-[#071B49]">
                          <span className="font-mono">{inq.id}</span> · {inq.type.toUpperCase()} · {inq.subject}
                        </p>
                        <p className="text-[#292A32]/85 mt-0.5">
                          From {inq.name} ({inq.email}) — {inq.message}
                        </p>
                      </div>
                      {inq.status === 'NEW' ? (
                        <button
                          type="button"
                          onClick={() => markInquiryReviewed(inq.id)}
                          className="px-4 py-1.5 rounded-full btn-royal-gold font-semibold whitespace-nowrap cursor-pointer"
                        >
                          Mark Reviewed
                        </button>
                      ) : (
                        <span className="text-[#071B49] font-semibold">REVIEWED</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'brand' && (
          <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm shadow-sm">
            {(
              [
                ['hotelName', 'Hotel Name'],
                ['brandWordmark', 'Header Wordmark'],
                ['tagline', 'Brand Tagline'],
                ['location', 'Location (City, Country)'],
                ['phone', 'Reservations Phone'],
                ['whatsapp', 'WhatsApp Number'],
                ['reservationEmail', 'Reservations Email'],
                ['address', 'Full Street Address'],
                ['airportDistance', 'Airport & Port Distance'],
                ['bookingSystem', 'PMS / Channel Manager Name'],
                ['coordinatesLabel', 'Map Coordinates / Place Label'],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label className="block text-xs font-semibold text-[#071B49] mb-1">{label}</label>
                <input
                  type="text"
                  value={String(draft.brand[field])}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      brand: { ...draft.brand, [field]: e.target.value },
                    })
                  }
                  className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                />
              </div>
            ))}
          </div>
        )}

        {tab === 'rooms' && (
          <div className="space-y-4">
            {draft.rooms.map((room, idx) => (
              <div key={room.id} className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4 shadow-sm">
                <div>
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">Room Name</label>
                  <input
                    type="text"
                    value={room.name}
                    onChange={(e) => {
                      const next = [...draft.rooms];
                      next[idx] = { ...room, name: e.target.value };
                      setDraft({ ...draft, rooms: next });
                    }}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">Starting Rate Label</label>
                  <input
                    type="text"
                    value={room.startingRateLabel}
                    onChange={(e) => {
                      const next = [...draft.rooms];
                      next[idx] = { ...room, startingRateLabel: e.target.value };
                      setDraft({ ...draft, rooms: next });
                    }}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">Size / Dimensions</label>
                  <input
                    type="text"
                    value={room.sizeSqm}
                    onChange={(e) => {
                      const next = [...draft.rooms];
                      next[idx] = { ...room, sizeSqm: e.target.value };
                      setDraft({ ...draft, rooms: next });
                    }}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">Verified Photo URL</label>
                  <input
                    type="text"
                    placeholder="https://... or /assets/..."
                    value={room.photoUrl}
                    onChange={(e) => {
                      const next = [...draft.rooms];
                      next[idx] = { ...room, photoUrl: e.target.value };
                      setDraft({ ...draft, rooms: next });
                    }}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">Short Description</label>
                  <textarea
                    rows={2}
                    value={room.shortDescription}
                    onChange={(e) => {
                      const next = [...draft.rooms];
                      next[idx] = { ...room, shortDescription: e.target.value };
                      setDraft({ ...draft, rooms: next });
                    }}
                    className="w-full p-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'offers' && (
          <div className="space-y-4">
            {draft.offers.map((offer, idx) => (
              <div key={offer.id} className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-sm">
                <div>
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">Offer Title</label>
                  <input
                    type="text"
                    value={offer.title}
                    onChange={(e) => {
                      const next = [...draft.offers];
                      next[idx] = { ...offer, title: e.target.value };
                      setDraft({ ...draft, offers: next });
                    }}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#641927] mb-1">Promo Code</label>
                  <input
                    type="text"
                    value={offer.promoCode}
                    onChange={(e) => {
                      const next = [...draft.offers];
                      next[idx] = { ...offer, promoCode: e.target.value.toUpperCase() };
                      setDraft({ ...draft, offers: next });
                    }}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#641927]/35 rounded-lg text-sm font-mono uppercase text-[#641927]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">Validity & Expiry</label>
                  <input
                    type="text"
                    value={offer.validityLabel}
                    onChange={(e) => {
                      const next = [...draft.offers];
                      next[idx] = { ...offer, validityLabel: e.target.value };
                      setDraft({ ...draft, offers: next });
                    }}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'gallery' && (
          <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 space-y-4 shadow-sm">
            {draft.gallery.map((item, idx) => (
              <div key={item.id} className="grid grid-cols-1 md:grid-cols-3 gap-3 pb-4 border-b border-[#C99A42]/25 last:border-b-0">
                <div>
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">{item.category} Title</label>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...draft.gallery];
                      next[idx] = { ...item, title: e.target.value };
                      setDraft({ ...draft, gallery: next });
                    }}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs text-[#292A32]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#071B49] mb-1">Verified Photo URL</label>
                  <input
                    type="text"
                    value={item.photoUrl}
                    placeholder="Paste verified WebP/AVIF/JPG image path"
                    onChange={(e) => {
                      const next = [...draft.gallery];
                      next[idx] = { ...item, photoUrl: e.target.value, isPlaceholder: !e.target.value };
                      setDraft({ ...draft, gallery: next });
                    }}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs text-[#292A32]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'reviews' && (
          <div className="space-y-6">
            <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-serif font-medium text-[#071B49]">Verified Guest Reviews</h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      testimonials: [
                        ...draft.testimonials,
                        {
                          id: `test-${Date.now()}`,
                          guestName: 'New Verified Guest',
                          origin: 'City · Month Year',
                          platform: 'Direct Stay Survey',
                          ratingLabel: '5 / 5',
                          quote: 'Enter verified guest quote...',
                          verified: true,
                        },
                      ],
                    })
                  }
                  className="px-4 py-1.5 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
                >
                  + Add Review
                </button>
              </div>
              {draft.testimonials.map((t, idx) => (
                <div key={t.id} className="grid grid-cols-1 md:grid-cols-3 gap-3 pb-4 border-b border-[#C99A42]/25">
                  <input
                    type="text"
                    value={t.guestName}
                    placeholder="Guest Name"
                    onChange={(e) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...t, guestName: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    className="h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs text-[#292A32]"
                  />
                  <input
                    type="text"
                    value={t.platform}
                    placeholder="Review Source"
                    onChange={(e) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...t, platform: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    className="h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs text-[#292A32]"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={t.ratingLabel}
                      placeholder="Rating (e.g. 5 / 5)"
                      onChange={(e) => {
                        const next = [...draft.testimonials];
                        next[idx] = { ...t, ratingLabel: e.target.value };
                        setDraft({ ...draft, testimonials: next });
                      }}
                      className="flex-1 h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs text-[#292A32]"
                    />
                    <label className="inline-flex items-center gap-1.5 text-xs text-[#071B49] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={t.verified}
                        onChange={(e) => {
                          const next = [...draft.testimonials];
                          next[idx] = { ...t, verified: e.target.checked };
                          setDraft({ ...draft, testimonials: next });
                        }}
                        className="accent-[#071B49]"
                      />
                      <span>Verified</span>
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    value={t.quote}
                    onChange={(e) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...t, quote: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    className="md:col-span-3 p-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs text-[#292A32]"
                  />
                </div>
              ))}
            </div>

            <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-serif font-medium text-[#071B49]">Frequently Asked Questions (FAQs)</h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      faqs: [
                        ...draft.faqs,
                        {
                          id: `faq-${Date.now()}`,
                          category: 'General',
                          question: 'New Question',
                          answer: 'Enter verified property answer...',
                        },
                      ],
                    })
                  }
                  className="px-4 py-1.5 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
                >
                  + Add FAQ
                </button>
              </div>
              {draft.faqs.map((faq, idx) => (
                <div key={faq.id} className="grid grid-cols-1 md:grid-cols-3 gap-3 pb-4 border-b border-[#C99A42]/25">
                  <input
                    type="text"
                    value={faq.category}
                    placeholder="Category"
                    onChange={(e) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...faq, category: e.target.value };
                      setDraft({ ...draft, faqs: next });
                    }}
                    className="h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs text-[#292A32]"
                  />
                  <input
                    type="text"
                    value={faq.question}
                    placeholder="Question"
                    onChange={(e) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...faq, question: e.target.value };
                      setDraft({ ...draft, faqs: next });
                    }}
                    className="md:col-span-2 h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs text-[#292A32]"
                  />
                  <textarea
                    rows={2}
                    value={faq.answer}
                    placeholder="Answer"
                    onChange={(e) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...faq, answer: e.target.value };
                      setDraft({ ...draft, faqs: next });
                    }}
                    className="md:col-span-3 p-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs text-[#292A32]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'seo' && (
          <AdminSeoSettings
            seo={draft.seo}
            brandName={draft.brand.hotelName}
            gallery={draft.gallery}
            onChange={(nextSeo) => setDraft({ ...draft, seo: nextSeo })}
            onSave={saveDraft}
          />
        )}
      </div>
    </div>
  );
};
