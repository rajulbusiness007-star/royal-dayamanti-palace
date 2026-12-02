import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Car,
  Compass,
  Dumbbell,
  MapPin,
  ParkingCircle,
  Sparkles,
  Utensils,
  Users,
  Waves,
  Wifi,
  Clock,
} from 'lucide-react';
import { BookingSearchWidget } from '../components/BookingSearchWidget';
import { FaqSection } from '../components/FaqSection';
import { HotelLocationMap } from '../components/HotelLocationMap';
import { MediaFrame } from '../components/MediaFrame';
import { Reveal, StaggerGrid, StaggerItem } from '../components/Reveal';
import { ReviewSection } from '../components/ReviewSection';
import { useHotel } from '../context/HotelContext';
import { HERO_MEDIA_PATH } from '../data/defaultHotelData';
import { UI_COPY } from '../i18n/translations';

export const HomePage: React.FC = () => {
  const { data, navigate, language, setSearchParams, searchParams } = useHotel();
  const copy = UI_COPY[language];

  const facilities = [
    { icon: Waves, name: 'Infinity Swimming Pool', note: 'Verify availability & seasonal heating' },
    { icon: Sparkles, name: 'Luxury Spa & Wellness', note: 'Holistic treatments & rituals' },
    { icon: Utensils, name: 'Fine Dining & Lounge', note: 'Seasonal royal gastronomy' },
    { icon: Dumbbell, name: 'Fitness Centre', note: 'Cardio & movement studio' },
    { icon: Compass, name: 'Dedicated Concierge', note: 'Tailored heritage & cultural itineraries' },
    { icon: Car, name: 'Private Airport Transfers', note: 'Chauffeur coordination on request' },
    { icon: Wifi, name: 'Complimentary Wi-Fi', note: 'High-speed property-wide coverage' },
    { icon: Users, name: 'Meetings & Events', note: 'Bespoke banquet halls & terraces' },
    { icon: ParkingCircle, name: 'Private Parking', note: 'On-site valet & guest parking' },
    { icon: Clock, name: 'In-Room Dining', note: '24-hour curated dining service' },
  ];

  return (
    <div>
      {/* B. Grand Full-Viewport Hero Section: Royal Daymanti Palace Hotel at Dusk */}
      <section aria-label="Royal Daymanti Palace Hotel Hero" className="relative w-full overflow-hidden bg-[#071B49]">
        {/* Full-bleed twilight palace container with min-height, object-cover, and subtle dark linear-gradient overlay */}
        <div className="relative w-full min-h-[60vh] sm:min-h-[78vh] md:min-h-[92vh] lg:min-h-screen flex flex-col justify-end overflow-hidden">
          <img
            src={HERO_MEDIA_PATH}
            alt="Royal Daymanti Palace Hotel at Dusk — Grand Illuminated Facade, Gardens & Fountain in Damoh"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 z-0 w-full h-full object-cover object-center animate-hero-pan"
          />

          {/* Subtle dark linear-gradient overlay preserving dusk gold & royal sky while grounding hero text */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(7,27,73,0.45)_0%,rgba(7,27,73,0.06)_42%,rgba(7,27,73,0.22)_68%,rgba(7,27,73,0.90)_100%)]"
          />

          {/* Desktop & Tablet Bottom Editorial Bar */}
          <div className="hidden md:block relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-8 pt-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
            >
              <div className="text-[#FFFFFF]">
                <p className="text-[11px] font-semibold tracking-[0.3em] uppercase text-[#C99A42]">
                  Welcome To · {data.brand.location}
                </p>
                <h1 className="mt-1.5 text-4xl lg:text-5xl font-serif font-medium text-[#FFFFFF] leading-[1.06] drop-shadow-sm">
                  {data.brand.hotelName}
                </h1>
                <p className="mt-1.5 text-sm lg:text-base text-[#F4E7D0] font-serif italic">
                  Experience Royal Hospitality — Luxury · Comfort · Elegance
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/rooms')}
                  className="px-6 py-3 rounded-full btn-royal-gold text-sm font-semibold inline-flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <span>Explore Our Rooms</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/book')}
                  className="px-6 py-3 rounded-full btn-royal-midnight text-sm font-medium inline-flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <span>{copy.bookStay}</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Mobile (<768px) Caption & Action Band */}
        <div className="md:hidden px-5 py-7 text-center bg-[#071B49] text-[#FFFFFF] border-t border-[#C99A42]/30">
          <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-[#C99A42]">
            Welcome To · {data.brand.location}
          </p>
          <h1 className="mt-1.5 text-3xl font-serif font-medium text-[#FFFFFF] leading-tight">
            {data.brand.hotelName}
          </h1>
          <p className="mt-1.5 text-sm italic font-serif text-[#F4E7D0]">
            Experience Royal Hospitality · Luxury · Comfort · Elegance
          </p>
          <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/rooms')}
              className="w-full sm:w-auto px-6 py-3 rounded-full btn-royal-gold text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Explore Our Rooms</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="w-full sm:w-auto px-6 py-3 rounded-full btn-royal-midnight text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{copy.bookStay}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Destination Tracked Wordmark & C. Booking Search Bar */}
      <section className="bg-[#FFFDF8] pt-10 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center mb-8">
            <p className="text-2xl sm:text-4xl font-sans font-medium tracking-[0.35em] uppercase text-[#071B49]">
              {data.brand.location}
            </p>
            <div className="mt-2 flex items-center justify-center gap-4 text-xs tracking-[0.25em] uppercase text-[#292A32]/80">
              <span className="w-12 h-px bg-[#C99A42]" aria-hidden="true" />
              <span>{data.brand.brandWordmark} Sanctuary</span>
              <span className="w-12 h-px bg-[#C99A42]" aria-hidden="true" />
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <BookingSearchWidget />
          </Reveal>
        </div>
      </section>

      {/* D. Hotel Introduction ("Timeless Beauty") — Champagne Ivory Alternating Section */}
      <section className="py-16 sm:py-20 bg-[#F4E7D0] border-t border-[#C99A42]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <Reveal className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#C99A42]">
                The Sanctuary
              </p>
              <h2 className="mt-3 text-4xl sm:text-5xl font-serif font-medium text-[#071B49] leading-[1.08]">
                Timeless Beauty & Quiet Hospitality
              </h2>
              <p className="mt-5 text-base text-[#292A32] leading-relaxed">
                {data.brand.tagline}
              </p>
              <p className="mt-4 text-sm text-[#292A32]/85 leading-relaxed">
                Crafted with warm sandstone arches, sunlit courtyards, and attentive personal service, {data.brand.hotelName} brings together palace architectural serenity and authentic regional warmth.
              </p>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#071B49] border-b-2 border-[#C99A42] pb-1 hover:text-[#641927] hover:border-[#641927] transition-colors cursor-pointer"
                >
                  <span>Discover Our Story</span>
                  <ArrowRight className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
                </button>
              </div>
            </Reveal>

            <StaggerGrid className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StaggerItem className="sm:col-span-1 group luxury-card rounded-2xl overflow-hidden border border-[#C99A42]/40 bg-[#FFFDF8] shadow-sm">
                <MediaFrame
                  src={HERO_MEDIA_PATH}
                  alt="Royal Daymanti Palace Hotel illuminated architectural facade"
                  aspectClass="aspect-[3/4]"
                  imgClassName="object-cover object-[50%_46%]"
                />
              </StaggerItem>
              <StaggerItem className="sm:col-span-1 group luxury-card rounded-2xl overflow-hidden border border-[#C99A42]/40 bg-[#FFFDF8] shadow-sm sm:mt-6">
                <MediaFrame
                  src={HERO_MEDIA_PATH}
                  alt="Illuminated royal palm gardens and sandstone columns"
                  aspectClass="aspect-[3/4]"
                  imgClassName="object-cover object-[18%_62%]"
                />
              </StaggerItem>
              <StaggerItem className="sm:col-span-1 group luxury-card rounded-2xl overflow-hidden border border-[#C99A42]/40 bg-[#FFFDF8] shadow-sm">
                <MediaFrame
                  src={HERO_MEDIA_PATH}
                  alt="Grand marble fountain and twilight courtyard reflection"
                  aspectClass="aspect-[3/4]"
                  imgClassName="object-cover object-[50%_86%]"
                />
              </StaggerItem>
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* E. Featured Rooms & Suites — Pearl White Canvas with Champagne Ivory Room Cards */}
      <section className="py-16 sm:py-20 bg-[#FFFDF8] border-y border-[#C99A42]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#C99A42]">
                Accommodations
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-medium text-[#071B49]">
                Featured Rooms & Suites
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/rooms')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#071B49] hover:text-[#641927] transition-colors cursor-pointer"
            >
              <span>Compare All Categories</span>
              <ArrowRight className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
            </button>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.rooms.slice(0, 3).map((room) => (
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
                      <div className="flex items-center gap-2 text-xs text-[#292A32]/80 font-medium">
                        <span className="text-[#071B49] font-semibold">{room.category}</span>
                        <span aria-hidden="true" className="text-[#C99A42]">·</span>
                        <span className="tabular-nums">{room.sizeSqm}</span>
                        <span aria-hidden="true" className="text-[#C99A42]">·</span>
                        <span>Up to {room.maxOccupancy} Guests</span>
                      </div>
                      <h3 className="mt-2 text-2xl font-serif font-medium text-[#071B49]">
                        {room.name}
                      </h3>
                      <p className="mt-2 text-sm text-[#292A32]/85 leading-relaxed">
                        {room.shortDescription}
                      </p>
                      <p className="mt-3 text-xs text-[#292A32]">
                        <span className="text-[#292A32]/75">Bedding:</span> {room.bedConfig}
                      </p>
                      <p className="mt-1 text-xs text-[#292A32]">
                        <span className="text-[#292A32]/75">Rate:</span>{' '}
                        <span className="font-mono font-semibold text-[#071B49]">{room.startingRateLabel}</span>
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-[#C99A42]/25 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/rooms/${room.slug}`)}
                      className="text-xs font-semibold text-[#071B49] hover:text-[#641927] underline underline-offset-4 decoration-[#C99A42] transition-colors cursor-pointer"
                    >
                      {copy.viewDetails}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/book?room=${room.id}`)}
                      className="px-4 py-2 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
                    >
                      {copy.bookNow}
                    </button>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* F. Hotel Facilities & Highlights — Champagne Ivory Alternating Section */}
      <section id="facilities" className="py-16 sm:py-20 bg-[#F4E7D0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#C99A42]">
              Property Highlights
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-medium text-[#071B49]">
              Facilities & Hospitality Services
            </h2>
            <p className="mt-2 text-sm text-[#292A32]/85">
              Every palace amenity is tailored to provide unhurried comfort, culinary refinement, and attentive concierge support.
            </p>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {facilities.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.name}>
                  <div className="luxury-card h-full bg-[#FFFDF8] border border-[#C99A42]/35 rounded-xl p-5 shadow-sm">
                    <div className="w-9 h-9 rounded-lg bg-[#071B49] flex items-center justify-center">
                      <Icon className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-base font-serif font-semibold text-[#071B49]">{item.name}</h3>
                    <p className="mt-1 text-xs text-[#292A32]/80 leading-relaxed">{item.note}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* G. Signature Experiences & H. Dining Preview — Pearl White with Champagne Ivory Cards */}
      <section className="py-16 sm:py-20 bg-[#FFFDF8] border-y border-[#C99A42]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Reveal>
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#C99A42]">
              Curated Journeys
            </p>
            <h2 className="mt-2 text-3xl font-serif font-medium text-[#071B49]">
              Signature Experiences
            </h2>
            <div className="mt-6 space-y-4">
              {data.experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="luxury-card p-5 bg-[#F4E7D0] border border-[#C99A42]/35 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#C99A42] uppercase tracking-wider">
                      {exp.category} · {exp.duration}
                    </div>
                    <h3 className="mt-1 text-xl font-serif font-medium text-[#071B49]">{exp.title}</h3>
                    <p className="mt-1 text-xs text-[#292A32]/85">{exp.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/experiences')}
                    className="px-4 py-2 rounded-full btn-royal-midnight text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Explore
                  </button>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#C99A42]">
              Restaurants & Bars
            </p>
            <h2 className="mt-2 text-3xl font-serif font-medium text-[#071B49]">
              Culinary & Lounge Venues
            </h2>
            <div className="mt-6 space-y-4">
              {data.dining.map((venue) => (
                <div
                  key={venue.id}
                  className="luxury-card p-5 bg-[#F4E7D0] border border-[#C99A42]/35 rounded-xl flex flex-col justify-between gap-3 shadow-sm"
                >
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#C99A42]">
                      {venue.cuisine}
                    </div>
                    <h3 className="mt-1 text-xl font-serif font-medium text-[#071B49]">{venue.name}</h3>
                    <p className="mt-1 text-xs text-[#292A32]/85 leading-relaxed">{venue.summary}</p>
                    <p className="mt-2 text-xs text-[#292A32]">
                      Dinner: <span className="tabular-nums font-semibold text-[#071B49]">{venue.dinnerHours}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-4 pt-2 border-t border-[#C99A42]/25">
                    <button
                      type="button"
                      onClick={() => navigate(`/dining/${venue.slug}`)}
                      className="text-xs font-semibold text-[#071B49] hover:text-[#641927] transition-colors cursor-pointer"
                    >
                      View Menu & Reserve Table →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* I. Offers & Exclusive Packages — Champagne Ivory Section with Royal Burgundy Accents */}
      <section className="py-16 sm:py-20 bg-[#F4E7D0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#641927]">
                Direct Privileges
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-medium text-[#071B49]">
                Offers & Exclusive Packages
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/offers')}
              className="text-sm font-semibold text-[#071B49] hover:text-[#641927] transition-colors cursor-pointer"
            >
              View All Packages →
            </button>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.offers.map((offer) => (
              <StaggerItem key={offer.id}>
                <div className="luxury-card h-full bg-[#FFFDF8] border border-[#C99A42]/40 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-[#C99A42] font-semibold uppercase tracking-wider">
                        {offer.category}
                      </p>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#641927] text-[#FFFFFF] text-[10px] font-semibold uppercase tracking-wider">
                        Exclusive Offer
                      </span>
                    </div>
                    <h3 className="mt-2 text-2xl font-serif font-medium text-[#071B49]">{offer.title}</h3>
                    <p className="mt-2 text-sm text-[#292A32]/85 leading-relaxed">{offer.description}</p>
                    <p className="mt-3 inline-block px-2.5 py-1 rounded-md bg-[#641927]/10 border border-[#641927]/25 text-xs font-mono font-semibold text-[#641927]">
                      Code: {offer.promoCode}
                    </p>
                    <p className="mt-2 text-xs text-[#292A32]/75">{offer.validityLabel}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#C99A42]/25">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchParams({ ...searchParams, promoCode: offer.promoCode });
                        navigate('/book');
                      }}
                      className="w-full py-2.5 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
                    >
                      Apply Offer to Booking
                    </button>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* J. Dedicated Guest Reviews Section */}
      <ReviewSection />

      {/* K. Dedicated Frequently Asked Questions Section */}
      <FaqSection />

      {/* L. Location & Destination (Royal Midnight Blue Showcase) */}
      <section className="relative overflow-hidden py-16 sm:py-20 bg-[#071B49] text-[#FFFFFF] border-t border-[#C99A42]/40">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#C99A42]">
              Location & Arrival
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-medium text-[#FFFFFF]">
              Destination & Directions
            </h2>
            <p className="mt-3 text-sm text-[#F4E7D0]/90 leading-relaxed">
              Coordinate private airport or railway transfers directly with our reservations desk prior to arrival at {data.brand.hotelName}.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="px-5 py-2.5 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer"
              >
                Directions & Concierge Contact
              </button>
              <button
                type="button"
                onClick={() => navigate('/local-attractions')}
                className="px-5 py-2.5 rounded-full border border-[#C99A42]/60 text-[#FFFFFF] text-xs font-medium hover:bg-[#C99A42] hover:text-[#071B49] transition-colors cursor-pointer"
              >
                Nearby Attractions
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="bg-[#FFFDF8] text-[#292A32] border border-[#C99A42]/45 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#071B49]">{data.brand.hotelName}</p>
                  <p className="text-xs text-[#292A32]/85 mt-0.5">{data.brand.address}</p>
                  <p className="text-xs text-[#292A32]/75 mt-1">Airport & Transfer: {data.brand.airportDistance}</p>
                  <p className="text-xs font-mono text-[#071B49] mt-1">{data.brand.coordinatesLabel}</p>
                </div>
              </div>

              <HotelLocationMap />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
