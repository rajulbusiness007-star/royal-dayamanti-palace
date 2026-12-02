import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Globe, Menu, X } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { CURRENCY_SYMBOLS, LANGUAGE_LABELS, UI_COPY } from '../i18n/translations';
import { CurrencyCode, LanguageCode } from '../types/hotel';

export const Header: React.FC = () => {
  const {
    data,
    currentPath,
    navigate,
    language,
    setLanguage,
    currency,
    setCurrency,
    sitemapOpen,
    setSitemapOpen,
  } = useHotel();
  const [scrolled, setScrolled] = useState(false);

  const isHome = currentPath === '/';
  const copy = UI_COPY[language];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTransparentHeroNav = isHome && !scrolled && !sitemapOpen;

  const navLinks = [
    { label: copy.navHome, path: '/' },
    { label: copy.navRooms, path: '/rooms' },
    { label: copy.navDining, path: '/dining' },
    { label: copy.navExperiences, path: '/experiences' },
    { label: copy.navContact, path: '/contact' },
  ];

  const sitemapGroups = [
    {
      title: 'Stay & Reservations',
      links: [
        { label: 'Home', path: '/' },
        { label: 'Rooms & Suites', path: '/rooms' },
        { label: 'Offers & Packages', path: '/offers' },
        { label: 'Book Your Stay', path: '/book' },
        { label: 'Manage Reservation', path: '/manage-reservation' },
        { label: 'Guest Login / Register', path: '/guest-portal' },
      ],
    },
    {
      title: 'Culinary, Spa & Resort',
      links: [
        { label: 'Restaurants & Dining', path: '/dining' },
        { label: 'Spa & Wellness', path: '/spa-wellness' },
        { label: 'Swimming Pool & Fitness', path: '/pool-fitness' },
        { label: 'Experiences & Activities', path: '/experiences' },
        { label: 'Local Attractions', path: '/local-attractions' },
      ],
    },
    {
      title: 'Gatherings & Stories',
      links: [
        { label: 'Meetings & Events', path: '/meetings-events' },
        { label: 'Weddings & Celebrations', path: '/weddings-celebrations' },
        { label: 'Photo Gallery', path: '/gallery' },
        { label: 'Travel Journal', path: '/journal' },
        { label: 'About the Hotel', path: '/about' },
      ],
    },
    {
      title: 'Support, Staff & Legal',
      links: [
        { label: 'Contact Us', path: '/contact' },
        { label: 'FAQs', path: '/faqs' },
        { label: 'Staff Admin CMS', path: '/admin' },
        { label: 'Privacy Policy', path: '/privacy-policy' },
        { label: 'Terms & Conditions', path: '/terms-conditions' },
        { label: 'Cancellation Policy', path: '/cancellation-policy' },
        { label: 'Cookie Policy', path: '/cookie-policy' },
        { label: 'Accessibility Statement', path: '/accessibility' },
      ],
    },
  ];

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 text-[#FFFFFF] ${
          isTransparentHeroNav
            ? 'bg-gradient-to-b from-[#071B49]/85 via-[#071B49]/40 to-transparent'
            : 'bg-[#071B49]/95 backdrop-blur-md border-b border-[#C99A42]/35 shadow-md'
        }`}
      >
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-[11px] sm:text-sm md:text-base font-semibold tracking-[0.1em] sm:tracking-[0.16em] uppercase whitespace-nowrap shrink-0 text-[#FFFFFF] hover:text-[#C99A42] transition-colors cursor-pointer"
          >
            {data.brand.brandWordmark || 'ROYAL DAYMANTI PALACE HOTEL'}
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7 text-sm font-medium">
            {navLinks.map((item) => {
              const active = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-200 cursor-pointer ${
                    active
                      ? 'border-[#C99A42] text-[#C99A42]'
                      : 'border-transparent text-[#FFFFFF]/90 hover:text-[#C99A42] hover:border-[#C99A42]/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSitemapOpen(true)}
              className="whitespace-nowrap shrink-0 py-1 inline-flex items-center gap-1.5 text-[#FFFFFF]/90 hover:text-[#C99A42] transition-colors duration-200 cursor-pointer"
            >
              <Menu className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
              <span>{copy.navMenu}</span>
            </button>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSitemapOpen(true)}
              aria-label="Open full site navigation"
              className="lg:hidden p-2 rounded-full border border-[#C99A42]/50 text-[#FFFFFF] hover:border-[#C99A42] hover:text-[#C99A42] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/book')}
              className="px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer btn-royal-gold"
            >
              <span>{copy.bookStay}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Architectural Full Sitemap & Preferences Drawer */}
      <AnimatePresence>
        {sitemapOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Full website directory and preferences"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#071B49]/70 backdrop-blur-sm flex justify-end"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSitemapOpen(false);
            }}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl bg-[#071B49] text-[#FFFFFF] h-full overflow-y-auto p-6 sm:p-10 shadow-2xl border-l border-[#C99A42]/40"
            >
              <div className="flex items-center justify-between pb-6 border-b border-[#C99A42]/30">
                <div>
                  <p className="text-xs tracking-[0.22em] uppercase text-[#C99A42]">{data.brand.hotelName}</p>
                  <p className="text-2xl font-serif font-medium mt-1 text-[#FFFFFF]">
                    {data.brand.brandWordmark} Directory
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSitemapOpen(false)}
                  aria-label="Close menu"
                  className="w-11 h-11 rounded-full border border-[#C99A42]/45 text-[#FFFFFF] flex items-center justify-center hover:bg-[#C99A42] hover:text-[#071B49] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Language & Currency Bar */}
              <div className="py-5 border-b border-[#C99A42]/25 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
                  <label htmlFor="drawer-lang" className="text-xs font-medium uppercase tracking-wider text-[#F4E7D0]">
                    Language
                  </label>
                  <select
                    id="drawer-lang"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                    className="bg-[#FFFDF8] text-[#292A32] border border-[#C99A42]/45 rounded-lg px-2.5 py-1.5 text-sm"
                  >
                    {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                      <option key={code} value={code}>
                        {LANGUAGE_LABELS[code]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="drawer-currency" className="text-xs font-medium uppercase tracking-wider text-[#F4E7D0]">
                    Display Currency
                  </label>
                  <select
                    id="drawer-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                    className="bg-[#FFFDF8] text-[#292A32] border border-[#C99A42]/45 rounded-lg px-2.5 py-1.5 text-sm"
                  >
                    {(Object.keys(CURRENCY_SYMBOLS) as CurrencyCode[]).map((code) => (
                      <option key={code} value={code}>
                        {code} ({CURRENCY_SYMBOLS[code]})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Categorized 26-Page Navigation */}
              <div className="py-8 grid grid-cols-1 sm:grid-cols-2 gap-8">
                {sitemapGroups.map((group) => (
                  <div key={group.title}>
                    <h2 className="text-xs font-semibold tracking-widest uppercase text-[#C99A42] mb-3">
                      {group.title}
                    </h2>
                    <ul className="space-y-2.5">
                      {group.links.map((link) => (
                        <li key={link.path}>
                          <button
                            type="button"
                            onClick={() => navigate(link.path)}
                            className={`text-left text-sm transition-colors cursor-pointer ${
                              currentPath === link.path
                                ? 'text-[#C99A42] font-semibold'
                                : 'text-[#FFFFFF]/85 hover:text-[#C99A42]'
                            }`}
                          >
                            {link.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-[#C99A42]/30 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-[#F4E7D0]">
                  <p>Reservations: {data.brand.phone}</p>
                  <p className="mt-0.5 text-[#FFFFFF]/80">{data.brand.reservationEmail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/book')}
                  className="px-6 py-3 rounded-full btn-royal-gold text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{copy.bookStay}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
