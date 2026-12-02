import React from 'react';
import { ArrowRight, Calendar, Check, Clock, Download, MapPin, Utensils } from 'lucide-react';
import { DestinationSearchBox } from '../components/DestinationSearchBox';
import { InquiryForm } from '../components/InquiryForm';
import { MediaFrame } from '../components/MediaFrame';
import { PageHeader } from '../components/PageHeader';
import { useHotel } from '../context/HotelContext';

export const DiningListPage: React.FC = () => {
  const { data, navigate } = useHotel();

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Gastronomy"
        title="Restaurants, Bars & Private Dining"
        subtitle="Explore seasonal royal kitchens, signature lounges, service timings, and curated tasting menus."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Dining' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {data.dining.map((venue) => (
            <article key={venue.id} className="group luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm">
              <div>
                <MediaFrame src={venue.photoUrl} alt={venue.name} caption={venue.photoCaption} aspectClass="aspect-[16/10]" />
                <div className="p-6 sm:p-8">
                  <p className="text-xs font-semibold text-[#C99A42] uppercase tracking-wider">{venue.cuisine}</p>
                  <h2 className="mt-2 text-3xl font-serif font-medium text-[#071B49]">{venue.name}</h2>
                  <p className="mt-2 text-sm text-[#292A32]/85 leading-relaxed">{venue.summary}</p>
                  <dl className="mt-5 pt-4 border-t border-[#C99A42]/25 space-y-1.5 text-xs">
                    <div className="flex justify-between"><dt className="text-[#292A32]/75">Culinary Lead</dt><dd className="font-medium text-[#071B49]">{venue.chefLabel}</dd></div>
                    <div className="flex justify-between"><dt className="text-[#292A32]/75">Breakfast</dt><dd className="tabular-nums text-[#292A32]">{venue.breakfastHours}</dd></div>
                    <div className="flex justify-between"><dt className="text-[#292A32]/75">Lunch</dt><dd className="tabular-nums text-[#292A32]">{venue.lunchHours}</dd></div>
                    <div className="flex justify-between"><dt className="text-[#292A32]/75">Dinner</dt><dd className="tabular-nums text-[#292A32]">{venue.dinnerHours}</dd></div>
                  </dl>
                </div>
              </div>
              <div className="px-6 sm:px-8 pb-6 pt-3 border-t border-[#C99A42]/25 flex items-center justify-between gap-3">
                <span className="text-xs text-[#292A32]/80">Dress Code: {venue.dressCode}</span>
                <button
                  type="button"
                  onClick={() => navigate(`/dining/${venue.slug}`)}
                  className="px-5 py-2.5 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Menus & Table Request</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <InquiryForm
          type="dining"
          heading="Request a Table or Private Dining Experience"
          description="Submit your preferred venue, seating time, and dietary requirements to our dining concierge."
          submitLabel="Request Table Reservation"
          showDateAndGuests
        />
      </div>
    </div>
  );
};

export const DiningDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { data, navigate } = useHotel();
  const venue = data.dining.find((d) => d.slug === slug) || data.dining[0];

  if (!venue) {
    return (
      <div className="bg-[#FFFDF8] py-20 px-4 text-center">
        <p className="text-lg font-serif text-[#071B49]">Dining venue details are currently unavailable.</p>
        <button
          type="button"
          onClick={() => navigate('/dining')}
          className="mt-4 px-5 py-2.5 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
        >
          Back to Dining
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker={venue.cuisine}
        title={venue.name}
        subtitle={venue.fullDescription}
        breadcrumbs={[
          { label: 'Home', path: '/' },
          { label: 'Dining', path: '/dining' },
          { label: venue.name },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div className="rounded-2xl overflow-hidden border border-[#C99A42]/40">
            <MediaFrame src={venue.photoUrl} alt={venue.name} caption={venue.photoCaption} aspectClass="aspect-[16/10]" />
          </div>

          <section className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 text-[#C99A42] text-xs uppercase tracking-widest font-semibold">
              <Utensils className="w-4 h-4" aria-hidden="true" />
              <span>Seasonal Menu Preview</span>
            </div>
            <h2 className="mt-2 text-2xl font-serif font-medium text-[#071B49]">Curated Dishes & Dietary Notes</h2>

            <div className="mt-6 divide-y divide-[#C99A42]/25">
              {venue.menu.map((item) => (
                <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-serif font-medium text-[#071B49]">{item.name}</h3>
                    <p className="mt-1 text-xs text-[#292A32]/85 leading-relaxed">{item.description}</p>
                    <p className="mt-1.5 text-xs font-medium text-[#071B49]">
                      Dietary: {item.dietary.join(' · ') || 'Standard'}
                      {item.signature ? ' · Chef Signature' : ''}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#071B49] whitespace-nowrap">{item.priceLabel}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 space-y-3 text-xs text-[#292A32] shadow-sm">
            <h2 className="text-xl font-serif font-medium text-[#071B49]">Hours & Venue Details</h2>
            <p><span className="text-[#292A32]/75">Culinary Lead:</span> <strong className="text-[#071B49]">{venue.chefLabel}</strong></p>
            <p><span className="text-[#292A32]/75">Breakfast:</span> <span className="tabular-nums">{venue.breakfastHours}</span></p>
            <p><span className="text-[#292A32]/75">Lunch:</span> <span className="tabular-nums">{venue.lunchHours}</span></p>
            <p><span className="text-[#292A32]/75">Dinner:</span> <span className="tabular-nums">{venue.dinnerHours}</span></p>
            <p><span className="text-[#292A32]/75">Dress Code:</span> {venue.dressCode}</p>
            <p><span className="text-[#292A32]/75">Private Dining:</span> {venue.privateDiningAvailable ? 'Available on request' : 'Verify with venue'}</p>
          </div>

          <InquiryForm
            type="dining"
            heading={`Reserve at ${venue.name}`}
            description="Request a table or private dining arrangement."
            submitLabel="Request Table"
            showDateAndGuests
            defaultSubject={`Table Request: ${venue.name}`}
          />
        </div>
      </div>
    </div>
  );
};

export const OffersPage: React.FC = () => {
  const { data, navigate, setSearchParams, searchParams } = useHotel();

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Privileges & Packages"
        title="Offers & Exclusive Packages"
        subtitle="Seasonal escapes, honeymoon retreats, and advance-purchase privileges configured for your property."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Offers & Packages' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {data.offers.map((offer) => (
          <article key={offer.id} className="luxury-card bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C99A42]">{offer.category}</p>
                <span className="px-2.5 py-0.5 rounded-full bg-[#641927] text-[#FFFFFF] text-[10px] font-semibold uppercase tracking-wider">
                  Special Offer
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-serif font-medium text-[#071B49]">{offer.title}</h2>
              <p className="mt-3 text-sm text-[#292A32]/85 leading-relaxed">{offer.description}</p>
              <p className="mt-3 font-mono text-xs font-semibold text-[#641927]">{offer.discountLabel}</p>

              <ul className="mt-4 space-y-2 text-xs text-[#292A32]">
                {offer.inclusions.map((inc) => (
                  <li key={inc} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-t border-[#C99A42]/25 text-xs text-[#292A32]/85 space-y-1">
                <p>
                  <strong className="text-[#071B49]">Promo Code:</strong>{' '}
                  <span className="font-mono font-semibold text-[#641927] bg-[#FFFDF8] px-2 py-0.5 rounded border border-[#641927]/25">
                    {offer.promoCode}
                  </span>
                </p>
                <p>{offer.validityLabel}</p>
                <p>{offer.terms}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSearchParams({ ...searchParams, promoCode: offer.promoCode });
                navigate('/book');
              }}
              className="mt-6 w-full py-3 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
            >
              Apply Code & Check Availability
            </button>
          </article>
        ))}
      </div>
    </div>
  );
};

export const SpaWellnessPage: React.FC = () => {
  const { data } = useHotel();

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Wellbeing Sanctuary"
        title="Spa, Holistic Rituals & Wellness"
        subtitle="Restorative body rituals, botanical facials, private breathwork, and serene hydrotherapy facilities."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Spa & Wellness' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl overflow-hidden border border-[#C99A42]/40">
            <MediaFrame
              src=""
              alt="Spa and wellness treatment suite"
              caption="[PHOTO PLACEHOLDER — Upload verified Spa & Treatment Room photography in Admin]"
              aspectClass="aspect-[16/9]"
            />
          </div>

          <section className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-2xl font-serif font-medium text-[#071B49]">Treatment Menu</h2>
            <p className="mt-1 text-xs text-[#292A32]/75">Operating Hours: 09:00 – 21:00 [Editable in Admin]</p>
            <div className="mt-6 divide-y divide-[#C99A42]/25">
              {data.spaTreatments.map((t) => (
                <div key={t.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#C99A42]">{t.category} · {t.duration}</p>
                    <h3 className="mt-1 text-xl font-serif font-medium text-[#071B49]">{t.name}</h3>
                    <p className="mt-1 text-xs text-[#292A32]/85 leading-relaxed">{t.description}</p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#071B49] whitespace-nowrap">{t.priceLabel}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5">
          <InquiryForm
            type="spa"
            heading="Request a Spa Appointment"
            description="Select your preferred treatment, date, and therapist preference."
            submitLabel="Request Spa Booking"
            showDateAndGuests
            defaultSubject="Spa & Wellness Appointment"
          />
        </div>
      </div>
    </div>
  );
};

export const PoolFitnessPage: React.FC = () => {
  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Movement & Leisure"
        title="Swimming Pool & Fitness Centre"
        subtitle="Sun-drenched infinity pool terraces, private cabanas, strength & cardio equipment, and morning mindfulness."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Swimming Pool & Fitness' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl overflow-hidden shadow-sm">
          <MediaFrame
            src=""
            alt="Outdoor swimming pool terrace"
            caption="[PHOTO PLACEHOLDER — Upload verified Swimming Pool photography in Admin]"
            aspectClass="aspect-[16/10]"
          />
          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-2xl font-serif font-medium text-[#071B49]">Main Pool & Cabana Terrace</h2>
            <p className="text-sm text-[#292A32]/85 leading-relaxed">
              Specify pool dimensions, heated seasonal operation, poolside towel & beverage service, and family guidelines verified by the property.
            </p>
            <p className="text-xs flex items-center gap-2 text-[#071B49] font-semibold">
              <Clock className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
              <span>Pool Hours: 07:30 – 20:00 [Editable]</span>
            </p>
          </div>
        </div>

        <div className="luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl overflow-hidden shadow-sm">
          <MediaFrame
            src=""
            alt="Fitness studio and yoga terrace"
            caption="[PHOTO PLACEHOLDER — Upload verified Fitness Centre photography in Admin]"
            aspectClass="aspect-[16/10]"
          />
          <div className="p-6 sm:p-8 space-y-3">
            <h2 className="text-2xl font-serif font-medium text-[#071B49]">Fitness Studio & Yoga Deck</h2>
            <p className="text-sm text-[#292A32]/85 leading-relaxed">
              Detail available cardio machines, free weights, personal training availability, and sunrise yoga or meditation sessions.
            </p>
            <p className="text-xs flex items-center gap-2 text-[#071B49] font-semibold">
              <Clock className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
              <span>Fitness Access: 06:00 – 22:00 [Editable]</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ExperiencesPage: React.FC = () => {
  const { data } = useHotel();

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Curated Destination"
        title="Experiences & Suggested Itineraries"
        subtitle="Bespoke heritage tours, cultural walks, culinary tastings, and family discovery arranged by our concierge."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Experiences' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.experiences.map((exp) => (
            <article key={exp.id} className="group luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl overflow-hidden flex flex-col shadow-sm">
              <MediaFrame src={exp.photoUrl} alt={exp.title} aspectClass="aspect-[4/3]" />
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#C99A42]">{exp.category} · {exp.duration}</p>
                  <h2 className="mt-2 text-2xl font-serif font-medium text-[#071B49]">{exp.title}</h2>
                  <p className="mt-2 text-sm text-[#292A32]/85 leading-relaxed">{exp.description}</p>
                  <p className="mt-3 text-xs text-[#292A32]">{exp.itineraryNotes}</p>
                </div>
                <p className="mt-4 pt-3 border-t border-[#C99A42]/25 text-xs text-[#071B49] font-medium">
                  Distance / Transfer: {exp.distanceLabel}
                </p>
              </div>
            </article>
          ))}
        </div>

        <DestinationSearchBox />

        <InquiryForm
          type="concierge"
          heading="Arrange a Private Experience or Transfer"
          description="Our concierge coordinates bespoke tours, private guides, cultural visits, and airport transfers."
          submitLabel="Submit Concierge Request"
          showDateAndGuests
        />
      </div>
    </div>
  );
};

export const LocalAttractionsPage: React.FC = () => {
  const { data, navigate } = useHotel();
  const points = [
    { name: '[Historic Heritage Complex — Editable]', distance: '[XX km / XX min drive]', note: 'Architecture, artisan markets, and royal heritage viewpoints.' },
    { name: '[Damoh Railway Junction — Editable]', distance: '[XX km / XX min drive]', note: 'Convenient express rail access and private palace pickup.' },
    { name: '[Regional Archaeological Museum — Editable]', distance: '[XX km / XX min drive]', note: 'Cultural heritage and guided historic exhibitions.' },
    { name: '[Nearest Regional / Domestic Airport — Editable]', distance: data.brand.airportDistance, note: 'Private palace chauffeur transfers available upon request.' },
  ];

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Around the Property"
        title="Local Attractions & Points of Interest"
        subtitle="Explore cultural landmarks, shopping districts, heritage monuments, and transport connections near the palace."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Local Attractions' }]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        {points.map((p) => (
          <div key={p.name} className="luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-xl font-serif font-medium text-[#071B49]">{p.name}</h2>
                <p className="mt-1 text-sm text-[#292A32]/85">{p.note}</p>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-[#071B49] whitespace-nowrap">{p.distance}</span>
          </div>
        ))}
        <DestinationSearchBox />
        <div className="pt-4">
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="px-6 py-3 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
          >
            Request Directions or Private Chauffeur
          </button>
        </div>
      </div>
    </div>
  );
};

export const MeetingsEventsPage: React.FC = () => {
  const { data } = useHotel();

  const downloadBrochure = () => {
    const content = [
      `${data.brand.hotelName} — MEETINGS & EVENTS SPECIFICATION SHEET`,
      ...data.events.map(
        (ev) =>
          `\n${ev.name}\nArea: ${ev.areaSqm}\nEquipment: ${ev.equipment.join(', ')}\nCatering: ${ev.cateringOptions}`
      ),
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Royal-Daymanti-Palace-Hotel-Events-Specification.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Corporate & Private Gatherings"
        title="Meetings, Conferences & Events"
        subtitle="Architectural banquet salons, dedicated audiovisual infrastructure, and royal catering packages."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Meetings & Events' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 sm:p-8 overflow-x-auto shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-serif font-medium text-[#071B49]">Venue Capacities & Specifications</h2>
            <button
              type="button"
              onClick={downloadBrochure}
              className="px-5 py-2.5 rounded-full bg-[#FFFDF8] border border-[#C99A42] text-[#071B49] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#C99A42] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Venue Spec Sheet</span>
            </button>
          </div>

          <table className="w-full text-left text-xs border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[#C99A42]/40 text-[#071B49]">
                <th className="py-3 pr-4">Venue</th>
                <th className="py-3 px-4">Floor Area</th>
                <th className="py-3 px-4">Theatre</th>
                <th className="py-3 px-4">Banquet</th>
                <th className="py-3 px-4">Boardroom</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C99A42]/20">
              {data.events.map((ev) => (
                <tr key={ev.id}>
                  <td className="py-3.5 pr-4 font-semibold text-sm text-[#071B49]">{ev.name}</td>
                  <td className="py-3.5 px-4 tabular-nums text-[#292A32]">{ev.areaSqm}</td>
                  <td className="py-3.5 px-4 tabular-nums text-[#292A32]">{ev.theatreCapacity ?? '[Verify]'}</td>
                  <td className="py-3.5 px-4 tabular-nums text-[#292A32]">{ev.banquetCapacity ?? '[Verify]'}</td>
                  <td className="py-3.5 px-4 tabular-nums text-[#292A32]">{ev.boardroomCapacity ?? '[Verify]'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <InquiryForm
          type="event"
          heading="Submit an Event or Conference Inquiry"
          description="Provide your preferred dates, expected guest count, and meeting setup requirements."
          submitLabel="Submit Event Inquiry"
          showDateAndGuests
        />
      </div>
    </div>
  );
};

export const WeddingsPage: React.FC = () => {
  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Celebrations"
        title="Weddings & Milestone Celebrations"
        subtitle="Grand courtyard ceremonies, bespoke banquet menus, and private full-palace buyout possibilities."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Weddings & Celebrations' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-2xl overflow-hidden border border-[#C99A42]/40">
            <MediaFrame
              src=""
              alt="Wedding ceremony courtyard"
              caption="[PHOTO PLACEHOLDER — Upload verified Wedding Venue photography in Admin]"
              aspectClass="aspect-[4/3]"
            />
          </div>
          <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 space-y-3 text-sm text-[#292A32]/85 shadow-sm">
            <h2 className="text-2xl font-serif font-medium text-[#071B49]">Tailored Celebration Planning</h2>
            <p className="leading-relaxed">
              Whether hosting an intimate royal dinner or a multi-day palace celebration with private suite blocks, our events team coordinates ceremony lawns, floral partners, architectural lighting, and bespoke tasting menus.
            </p>
            <p className="text-xs flex items-center gap-2 text-[#071B49] font-semibold">
              <Calendar className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
              <span>Seasonal Availability & Custom Proposals Upon Request</span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-6">
          <InquiryForm
            type="wedding"
            heading="Inquire About a Wedding or Celebration"
            description="Share your anticipated celebration date, guest count, and vision."
            submitLabel="Request Wedding Proposal"
            showDateAndGuests
            defaultSubject="Wedding & Celebration Inquiry"
          />
        </div>
      </div>
    </div>
  );
};
