import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Scale } from 'lucide-react';
import { BookingSearchWidget } from '../components/BookingSearchWidget';
import { MediaFrame } from '../components/MediaFrame';
import { PageHeader } from '../components/PageHeader';
import { StaggerGrid, StaggerItem } from '../components/Reveal';
import { RoomComparisonPanel } from '../components/RoomComparisonPanel';
import { useHotel } from '../context/HotelContext';

export const RoomsListPage: React.FC = () => {
  const { data, navigate } = useHotel();
  const [minOccupancy, setMinOccupancy] = useState<number>(1);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    data.rooms.slice(0, 3).map((r) => r.id)
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(data.rooms.map((r) => r.category)))],
    [data.rooms]
  );

  const filtered = useMemo(
    () =>
      data.rooms.filter(
        (r) =>
          r.maxOccupancy >= minOccupancy &&
          (categoryFilter === 'All' || r.category === categoryFilter)
      ),
    [data.rooms, minOccupancy, categoryFilter]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const scrollToComparison = () => {
    document.getElementById('room-comparison')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Accommodations"
        title="Rooms, Suites & Private Residences"
        subtitle="Explore architectural proportions, occupancy capacities, accessibility features, and direct reservation options."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Rooms & Suites' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <BookingSearchWidget compact />

        {/* Filter & Comparison Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#C99A42]/30">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#071B49] text-[#FFFFFF] border-[#C99A42]'
                    : 'bg-[#F4E7D0]/65 border-[#C99A42]/35 text-[#292A32] hover:border-[#C99A42]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <button
              type="button"
              onClick={scrollToComparison}
              className="px-4 py-2 rounded-full btn-royal-midnight font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
              <span>Compare Selected ({compareIds.length})</span>
            </button>

            <label htmlFor="room-occ-filter" className="text-[#071B49] font-semibold">
              Minimum Guests:
            </label>
            <select
              id="room-occ-filter"
              value={minOccupancy}
              onChange={(e) => setMinOccupancy(Number(e.target.value))}
              className="h-9 px-3 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg text-sm text-[#292A32] tabular-nums"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}+ Guests
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Room Cards (Champagne Ivory) */}
        <StaggerGrid className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {filtered.map((room) => {
            const isCompared = compareIds.includes(room.id);
            return (
              <StaggerItem key={room.id}>
                <article className="group luxury-card h-full bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm">
                  <div>
                    <MediaFrame
                      src={room.photoUrl}
                      alt={room.name}
                      caption={room.photoCaption}
                      aspectClass="aspect-[4/3]"
                    />
                    <div className="p-6">
                      <div className="text-xs text-[#292A32]/80 font-medium">
                        <span className="font-semibold text-[#071B49]">{room.category}</span> ·{' '}
                        <span className="tabular-nums">{room.sizeSqm}</span> · Max {room.maxOccupancy} Guests
                      </div>
                      <h2 className="mt-2 text-2xl font-serif font-medium text-[#071B49]">{room.name}</h2>
                      <p className="mt-2 text-sm text-[#292A32]/85 leading-relaxed">{room.shortDescription}</p>

                      <dl className="mt-4 pt-4 border-t border-[#C99A42]/25 space-y-1.5 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#292A32]/75">Bedding</dt>
                          <dd className="text-[#292A32] font-medium text-right">{room.bedConfig}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#292A32]/75">View</dt>
                          <dd className="text-[#292A32] font-medium text-right">{room.viewType}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#292A32]/75">Tariff</dt>
                          <dd className="font-mono font-semibold text-[#071B49] text-right">{room.startingRateLabel}</dd>
                        </div>
                      </dl>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-[#C99A42]/25 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => navigate(`/rooms/${room.slug}`)}
                        className="text-xs font-semibold text-[#071B49] underline underline-offset-4 decoration-[#C99A42] hover:text-[#641927] transition-colors cursor-pointer"
                      >
                        View Full Details
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/book?room=${room.id}`)}
                        className="px-4 py-2 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Book Now</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(room.id)}
                      className={`w-full py-2 rounded-lg text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        isCompared
                          ? 'bg-[#071B49] text-[#FFFFFF] border-[#C99A42]'
                          : 'bg-[#FFFDF8] text-[#071B49] border-[#C99A42]/40 hover:border-[#C99A42]'
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
                      <span>{isCompared ? 'Selected for Comparison' : 'Add to Compare'}</span>
                    </button>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* Side-by-Side Room Comparison Utility */}
        <RoomComparisonPanel
          allRooms={data.rooms}
          selectedIds={compareIds}
          onToggleRoom={toggleCompare}
          onSelectAll={() => setCompareIds(data.rooms.slice(0, 4).map((r) => r.id))}
          onClearAll={() => setCompareIds([])}
        />
      </div>
    </div>
  );
};

export const RoomDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { data, navigate } = useHotel();
  const room = data.rooms.find((r) => r.slug === slug) || data.rooms[0];

  if (!room) {
    return (
      <div className="bg-[#FFFDF8] py-20 px-4 text-center">
        <p className="text-lg font-serif text-[#071B49]">No room details are currently available.</p>
        <button
          type="button"
          onClick={() => navigate('/rooms')}
          className="mt-4 px-5 py-2.5 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
        >
          Back to Rooms &amp; Suites
        </button>
      </div>
    );
  }

  const similar = data.rooms.filter((r) => r.id !== room.id).slice(0, 2);

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker={room.category}
        title={room.name}
        subtitle={room.shortDescription}
        breadcrumbs={[
          { label: 'Home', path: '/' },
          { label: 'Rooms & Suites', path: '/rooms' },
          { label: room.name },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl overflow-hidden border border-[#C99A42]/40">
              <MediaFrame
                src={room.photoUrl}
                alt={room.name}
                caption={room.photoCaption}
                aspectClass="aspect-[16/10]"
                priority
              />
            </div>

            <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
              <div>
                <h2 className="text-2xl font-serif font-medium text-[#071B49]">Suite Overview</h2>
                <p className="mt-3 text-sm text-[#292A32]/90 leading-relaxed">{room.fullDescription}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#C99A42]/25">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-[#071B49] font-sans mb-3">
                    In-Room Amenities
                  </h3>
                  <ul className="space-y-2 text-sm text-[#292A32]">
                    {room.amenities.map((a) => (
                      <li key={a} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-[#071B49] font-sans mb-3">
                    Bathroom & Accessibility
                  </h3>
                  <ul className="space-y-2 text-sm text-[#292A32]">
                    {room.bathroomFacilities.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                    {room.accessibilityFeatures.map((acc) => (
                      <li key={acc} className="flex items-start gap-2 text-[#292A32]/85">
                        <Check className="w-4 h-4 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{acc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-5 bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#C99A42] font-semibold">Room Specifications</p>
              <p className="mt-2 font-mono text-base font-semibold text-[#071B49]">{room.startingRateLabel}</p>
            </div>

            <dl className="divide-y divide-[#C99A42]/25 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#292A32]/75">Dimensions</dt>
                <dd className="font-semibold text-[#071B49] tabular-nums">{room.sizeSqm}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#292A32]/75">Max Occupancy</dt>
                <dd className="font-semibold text-[#071B49] tabular-nums">
                  {room.maxOccupancy} Guests ({room.maxAdults} Adults, {room.maxChildren} Children)
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#292A32]/75">Bed Configuration</dt>
                <dd className="font-medium text-[#292A32] text-right">{room.bedConfig}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#292A32]/75">View Orientation</dt>
                <dd className="font-medium text-[#292A32] text-right">{room.viewType}</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#292A32]/75">Check-in / Check-out</dt>
                <dd className="font-medium text-[#292A32] tabular-nums text-right">
                  {data.brand.checkInTime} / {data.brand.checkOutTime}
                </dd>
              </div>
            </dl>

            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#C99A42]/35 text-xs text-[#292A32]/85 leading-relaxed">
              <strong className="text-[#071B49]">Cancellation Policy:</strong> {room.cancellationPolicy}
            </div>

            <button
              type="button"
              onClick={() => navigate(`/book?room=${room.id}`)}
              className="w-full py-3.5 rounded-full btn-royal-gold text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Book This Room</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </aside>
        </div>

        {/* Similar Rooms */}
        {similar.length > 0 && (
          <section>
            <h2 className="text-2xl font-serif font-medium text-[#071B49] mb-6">Similar Accommodations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {similar.map((item) => (
                <div key={item.id} className="luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 flex items-center justify-between gap-4 shadow-sm">
                  <div>
                    <p className="text-xs font-semibold text-[#C99A42]">{item.category} · {item.sizeSqm}</p>
                    <h3 className="mt-1 text-xl font-serif font-medium text-[#071B49]">{item.name}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/rooms/${item.slug}`)}
                    className="px-4 py-2 rounded-full btn-royal-midnight text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    View Suite
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
