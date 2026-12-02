import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Mail, MapPin, MessageCircle, Phone, Search, X } from 'lucide-react';
import { HotelLocationMap } from '../components/HotelLocationMap';
import { InquiryForm } from '../components/InquiryForm';
import { MediaFrame } from '../components/MediaFrame';
import { PageHeader } from '../components/PageHeader';
import { useHotel } from '../context/HotelContext';
import { HERO_MEDIA_PATH } from '../data/defaultHotelData';
import { JournalArticle } from '../types/hotel';

export const GalleryPage: React.FC = () => {
  const { data } = useHotel();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categories = [
    'All',
    'Exterior',
    'Lobby & Reception',
    'Rooms & Suites',
    'Restaurants',
    'Swimming Pool',
    'Spa',
    'Events',
    'Surroundings',
  ];

  const items =
    activeCategory === 'All'
      ? data.gallery
      : data.gallery.filter((g) => g.category === activeCategory);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % items.length));
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i === null ? null : (i - 1 + items.length) % items.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, items.length]);

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Visual Archive"
        title="Photo Gallery"
        subtitle="Explore exterior architecture, suites, dining rooms, courtyard fountains, and surroundings. Replace photo slots anytime via Admin CMS."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Gallery' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                setLightboxIdx(null);
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#071B49] text-[#FFFFFF] border-[#C99A42]'
                  : 'bg-[#F4E7D0]/65 border-[#C99A42]/35 text-[#292A32] hover:border-[#C99A42]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group luxury-card text-left bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl overflow-hidden cursor-pointer shadow-sm"
            >
              <MediaFrame
                src={photo.photoUrl}
                alt={photo.title}
                caption={photo.caption}
                aspectClass="aspect-[4/3]"
                imgClassName="object-cover group-hover:scale-105"
              />
              <div className="p-4">
                <p className="text-xs font-semibold text-[#C99A42]">{photo.category}</p>
                <h2 className="mt-1 text-base font-serif font-medium text-[#071B49]">{photo.title}</h2>
              </div>
            </button>
          ))}
        </div>
      </div>

      {lightboxIdx !== null && items[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={items[lightboxIdx].title}
          className="fixed inset-0 z-50 bg-[#071B49]/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="relative max-w-4xl w-full bg-[#FFFDF8] rounded-2xl overflow-hidden border border-[#C99A42]/50 shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3 bg-[#071B49] text-[#FFFFFF] border-b border-[#C99A42]/35">
              <div>
                <p className="text-xs font-semibold text-[#C99A42]">{items[lightboxIdx].category}</p>
                <p className="font-serif text-lg font-medium">{items[lightboxIdx].title}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="w-10 h-10 rounded-full border border-[#C99A42]/45 text-[#FFFFFF] flex items-center justify-center hover:bg-[#C99A42] hover:text-[#071B49] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <MediaFrame
              src={items[lightboxIdx].photoUrl}
              alt={items[lightboxIdx].title}
              caption={items[lightboxIdx].caption}
              aspectClass="aspect-[16/10]"
            />
            <div className="px-5 py-3 bg-[#F4E7D0] flex items-center justify-between text-xs text-[#292A32]">
              <span>{items[lightboxIdx].caption}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + items.length) % items.length)}
                  aria-label="Previous image"
                  className="w-9 h-9 rounded-full border border-[#C99A42]/45 text-[#071B49] flex items-center justify-center bg-[#FFFDF8] hover:border-[#C99A42] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % items.length)}
                  aria-label="Next image"
                  className="w-9 h-9 rounded-full border border-[#C99A42]/45 text-[#071B49] flex items-center justify-center bg-[#FFFDF8] hover:border-[#C99A42] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const JournalPage: React.FC = () => {
  const { data } = useHotel();
  const [selected, setSelected] = useState<JournalArticle | null>(null);

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Editorial & Dispatches"
        title="Travel Journal"
        subtitle="Notes on palace architecture, seasonal regional dining, cultural itineraries, and unhurried hospitality."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Travel Journal' }]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {selected ? (
          <article className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl overflow-hidden max-w-3xl mx-auto shadow-sm">
            <MediaFrame src={selected.photoUrl} alt={selected.title} aspectClass="aspect-[16/9]" />
            <div className="p-6 sm:p-10 space-y-5">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs font-semibold text-[#071B49] hover:text-[#641927] hover:underline cursor-pointer"
              >
                ← Back to All Articles
              </button>
              <p className="text-xs font-semibold text-[#C99A42]">
                {selected.category} · {selected.publishedLabel} · {selected.readTime}
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif font-medium text-[#071B49]">{selected.title}</h2>
              <div className="space-y-4 text-base text-[#292A32]/90 leading-relaxed">
                {selected.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
          </article>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {data.journal.map((post) => (
              <article key={post.id} className="group luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm">
                <div>
                  <MediaFrame src={post.photoUrl} alt={post.title} aspectClass="aspect-[16/10]" />
                  <div className="p-6 sm:p-8">
                    <p className="text-xs font-semibold text-[#C99A42]">
                      {post.category} · {post.publishedLabel} · {post.readTime}
                    </p>
                    <h2 className="mt-2 text-2xl font-serif font-medium text-[#071B49]">{post.title}</h2>
                    <p className="mt-2 text-sm text-[#292A32]/85 leading-relaxed">{post.excerpt}</p>
                  </div>
                </div>
                <div className="px-6 sm:px-8 pb-6">
                  <button
                    type="button"
                    onClick={() => setSelected(post)}
                    className="text-xs font-semibold text-[#071B49] hover:text-[#641927] hover:underline cursor-pointer"
                  >
                    Read Full Essay →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { data } = useHotel();

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Our Story"
        title={`About ${data.brand.hotelName}`}
        subtitle="Brand philosophy, architectural craft, verified hospitality commitments, and property facts."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'About Us' }]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#C99A42]/40">
            <MediaFrame
              src={HERO_MEDIA_PATH}
              alt="Royal Daymanti Palace Hotel architecture"
              aspectClass="aspect-[4/3]"
              imgClassName="object-cover object-[center_20%]"
            />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-3xl font-serif font-medium text-[#071B49]">Hospitality Philosophy</h2>
            <p className="text-sm text-[#292A32]/85 leading-relaxed">
              {data.brand.tagline} Use this narrative section to share your property’s heritage, architectural vision, and personal approach to guest care.
            </p>
            <p className="text-sm text-[#292A32]/85 leading-relaxed">
              Leadership biographies, verified sustainability practices, and official recognitions or certifications can be published once verified—never pre-filled with invented claims.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 shadow-sm">
            <h3 className="text-xl font-serif font-medium text-[#071B49]">Architecture & Design</h3>
            <p className="mt-2 text-xs text-[#292A32]/85 leading-relaxed">
              [Insert verified lead architect, interior design studio, and regional craft materials used across the property.]
            </p>
          </div>
          <div className="luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 shadow-sm">
            <h3 className="text-xl font-serif font-medium text-[#071B49]">Leadership Team</h3>
            <p className="mt-2 text-xs text-[#292A32]/85 leading-relaxed">
              [General Manager & Executive Chef profiles — editable placeholder until verified names & bios are supplied.]
            </p>
          </div>
          <div className="luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 shadow-sm">
            <h3 className="text-xl font-serif font-medium text-[#071B49]">Verified Sustainability & Awards</h3>
            <p className="mt-2 text-xs text-[#292A32]/85 leading-relaxed">
              [Publish only independently verified environmental certifications, energy initiatives, and official hospitality awards.]
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { data } = useHotel();

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Reservations & Concierge"
        title="Contact & Directions"
        subtitle="Reach our reservations desk, concierge, events coordinator, or private transfer team."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Contact Us' }]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 sm:p-8 space-y-4 text-sm shadow-sm">
            <h2 className="text-2xl font-serif font-medium text-[#071B49]">Direct Hospitality Desk</h2>
            <div className="space-y-3 text-xs text-[#292A32]/85">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong className="text-[#071B49] block">Address</strong>{data.brand.address}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong className="text-[#071B49] block">Reservations Telephone</strong>{data.brand.phone}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong className="text-[#071B49] block">WhatsApp Concierge</strong>{data.brand.whatsapp}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong className="text-[#071B49] block">Reservations Email</strong>{data.brand.reservationEmail}</span>
              </p>
            </div>
            <div className="pt-4 border-t border-[#C99A42]/25 text-xs text-[#292A32]/85">
              <p><strong className="text-[#071B49]">Support Hours:</strong> {data.brand.supportHours}</p>
              <p className="mt-1"><strong className="text-[#071B49]">Airport Distance:</strong> {data.brand.airportDistance}</p>
            </div>
          </div>

          <div className="bg-[#FFFDF8] border border-[#C99A42]/40 rounded-2xl p-6 text-xs text-[#292A32]/85 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-serif font-medium text-[#071B49]">Interactive Map & Directions</h3>
              <span className="font-mono text-[11px] text-[#071B49]">{data.brand.coordinatesLabel}</span>
            </div>
            <HotelLocationMap compact />
          </div>
        </div>

        <div className="lg:col-span-7">
          <InquiryForm
            type="general"
            heading="Send an Inquiry to Our Team"
            description="Select your inquiry topic—reservations, private airport transfer, concierge request, or guest feedback."
            submitLabel="Send Message"
            showDateAndGuests
          />
        </div>
      </div>
    </div>
  );
};

export const FaqsPage: React.FC = () => {
  const { data } = useHotel();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(data.faqs[0]?.id || null);

  const filtered = data.faqs.filter(
    (f) =>
      f.question.toLowerCase().includes(query.toLowerCase()) ||
      f.answer.toLowerCase().includes(query.toLowerCase()) ||
      f.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Guest Information"
        title="Frequently Asked Questions"
        subtitle="Answers covering reservations, arrival transfers, dining policies, and accessibility."
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'FAQs' }]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="relative">
          <Search className="w-4 h-4 text-[#C99A42] absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions..."
            aria-label="Search frequently asked questions"
            className="w-full h-11 pl-11 pr-4 bg-[#F4E7D0]/55 border border-[#C99A42]/40 rounded-full text-sm text-[#292A32]"
          />
        </div>

        <div className="space-y-3">
          {filtered.map((faq) => {
            const open = openId === faq.id;
            return (
              <div key={faq.id} className="luxury-card bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl overflow-hidden shadow-sm">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#C99A42]">{faq.category}</p>
                    <h2 className="text-lg font-serif font-medium text-[#071B49] mt-0.5">{faq.question}</h2>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#071B49] shrink-0 transition-transform ${open ? 'rotate-180 text-[#C99A42]' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {open && (
                  <div className="px-6 pb-5 pt-3 text-sm text-[#292A32]/90 leading-relaxed border-t border-[#C99A42]/25 bg-[#FFFDF8]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const LegalPolicyPage: React.FC<{
  kind: 'privacy' | 'terms' | 'cancellation' | 'cookie' | 'accessibility';
}> = ({ kind }) => {
  const { data } = useHotel();

  const meta = {
    privacy: {
      title: 'Privacy Policy',
      subtitle: `How ${data.brand.hotelName} collects, protects, and processes guest reservation and inquiry records.`,
      sections: [
        {
          h: '1. Data Controller & Hospitality Records',
          p: `Personal information submitted through booking requests, table inquiries, or newsletter subscriptions is processed exclusively to fulfill hospitality services for ${data.brand.hotelName} (${data.brand.address}).`,
        },
        {
          h: '2. Payment Security',
          p: 'Raw credit card numbers and CVV codes are never collected or stored on hotel web servers. Live transactions operate solely through PCI-DSS tokenized hosted gateways when configured.',
        },
        {
          h: '3. Guest Rights & Contact',
          p: `Guests may request access, correction, or deletion of personal records by contacting ${data.brand.reservationEmail}.`,
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      subtitle: 'Booking conditions, arrival verification, and property stay guidelines.',
      sections: [
        {
          h: '1. Reservations & PMS Synchronization',
          p: 'Online reservation requests are binding only upon confirmed availability synchronization via the hotel PMS/booking engine and satisfaction of deposit terms.',
        },
        {
          h: '2. Check-In, Check-Out & Identification',
          p: `Standard check-in is ${data.brand.checkInTime} and check-out is ${data.brand.checkOutTime}. Government-issued photo identification is required upon arrival.`,
        },
        {
          h: '3. Interactive Maps & Location Services',
          p: 'This site integrates Google Maps Platform features and content. Use of interactive maps and place searches is subject to the Google Maps/Google Earth Additional Terms of Service (https://maps.google.com/help/terms_maps/) and Google Privacy Policy (https://policies.google.com/privacy).',
        },
      ],
    },
    cancellation: {
      title: 'Cancellation Policy',
      subtitle: 'Flexible, seasonal, and advance-purchase modification & cancellation terms.',
      sections: [
        {
          h: '1. Standard & Advance Purchase Terms',
          p: '[Insert verified free-cancellation cutoff window, e.g., 7 or 14 days prior to arrival, no-show fees, and non-refundable seasonal rate terms.]',
        },
        {
          h: '2. Requesting Changes Online',
          p: 'Guests can submit modification or cancellation requests anytime using their reservation reference and email on the Manage Reservation page.',
        },
      ],
    },
    cookie: {
      title: 'Cookie Policy',
      subtitle: 'Essential session storage and optional hospitality analytics preferences.',
      sections: [
        {
          h: '1. Essential Session Cookies',
          p: 'Used strictly to preserve booking search selections, guest portal sessions, and form security.',
        },
        {
          h: '2. Optional Analytics',
          p: 'Google Analytics 4 measurement remains disabled unless explicitly enabled by property configuration and guest consent.',
        },
      ],
    },
    accessibility: {
      title: 'Accessibility Statement',
      subtitle: 'Our commitment to WCAG 2.2 AA digital accessibility and physical property inclusivity.',
      sections: [
        {
          h: '1. Digital Conformance Target',
          p: 'This website targets WCAG 2.2 AA standards, including full keyboard navigation, visible focus indicators, semantic headings, ARIA labels, and high-contrast typography.',
        },
        {
          h: '2. Property Accessibility Assistance',
          p: `For accessible suite configurations, step-free dining routes, or arrival assistance, please contact ${data.brand.phone} or ${data.brand.reservationEmail}.`,
        },
      ],
    },
  }[kind];

  return (
    <div className="bg-[#FFFDF8]">
      <PageHeader
        kicker="Policies & Governance"
        title={meta.title}
        subtitle={meta.subtitle}
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: meta.title }]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 sm:p-10 space-y-6 shadow-sm">
          {meta.sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-xl font-serif font-medium text-[#071B49]">{s.h}</h2>
              <p className="mt-2 text-sm text-[#292A32]/85 leading-relaxed">{s.p}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
