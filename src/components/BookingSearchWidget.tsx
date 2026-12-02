import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarDays, ArrowRight, Tag, Users } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { UI_COPY } from '../i18n/translations';

interface BookingSearchWidgetProps {
  compact?: boolean;
  onSearchComplete?: () => void;
}

export const BookingSearchWidget: React.FC<BookingSearchWidgetProps> = ({
  compact = false,
  onSearchComplete,
}) => {
  const { searchParams, setSearchParams, language, navigate } = useHotel();
  const copy = UI_COPY[language];

  const [checkIn, setCheckIn] = useState(searchParams.checkIn);
  const [checkOut, setCheckOut] = useState(searchParams.checkOut);
  const [adults, setAdults] = useState(searchParams.adults);
  const [children, setChildren] = useState(searchParams.children);
  const [roomsCount, setRoomsCount] = useState(searchParams.roomsCount);
  const [promoCode, setPromoCode] = useState(searchParams.promoCode);
  const [corporateCode, setCorporateCode] = useState(searchParams.corporateCode);
  const [showCodes, setShowCodes] = useState(Boolean(searchParams.promoCode || searchParams.corporateCode));
  const [error, setError] = useState<string | null>(null);

  const todayStr = new Date().toISOString().slice(0, 10);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!checkIn || !checkOut) {
      setError('Please select both check-in and check-out dates.');
      return;
    }
    if (checkIn < todayStr) {
      setError('Check-in date cannot be in the past.');
      return;
    }
    if (checkOut <= checkIn) {
      setError('Check-out date must be after check-in date.');
      return;
    }

    const nextParams = {
      checkIn,
      checkOut,
      adults,
      children,
      roomsCount,
      promoCode: promoCode.trim().toUpperCase(),
      corporateCode: corporateCode.trim().toUpperCase(),
    };
    setSearchParams(nextParams);

    if (onSearchComplete) {
      onSearchComplete();
    } else {
      navigate('/book');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search room availability"
      className={`bg-[#F4E7D0] border border-[#C99A42]/45 shadow-[0_14px_34px_-18px_rgba(7,27,73,0.16)] transition-all duration-300 hover:border-[#C99A42] ${
        compact ? 'p-4 md:p-5 rounded-xl' : 'p-5 md:p-6 rounded-2xl'
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
        <div className="lg:col-span-3">
          <label htmlFor="bw-checkin" className="flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase text-[#071B49] mb-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
            <span>{copy.checkIn}</span>
          </label>
          <input
            id="bw-checkin"
            type="date"
            min={todayStr}
            value={checkIn}
            onChange={(e) => {
              const val = e.target.value;
              setCheckIn(val);
              if (checkOut <= val) {
                const d = new Date(`${val}T00:00:00`);
                d.setDate(d.getDate() + 2);
                setCheckOut(d.toISOString().slice(0, 10));
              }
            }}
            className="w-full h-11 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32] tabular-nums focus:border-[#C99A42]"
            required
          />
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="bw-checkout" className="flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase text-[#071B49] mb-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
            <span>{copy.checkOut}</span>
          </label>
          <input
            id="bw-checkout"
            type="date"
            min={checkIn || todayStr}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full h-11 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32] tabular-nums focus:border-[#C99A42]"
            required
          />
        </div>

        <div className="lg:col-span-3 grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="bw-adults" className="block text-xs font-semibold tracking-wide uppercase text-[#071B49] mb-1.5">
              {copy.adults}
            </label>
            <select
              id="bw-adults"
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="w-full h-11 px-2 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32] tabular-nums focus:border-[#C99A42]"
            >
              {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="bw-children" className="block text-xs font-semibold tracking-wide uppercase text-[#071B49] mb-1.5">
              {copy.children}
            </label>
            <select
              id="bw-children"
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="w-full h-11 px-2 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32] tabular-nums focus:border-[#C99A42]"
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="bw-rooms" className="block text-xs font-semibold tracking-wide uppercase text-[#071B49] mb-1.5">
              {copy.rooms}
            </label>
            <select
              id="bw-rooms"
              value={roomsCount}
              onChange={(e) => setRoomsCount(Number(e.target.value))}
              className="w-full h-11 px-2 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32] tabular-nums focus:border-[#C99A42]"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="lg:col-span-3 flex flex-col gap-2">
          <button
            type="submit"
            className="w-full h-11 px-5 rounded-full btn-royal-gold text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{copy.searchAvailability}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-[#C99A42]/25 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setShowCodes((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#071B49] hover:text-[#641927] transition-colors cursor-pointer"
        >
          <Tag className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
          <span>{showCodes ? 'Hide Promo & Corporate Codes' : 'Add Promo or Corporate Code'}</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-[#292A32]/80">
          <Users className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
          <span>Direct Booking Architecture · Best Rate Guarantee When PMS Connected</span>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {showCodes && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <div>
              <label htmlFor="bw-promo" className="block text-xs font-medium text-[#071B49] mb-1">
                {copy.promoCode}
              </label>
              <input
                id="bw-promo"
                type="text"
                placeholder="e.g. EARLYSTAY"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32] uppercase transition-colors focus:border-[#C99A42]"
              />
            </div>
            <div>
              <label htmlFor="bw-corp" className="block text-xs font-medium text-[#071B49] mb-1">
                {copy.corporateCode}
              </label>
              <input
                id="bw-corp"
                type="text"
                placeholder="Optional corporate ID"
                value={corporateCode}
                onChange={(e) => setCorporateCode(e.target.value)}
                className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32] uppercase transition-colors focus:border-[#C99A42]"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-[#FFFFFF] bg-[#641927] rounded-lg px-3 py-2">
          {error}
        </p>
      )}
    </form>
  );
};
