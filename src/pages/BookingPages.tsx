import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Download, Lock, Printer, Search } from 'lucide-react';
import { BookingSearchWidget } from '../components/BookingSearchWidget';
import { PageHeader } from '../components/PageHeader';
import { useHotel } from '../context/HotelContext';
import { OfferPackage, ReservationRecord, RoomCategory } from '../types/hotel';

export const BookStayPage: React.FC = () => {
  const {
    data,
    searchParams,
    currency,
    queryString,
    navigate,
    setLatestReservation,
    guestToken,
    guestUser,
  } = useHotel();

  const urlRoomId = new URLSearchParams(queryString).get('room') || '';

  const [step, setStep] = useState<'select' | 'details'>('select');
  const [searching, setSearching] = useState(false);
  const [searchNotice, setSearchNotice] = useState('');
  const [availableRooms, setAvailableRooms] = useState<RoomCategory[]>(data.rooms);
  const [nights, setNights] = useState<number>(3);
  const [matchedOffer, setMatchedOffer] = useState<OfferPackage | null>(null);

  const [selectedRoomId, setSelectedRoomId] = useState<string>(urlRoomId || data.rooms[0]?.id || '');
  const [mealPlan, setMealPlan] = useState<string>('Room Only');
  const [paymentProvider, setPaymentProvider] = useState<string>('Stripe Hosted Checkout (Sandbox / Pending Config)');

  const [guestName, setGuestName] = useState(guestUser?.fullName || '');
  const [guestEmail, setGuestEmail] = useState(guestUser?.email || '');
  const [guestPhone, setGuestPhone] = useState(guestUser?.phone || '');
  const [guestCountry, setGuestCountry] = useState(guestUser?.country || '');
  const [arrivalTime, setArrivalTime] = useState('15:00');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async () => {
    setSearching(true);
    setError(null);
    try {
      const res = await fetch('/api/booking/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchParams),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Unable to check availability.');
        return;
      }
      setAvailableRooms(json.rooms || []);
      setNights(json.search?.nights || 1);
      setMatchedOffer(json.matchedOffer || null);
      setSearchNotice(json.notice || '');
      if (json.rooms?.length && !json.rooms.some((r: RoomCategory) => r.id === selectedRoomId)) {
        setSelectedRoomId(json.rooms[0].id);
      }
    } catch {
      setError('Unable to reach booking server.');
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    runSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const selectedRoom = availableRooms.find((r) => r.id === selectedRoomId) || availableRooms[0];

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;
    setError(null);
    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (guestToken) headers.Authorization = `Bearer ${guestToken}`;

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ...searchParams,
          roomId: selectedRoom.id,
          mealPlan,
          offerCode: searchParams.promoCode,
          currency,
          paymentProvider,
          guestName,
          guestEmail,
          guestPhone,
          guestCountry,
          arrivalTime,
          specialRequests,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not submit reservation request.');
        return;
      }
      setLatestReservation(json.reservation);
      navigate(`/booking-confirmation?ref=${json.reservation.reference}`);
    } catch {
      setError('Network error while submitting reservation request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Direct Reservations"
        title="Book Your Stay"
        subtitle="Select your dates, accommodation category, meal plan, and guest preferences. Guest checkout is supported without creating an account."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Book Your Stay' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <BookingSearchWidget compact onSearchComplete={runSearch} />

        {/* Honest PMS / Demo Status Banner */}
        <div
          role="status"
          className="bg-[#F4E7D0] border border-[#C99A42] rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-[#292A32]"
        >
          <AlertCircle className="w-5 h-5 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#071B49]">
              {data.brand.pmsConnected ? 'PMS Connected' : 'Demo Booking & Request Mode (PMS Not Yet Connected)'}
            </p>
            <p className="text-[#292A32]/85 mt-0.5">
              {searchNotice ||
                'To prevent double bookings or fake payment charges, live nightly rates and instant card authorization remain paused until your PMS / Channel Manager and payment gateway credentials are configured.'}
            </p>
          </div>
        </div>

        {matchedOffer && (
          <div className="bg-[#641927] text-[#FFFFFF] border border-[#C99A42]/45 rounded-xl px-4 py-3 text-xs flex items-center justify-between shadow-sm">
            <span>
              Exclusive Offer Applied — Promo code <strong className="font-mono text-[#F4E7D0]">{matchedOffer.promoCode}</strong>:{' '}
              <strong>{matchedOffer.title}</strong> ({matchedOffer.discountLabel})
            </span>
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs font-medium text-[#FFFFFF] bg-[#641927] rounded-xl px-4 py-3">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {step === 'select' ? (
              <div className="space-y-4">
                <h2 className="text-2xl font-serif font-medium text-[#071B49]">
                  1. Select Room Category ({searching ? 'Checking...' : `${availableRooms.length} matching categories`})
                </h2>

                {availableRooms.length === 0 ? (
                  <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-8 text-center text-sm text-[#292A32]/85">
                    No single room category accommodates the selected guest count per room. Increase the number of rooms above to search multi-room stays.
                  </div>
                ) : (
                  availableRooms.map((room) => {
                    const active = room.id === selectedRoomId;
                    return (
                      <div
                        key={room.id}
                        className={`bg-[#F4E7D0] rounded-2xl p-6 border transition-colors shadow-sm ${
                          active ? 'border-[#C99A42] ring-1 ring-[#C99A42]' : 'border-[#C99A42]/35'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold text-[#C99A42]">
                              {room.category} · {room.sizeSqm} · Max {room.maxOccupancy} Guests
                            </p>
                            <h3 className="mt-1 text-2xl font-serif font-medium text-[#071B49]">{room.name}</h3>
                            <p className="mt-2 text-sm text-[#292A32]/85">{room.shortDescription}</p>
                            <p className="mt-2 text-xs text-[#071B49] font-mono font-semibold">{room.startingRateLabel}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedRoomId(room.id)}
                            className={`px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-[#071B49] text-[#FFFFFF] border border-[#C99A42]'
                                : 'bg-[#FFFDF8] text-[#071B49] border border-[#C99A42]/45 hover:border-[#C99A42]'
                            }`}
                          >
                            {active ? 'Selected' : 'Select Room'}
                          </button>
                        </div>

                        {active && (
                          <div className="mt-5 pt-5 border-t border-[#C99A42]/25 flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <label htmlFor="meal-plan" className="block text-xs font-semibold text-[#071B49] mb-1">
                                Meal Plan / Package
                              </label>
                              <select
                                id="meal-plan"
                                value={mealPlan}
                                onChange={(e) => setMealPlan(e.target.value)}
                                className="h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg text-sm text-[#292A32]"
                              >
                                <option value="Room Only">Room Only</option>
                                <option value="Bed & Breakfast [Editable]">Bed & Breakfast [Editable]</option>
                                <option value="Half Board [Editable]">Half Board [Editable]</option>
                              </select>
                            </div>
                            <button
                              type="button"
                              onClick={() => setStep('details')}
                              className="px-6 py-3 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                            >
                              <span>Continue to Guest Details</span>
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-serif font-medium text-[#071B49]">2. Guest & Arrival Details</h2>
                  <button
                    type="button"
                    onClick={() => setStep('select')}
                    className="text-xs font-semibold text-[#071B49] hover:text-[#641927] hover:underline cursor-pointer"
                  >
                    Change Room
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
                      Mobile / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
                      Country of Residence *
                    </label>
                    <input
                      type="text"
                      required
                      value={guestCountry}
                      onChange={(e) => setGuestCountry(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
                      Estimated Arrival Time
                    </label>
                    <input
                      type="time"
                      value={arrivalTime}
                      onChange={(e) => setArrivalTime(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
                      Payment Gateway Method
                    </label>
                    <select
                      value={paymentProvider}
                      onChange={(e) => setPaymentProvider(e.target.value)}
                      className="w-full h-11 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                    >
                      <option value="Stripe Hosted Checkout (Sandbox / Pending Config)">Stripe Hosted Checkout (Pending Config)</option>
                      <option value="Razorpay Checkout (Pending Config)">Razorpay Checkout (Pending Config)</option>
                      <option value="PayPal Checkout (Pending Config)">PayPal Checkout (Pending Config)</option>
                      <option value="Pay on Confirmation / Bank Guarantee">Pay on Confirmation / Bank Guarantee</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
                    Special Requests (Transfers, Bedding, Dietary, Celebration)
                  </label>
                  <textarea
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="w-full p-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#C99A42]/35 flex items-start gap-2.5 text-xs text-[#292A32]/85">
                  <Lock className="w-4 h-4 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Security Notice: We never collect or store raw card numbers or CVV codes. When a live payment gateway is connected, checkout redirects to a PCI-DSS tokenized hosted page. Submitting now creates a non-charged reservation request.
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-full btn-royal-gold text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <span>{submitting ? 'Submitting Request...' : 'Submit Reservation Request'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>

          {/* Booking Summary Sidebar */}
          <aside className="lg:col-span-4 bg-[#071B49] text-[#FFFFFF] border border-[#C99A42]/45 rounded-2xl p-6 space-y-4 shadow-lg">
            <h2 className="text-xl font-serif font-medium text-[#C99A42]">Stay Summary</h2>
            <dl className="divide-y divide-[#C99A42]/25 text-xs">
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#F4E7D0]/80">Check-in</dt>
                <dd className="font-mono">{searchParams.checkIn}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#F4E7D0]/80">Check-out</dt>
                <dd className="font-mono">{searchParams.checkOut}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#F4E7D0]/80">Duration</dt>
                <dd className="tabular-nums">{nights} Night{nights > 1 ? 's' : ''}</dd>
              </div>
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#F4E7D0]/80">Occupancy</dt>
                <dd className="tabular-nums">
                  {searchParams.adults} Adults, {searchParams.children} Children · {searchParams.roomsCount} Room(s)
                </dd>
              </div>
              {selectedRoom && (
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-[#F4E7D0]/80">Category</dt>
                  <dd className="text-right font-semibold text-[#FFFFFF]">{selectedRoom.name}</dd>
                </div>
              )}
              <div className="py-2.5 flex justify-between">
                <dt className="text-[#F4E7D0]/80">Meal Plan</dt>
                <dd>{mealPlan}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-[#F4E7D0]/80">Estimated Total</dt>
                <dd className="font-mono font-semibold text-[#C99A42] text-right">
                  {selectedRoom?.baseRateNumeric
                    ? `${currency} ${(selectedRoom.baseRateNumeric * nights * searchParams.roomsCount).toFixed(2)}`
                    : 'Upon PMS Sync (Not Charged)'}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
};

export const BookingConfirmationPage: React.FC = () => {
  const { latestReservation, data, navigate } = useHotel();

  const downloadReceipt = () => {
    if (!latestReservation) return;
    const text = [
      `${data.brand.hotelName} - RESERVATION REQUEST SUMMARY`,
      `Reference: ${latestReservation.reference}`,
      `Status: ${latestReservation.status}`,
      `Payment Status: ${latestReservation.paymentStatus}`,
      `Guest: ${latestReservation.guestName} (${latestReservation.guestEmail})`,
      `Room: ${latestReservation.roomName}`,
      `Dates: ${latestReservation.checkIn} to ${latestReservation.checkOut} (${latestReservation.nights} nights)`,
      `Guests: ${latestReservation.adults} Adults, ${latestReservation.children} Children`,
      `Meal Plan: ${latestReservation.mealPlan}`,
      `Estimated Total: ${latestReservation.estimatedTotalLabel}`,
      `Support: ${data.brand.reservationEmail} / ${data.brand.phone}`,
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${latestReservation.reference}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Reservation Summary"
        title="Booking Request Recorded"
        subtitle="Review your reservation reference, status, and downloadable summary."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Booking Confirmation' }]}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!latestReservation ? (
          <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-8 text-center space-y-4 shadow-sm">
            <p className="text-sm text-[#292A32]/85">
              No active confirmation in this session. Look up an existing reservation using your reference code and email.
            </p>
            <button
              type="button"
              onClick={() => navigate('/manage-reservation')}
              className="px-6 py-3 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
            >
              Manage Reservation
            </button>
          </div>
        ) : (
          <div className="bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs uppercase tracking-wider text-[#C99A42] font-semibold">
                  Status: {latestReservation.status.replace(/_/g, ' ')}
                </p>
                <h2 className="mt-1 text-3xl font-serif font-medium text-[#071B49]">
                  Reference <span className="font-mono">{latestReservation.reference}</span>
                </h2>
                <p className="mt-2 text-xs text-[#292A32]/85">
                  Payment Status: {latestReservation.paymentStatus.replace(/_/g, ' ')} — No card was charged. Binding confirmation occurs once live PMS and payment gateway are verified.
                </p>
              </div>
            </div>

            <dl className="divide-y divide-[#C99A42]/25 text-sm">
              <div className="py-3 flex justify-between"><dt className="text-[#292A32]/75">Guest</dt><dd className="font-medium text-[#071B49]">{latestReservation.guestName}</dd></div>
              <div className="py-3 flex justify-between"><dt className="text-[#292A32]/75">Email</dt><dd>{latestReservation.guestEmail}</dd></div>
              <div className="py-3 flex justify-between"><dt className="text-[#292A32]/75">Accommodation</dt><dd className="font-medium text-[#071B49]">{latestReservation.roomName}</dd></div>
              <div className="py-3 flex justify-between"><dt className="text-[#292A32]/75">Check-in / Check-out</dt><dd className="font-mono text-[#071B49]">{latestReservation.checkIn} → {latestReservation.checkOut}</dd></div>
              <div className="py-3 flex justify-between"><dt className="text-[#292A32]/75">Meal Plan</dt><dd>{latestReservation.mealPlan}</dd></div>
              <div className="py-3 flex justify-between"><dt className="text-[#292A32]/75">Estimated Total</dt><dd className="font-mono font-semibold text-[#071B49]">{latestReservation.estimatedTotalLabel}</dd></div>
            </dl>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={downloadReceipt}
                className="px-5 py-2.5 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Summary</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-full bg-[#FFFDF8] border border-[#C99A42]/45 text-[#071B49] text-xs font-semibold inline-flex items-center gap-2 hover:border-[#C99A42] cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print Confirmation</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/manage-reservation')}
                className="px-5 py-2.5 rounded-full bg-[#FFFDF8] border border-[#C99A42]/45 text-[#071B49] text-xs font-semibold hover:border-[#C99A42] cursor-pointer"
              >
                Manage This Reservation
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const ManageReservationPage: React.FC = () => {
  const { data } = useHotel();
  const [reference, setReference] = useState('');
  const [email, setEmail] = useState('');
  const [found, setFound] = useState<ReservationRecord | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setActionMessage(null);
    try {
      const res = await fetch(
        `/api/bookings/lookup?reference=${encodeURIComponent(reference)}&email=${encodeURIComponent(email)}`
      );
      const json = await res.json();
      if (!res.ok) {
        setFound(null);
        setError(json.error || 'Reservation not found.');
        return;
      }
      setFound(json.reservation);
    } catch {
      setError('Unable to query reservation service.');
    }
  };

  const handleAction = async (mode: 'request-change' | 'cancel') => {
    if (!found) return;
    setError(null);
    const res = await fetch(`/api/bookings/${encodeURIComponent(found.reference)}/${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, note, reason: note }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || 'Could not submit request.');
      return;
    }
    setFound(json.reservation);
    setActionMessage(
      mode === 'cancel'
        ? 'Cancellation request recorded and queued for reservations desk.'
        : 'Modification request recorded and queued for reservations desk.'
    );
  };

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Reservation Lookup"
        title="Manage Your Reservation"
        subtitle="Enter your reservation reference number and matching email address to inspect booking status or request changes."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Manage Reservation' }]}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <form onSubmit={handleLookup} className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
                Reservation Reference *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. RDP-2026-A1B2"
                value={reference}
                onChange={(e) => setReference(e.target.value.toUpperCase())}
                className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm font-mono uppercase text-[#292A32]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#071B49] mb-1">
                Guest Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="h-11 px-6 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Find Reservation</span>
          </button>

          {error && <p role="alert" className="text-xs text-[#FFFFFF] bg-[#641927] px-3 py-2 rounded-lg">{error}</p>}
        </form>

        {found && (
          <div className="bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-serif font-medium text-[#071B49]">
                Booking <span className="font-mono">{found.reference}</span>
              </h2>
              <span className="text-xs font-mono font-semibold text-[#071B49]">{found.status}</span>
            </div>

            <dl className="divide-y divide-[#C99A42]/25 text-sm">
              <div className="py-2.5 flex justify-between"><dt className="text-[#292A32]/75">Room</dt><dd className="font-medium text-[#071B49]">{found.roomName}</dd></div>
              <div className="py-2.5 flex justify-between"><dt className="text-[#292A32]/75">Dates</dt><dd className="font-mono text-[#071B49]">{found.checkIn} → {found.checkOut}</dd></div>
              <div className="py-2.5 flex justify-between"><dt className="text-[#292A32]/75">Payment Status</dt><dd>{found.paymentStatus}</dd></div>
              <div className="py-2.5 flex justify-between"><dt className="text-[#292A32]/75">Reservations Support</dt><dd>{data.brand.reservationEmail}</dd></div>
            </dl>

            <div>
              <label className="block text-xs font-semibold text-[#071B49] mb-1">
                Modification / Cancellation Note
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Specify new dates, guest updates, or cancellation reason..."
                className="w-full p-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleAction('request-change')}
                className="px-5 py-2.5 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
              >
                Request Modification
              </button>
              <button
                type="button"
                onClick={() => handleAction('cancel')}
                className="px-5 py-2.5 rounded-full border border-[#641927] text-[#641927] bg-[#FFFDF8] text-xs font-semibold hover:bg-[#641927] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                Request Cancellation
              </button>
            </div>

            {actionMessage && <p className="text-xs font-semibold text-[#071B49]">{actionMessage}</p>}
          </div>
        )}
      </div>
    </div>
  );
};
