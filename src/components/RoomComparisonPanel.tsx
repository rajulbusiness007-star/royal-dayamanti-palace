import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Filter, Minus, Scale, X } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { CURRENCY_SYMBOLS } from '../i18n/translations';
import { RoomCategory } from '../types/hotel';
import { MediaFrame } from './MediaFrame';

interface RoomComparisonPanelProps {
  allRooms: RoomCategory[];
  selectedIds: string[];
  onToggleRoom: (id: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
}

export const RoomComparisonPanel: React.FC<RoomComparisonPanelProps> = ({
  allRooms,
  selectedIds,
  onToggleRoom,
  onSelectAll,
  onClearAll,
}) => {
  const { data, currency, navigate } = useHotel();
  const [differencesOnly, setDifferencesOnly] = useState(false);

  const comparedRooms = useMemo(
    () => allRooms.filter((r) => selectedIds.includes(r.id)),
    [allRooms, selectedIds]
  );

  const formatRate = (room: RoomCategory): string => {
    if (room.baseRateNumeric !== null && Number.isFinite(room.baseRateNumeric)) {
      const symbol = CURRENCY_SYMBOLS[currency] || '';
      return `${symbol}${room.baseRateNumeric.toLocaleString()} / night · ${room.startingRateLabel}`;
    }
    return room.startingRateLabel;
  };

  const allAmenities = useMemo(
    () => Array.from(new Set(comparedRooms.flatMap((r) => r.amenities))),
    [comparedRooms]
  );
  const allBathroom = useMemo(
    () => Array.from(new Set(comparedRooms.flatMap((r) => r.bathroomFacilities))),
    [comparedRooms]
  );
  const allAccessibility = useMemo(
    () => Array.from(new Set(comparedRooms.flatMap((r) => r.accessibilityFeatures))),
    [comparedRooms]
  );

  const allEqual = (values: Array<string | number>): boolean => {
    if (values.length <= 1) return false;
    return values.every((v) => String(v) === String(values[0]));
  };

  const specRows = useMemo(
    () => [
      {
        group: 'Dimensions & Capacity',
        label: 'Accommodation Tier',
        values: comparedRooms.map((r) => r.category),
        mono: false,
      },
      {
        group: 'Dimensions & Capacity',
        label: 'Floor Area / Dimensions',
        values: comparedRooms.map((r) => r.sizeSqm),
        mono: true,
      },
      {
        group: 'Dimensions & Capacity',
        label: 'Maximum Occupancy',
        values: comparedRooms.map(
          (r) => `${r.maxOccupancy} Guests (${r.maxAdults} Adults, ${r.maxChildren} Children)`
        ),
        mono: true,
      },
      {
        group: 'Dimensions & Capacity',
        label: 'Bed Configuration',
        values: comparedRooms.map((r) => r.bedConfig),
        mono: false,
      },
      {
        group: 'Dimensions & Capacity',
        label: 'View Orientation',
        values: comparedRooms.map((r) => r.viewType),
        mono: false,
      },
      {
        group: 'Dimensions & Capacity',
        label: 'Configured Units',
        values: comparedRooms.map((r) => `${r.availableDemoUnits} Unit(s)`),
        mono: true,
      },
      {
        group: 'Pricing & Stay Terms',
        label: 'Nightly Tariff / Rate',
        values: comparedRooms.map((r) => formatRate(r)),
        mono: true,
      },
      {
        group: 'Pricing & Stay Terms',
        label: 'Available Packages',
        values: comparedRooms.map((r) => r.packagesAvailable.join(' · ')),
        mono: false,
      },
      {
        group: 'Pricing & Stay Terms',
        label: 'Check-in / Check-out',
        values: comparedRooms.map(() => `${data.brand.checkInTime} / ${data.brand.checkOutTime}`),
        mono: true,
      },
      {
        group: 'Pricing & Stay Terms',
        label: 'Cancellation Policy',
        values: comparedRooms.map((r) => r.cancellationPolicy),
        mono: false,
      },
    ],
    [comparedRooms, currency, data.brand.checkInTime, data.brand.checkOutTime]
  );

  const visibleSpecRows = useMemo(
    () => (differencesOnly ? specRows.filter((row) => !allEqual(row.values)) : specRows),
    [specRows, differencesOnly]
  );

  const filterFeatureList = (items: string[], selector: (r: RoomCategory) => string[]) => {
    if (!differencesOnly || comparedRooms.length <= 1) return items;
    return items.filter((item) => {
      const states = comparedRooms.map((r) => selector(r).includes(item));
      return !states.every((s) => s === states[0]);
    });
  };

  const visibleAmenities = filterFeatureList(allAmenities, (r) => r.amenities);
  const visibleBathroom = filterFeatureList(allBathroom, (r) => r.bathroomFacilities);
  const visibleAccessibility = filterFeatureList(allAccessibility, (r) => r.accessibilityFeatures);

  return (
    <section
      id="room-comparison"
      aria-label="Room Comparison Utility"
      className="bg-[#FFFDF8] border border-[#C99A42]/45 rounded-2xl p-6 sm:p-8 shadow-sm"
    >
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#C99A42]/30">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] uppercase text-[#C99A42]">
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Room Comparison Utility</span>
          </div>
          <h2 className="mt-2 text-2xl sm:text-3xl font-serif font-medium text-[#071B49]">
            Compare Dimensions, Features & Pricing
          </h2>
          <p className="mt-1.5 text-sm text-[#292A32]/80 max-w-2xl">
            Select two or more accommodation categories below—or directly from the room cards above—to inspect architectural proportions, amenities, and rates side by side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setDifferencesOnly((v) => !v)}
            disabled={comparedRooms.length < 2}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              differencesOnly
                ? 'bg-[#071B49] text-[#FFFFFF] border-[#C99A42]'
                : 'bg-[#F4E7D0] text-[#071B49] border-[#C99A42]/40 hover:border-[#C99A42]'
            }`}
          >
            <Filter className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
            <span>{differencesOnly ? 'Showing Differences Only' : 'Highlight Differences'}</span>
          </button>

          {comparedRooms.length < allRooms.length && (
            <button
              type="button"
              onClick={onSelectAll}
              className="px-3.5 py-2 rounded-full border border-[#C99A42]/45 bg-[#FFFDF8] text-xs font-semibold text-[#071B49] hover:bg-[#F4E7D0] transition-colors cursor-pointer"
            >
              Compare All ({allRooms.length})
            </button>
          )}

          {comparedRooms.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="px-3.5 py-2 rounded-full text-xs font-semibold text-[#641927] hover:underline cursor-pointer"
            >
              Clear Selection
            </button>
          )}
        </div>
      </div>

      {/* Category Quick-Selector Chips */}
      <div className="py-5 border-b border-[#C99A42]/25 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#292A32]/80 mr-1">Select categories to compare:</span>
        {allRooms.map((room) => {
          const active = selectedIds.includes(room.id);
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onToggleRoom(room.id)}
              aria-pressed={active}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-all duration-200 cursor-pointer ${
                active
                  ? 'bg-[#071B49] text-[#FFFFFF] border-[#C99A42] shadow-sm'
                  : 'bg-[#F4E7D0]/70 border-[#C99A42]/35 text-[#292A32] hover:border-[#C99A42]'
              }`}
            >
              {active && <Check className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />}
              <span>{room.name.replace(/\s*\[Editable Category\]/i, '')}</span>
            </button>
          );
        })}
      </div>

      {/* Empty / Single State vs Side-by-Side Comparison Matrix */}
      <AnimatePresence mode="wait">
        {comparedRooms.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-12 text-center"
          >
            <Scale className="w-8 h-8 text-[#C99A42] mx-auto mb-3" aria-hidden="true" />
            <p className="text-lg font-serif font-medium text-[#071B49]">
              No room categories selected yet
            </p>
            <p className="mt-1 text-xs text-[#292A32]/80 max-w-md mx-auto">
              Choose at least two categories above to view a side-by-side comparison of dimensions, amenities, bathroom features, accessibility, and rates.
            </p>
            <button
              type="button"
              onClick={onSelectAll}
              className="mt-5 px-5 py-2.5 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Compare All {allRooms.length} Categories Now</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="matrix"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="mt-6"
          >
            {comparedRooms.length === 1 && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-[#F4E7D0] border border-[#C99A42]/40 flex flex-wrap items-center justify-between gap-3 text-xs text-[#292A32]">
                <span>Select one more category above to compare side by side.</span>
                <button
                  type="button"
                  onClick={onSelectAll}
                  className="font-semibold text-[#071B49] hover:text-[#641927] underline cursor-pointer"
                >
                  Add All Categories →
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#C99A42]/35 align-top">
                    <th className="py-4 pr-4 w-52 text-xs uppercase tracking-wider text-[#C99A42] font-semibold">
                      Specification
                    </th>
                    {comparedRooms.map((room) => (
                      <th key={room.id} className="py-4 px-4 min-w-[220px]">
                        <div className="group rounded-xl overflow-hidden border border-[#C99A42]/35 mb-3 bg-[#F4E7D0]">
                          <MediaFrame
                            src={room.photoUrl}
                            alt={room.name}
                            caption={room.photoCaption}
                            aspectClass="aspect-[16/10]"
                          />
                        </div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] uppercase tracking-wider text-[#C99A42] font-semibold font-sans">
                              {room.category}
                            </p>
                            <p className="text-lg font-serif font-medium text-[#071B49] leading-snug mt-0.5">
                              {room.name}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleRoom(room.id)}
                            aria-label={`Remove ${room.name} from comparison`}
                            className="w-7 h-7 rounded-full border border-[#C99A42]/40 flex items-center justify-center text-[#071B49] hover:bg-[#F4E7D0] shrink-0 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#C99A42]/20">
                  {visibleSpecRows.map((row) => {
                    const isDiff = comparedRooms.length > 1 && !allEqual(row.values);
                    return (
                      <tr
                        key={row.label}
                        className={isDiff ? 'bg-[#F4E7D0]/35' : ''}
                      >
                        <td className="py-3.5 pr-4 font-semibold text-[#071B49] align-top">
                          <span>{row.label}</span>
                          {isDiff && (
                            <span className="block text-[10px] text-[#C99A42] font-medium mt-0.5">
                              Differs across tiers
                            </span>
                          )}
                        </td>
                        {row.values.map((val, idx) => (
                          <td
                            key={`${row.label}-${comparedRooms[idx].id}`}
                            className={`py-3.5 px-4 align-top leading-relaxed ${
                              row.mono
                                ? 'font-mono text-[#071B49] font-medium tabular-nums'
                                : 'text-[#292A32]'
                            }`}
                          >
                            {val}
                          </td>
                        ))}
                      </tr>
                    );
                  })}

                  {visibleAmenities.length > 0 && (
                    <tr className="bg-[#F4E7D0]">
                      <td
                        colSpan={comparedRooms.length + 1}
                        className="py-2.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-[#071B49]"
                      >
                        In-Room Features & Amenities
                      </td>
                    </tr>
                  )}
                  {visibleAmenities.map((feature) => (
                    <tr key={`am-${feature}`}>
                      <td className="py-3 pr-4 text-[#292A32]">{feature}</td>
                      {comparedRooms.map((room) => {
                        const has = room.amenities.includes(feature);
                        return (
                          <td key={`${room.id}-am-${feature}`} className="py-3 px-4">
                            {has ? (
                              <span className="inline-flex items-center gap-1.5 text-[#071B49] font-semibold">
                                <Check className="w-4 h-4 text-[#C99A42] shrink-0" aria-hidden="true" />
                                <span>Included</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[#292A32]/50">
                                <Minus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>Not listed</span>
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  {visibleBathroom.length > 0 && (
                    <tr className="bg-[#F4E7D0]">
                      <td
                        colSpan={comparedRooms.length + 1}
                        className="py-2.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-[#071B49]"
                      >
                        Bathroom Facilities
                      </td>
                    </tr>
                  )}
                  {visibleBathroom.map((feature) => (
                    <tr key={`bath-${feature}`}>
                      <td className="py-3 pr-4 text-[#292A32]">{feature}</td>
                      {comparedRooms.map((room) => {
                        const has = room.bathroomFacilities.includes(feature);
                        return (
                          <td key={`${room.id}-bath-${feature}`} className="py-3 px-4">
                            {has ? (
                              <span className="inline-flex items-center gap-1.5 text-[#071B49] font-semibold">
                                <Check className="w-4 h-4 text-[#C99A42] shrink-0" aria-hidden="true" />
                                <span>Included</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[#292A32]/50">
                                <Minus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>Not listed</span>
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  {visibleAccessibility.length > 0 && (
                    <tr className="bg-[#F4E7D0]">
                      <td
                        colSpan={comparedRooms.length + 1}
                        className="py-2.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-[#071B49]"
                      >
                        Accessibility Provisions
                      </td>
                    </tr>
                  )}
                  {visibleAccessibility.map((feature) => (
                    <tr key={`acc-${feature}`}>
                      <td className="py-3 pr-4 text-[#292A32]">{feature}</td>
                      {comparedRooms.map((room) => {
                        const has = room.accessibilityFeatures.includes(feature);
                        return (
                          <td key={`${room.id}-acc-${feature}`} className="py-3 px-4">
                            {has ? (
                              <span className="inline-flex items-center gap-1.5 text-[#071B49] font-semibold">
                                <Check className="w-4 h-4 text-[#C99A42] shrink-0" aria-hidden="true" />
                                <span>Configured</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[#292A32]/50">
                                <Minus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                <span>—</span>
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  <tr className="border-t border-[#C99A42]/35">
                    <td className="py-5 pr-4 font-semibold text-[#071B49]">Reserve Category</td>
                    {comparedRooms.map((room) => (
                      <td key={`act-${room.id}`} className="py-5 px-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => navigate(`/book?room=${room.id}`)}
                            className="px-4 py-2 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Book Now</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/rooms/${room.slug}`)}
                            className="text-xs font-semibold text-[#071B49] hover:text-[#641927] underline cursor-pointer"
                          >
                            Full Details
                          </button>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
