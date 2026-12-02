import React, { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

export const Footer: React.FC = () => {
  const { data, navigate, language } = useHotel();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [cookieChoice, setCookieChoice] = useState<'pending' | 'accepted' | 'essential'>('accepted');
  const [showCookieBar, setShowCookieBar] = useState(true);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, consentGiven: consent, language }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || 'Could not subscribe.' });
      } else {
        setFeedback({ type: 'ok', text: json.message || 'Subscribed successfully.' });
        setEmail('');
        setConsent(false);
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error while submitting subscription.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <footer className="bg-[#071B49] text-[#FFFFFF] border-t border-[#C99A42]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {/* Newsletter & Editorial Statement */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-[#C99A42]/25">
            <div className="lg:col-span-5">
              <p className="text-xs tracking-[0.26em] uppercase text-[#C99A42] font-semibold">
                {data.brand.brandWordmark} · {data.brand.location}
              </p>
              <h2 className="text-3xl font-serif font-medium mt-2 text-[#FFFFFF]">
                Receive Seasonal Dispatches & Private Offers
              </h2>
              <p className="mt-3 text-sm text-[#FFFFFF]/80 leading-relaxed max-w-md">
                Occasional letters from {data.brand.hotelName} sharing new culinary seasons, wellness residencies, and advance booking privileges.
              </p>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleNewsletter}
                className="bg-[#FFFDF8] text-[#292A32] border border-[#C99A42]/40 rounded-2xl p-6 shadow-md"
              >
                <div className="flex flex-col sm:flex-row gap-3">
                  <label htmlFor="footer-newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 h-11 px-4 bg-[#F4E7D0]/60 border border-[#C99A42]/35 rounded-full text-sm text-[#292A32] placeholder:text-[#292A32]/60 transition-colors focus:bg-[#FFFDF8] focus:border-[#C99A42]"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-11 px-6 rounded-full btn-royal-gold text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <span>{submitting ? 'Submitting...' : 'Subscribe'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <label className="mt-3 flex items-start gap-2.5 text-xs text-[#292A32]/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 rounded border-[#C99A42] accent-[#071B49]"
                  />
                  <span>
                    I consent to receive hospitality communications from {data.brand.hotelName} in accordance with the{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/privacy-policy')}
                      className="underline text-[#071B49] font-medium hover:text-[#C99A42] transition-colors cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                    . Unsubscribe at any time.
                  </span>
                </label>

                {feedback && (
                  <p
                    role="status"
                    className={`mt-3 text-xs font-medium ${
                      feedback.type === 'ok' ? 'text-[#071B49]' : 'text-[#641927]'
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Sitemap Columns */}
          <div className="py-12 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-8 text-sm">
            <div className="col-span-2 sm:col-span-4 lg:col-span-1">
              <p className="font-semibold tracking-[0.25em] uppercase text-base text-[#FFFFFF]">
                {data.brand.brandWordmark}
              </p>
              <p className="mt-3 text-xs text-[#F4E7D0] leading-relaxed">{data.brand.hotelName}</p>
              <p className="mt-1 text-xs text-[#FFFFFF]/75 leading-relaxed">{data.brand.address}</p>
              <div className="mt-4 space-y-1.5 text-xs text-[#FFFFFF]/85">
                <p>Tel: {data.brand.phone}</p>
                <p>WhatsApp: {data.brand.whatsapp}</p>
                <p>Reservations: {data.brand.reservationEmail}</p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#C99A42] mb-3 font-sans">
                The Hotel
              </h3>
              <ul className="space-y-2 text-[#FFFFFF]/80">
                <li><button type="button" onClick={() => navigate('/about')} className="hover:text-[#C99A42] transition-colors cursor-pointer">About Us</button></li>
                <li><button type="button" onClick={() => navigate('/rooms')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Rooms & Suites</button></li>
                <li><button type="button" onClick={() => navigate('/offers')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Offers & Packages</button></li>
                <li><button type="button" onClick={() => navigate('/gallery')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Photo Gallery</button></li>
                <li><button type="button" onClick={() => navigate('/journal')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Travel Journal</button></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#C99A42] mb-3 font-sans">
                Experiences
              </h3>
              <ul className="space-y-2 text-[#FFFFFF]/80">
                <li><button type="button" onClick={() => navigate('/dining')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Restaurants & Dining</button></li>
                <li><button type="button" onClick={() => navigate('/spa-wellness')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Spa & Wellness</button></li>
                <li><button type="button" onClick={() => navigate('/pool-fitness')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Pool & Fitness</button></li>
                <li><button type="button" onClick={() => navigate('/experiences')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Curated Experiences</button></li>
                <li><button type="button" onClick={() => navigate('/local-attractions')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Local Attractions</button></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#C99A42] mb-3 font-sans">
                Reservations & Events
              </h3>
              <ul className="space-y-2 text-[#FFFFFF]/80">
                <li><button type="button" onClick={() => navigate('/book')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Book Your Stay</button></li>
                <li><button type="button" onClick={() => navigate('/manage-reservation')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Manage Reservation</button></li>
                <li><button type="button" onClick={() => navigate('/guest-portal')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Guest Account</button></li>
                <li><button type="button" onClick={() => navigate('/meetings-events')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Meetings & Events</button></li>
                <li><button type="button" onClick={() => navigate('/weddings-celebrations')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Weddings</button></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#C99A42] mb-3 font-sans">
                Support & Policies
              </h3>
              <ul className="space-y-2 text-[#FFFFFF]/80">
                <li><button type="button" onClick={() => navigate('/contact')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Contact & Directions</button></li>
                <li><button type="button" onClick={() => navigate('/faqs')} className="hover:text-[#C99A42] transition-colors cursor-pointer">FAQs</button></li>
                <li><button type="button" onClick={() => navigate('/admin')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Staff Admin CMS</button></li>
                <li><button type="button" onClick={() => navigate('/privacy-policy')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Privacy Policy</button></li>
                <li><button type="button" onClick={() => navigate('/terms-conditions')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Terms & Conditions</button></li>
                <li><button type="button" onClick={() => navigate('/cancellation-policy')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Cancellation Policy</button></li>
                <li><button type="button" onClick={() => navigate('/accessibility')} className="hover:text-[#C99A42] transition-colors cursor-pointer">Accessibility</button></li>
              </ul>
            </div>
          </div>

          {/* Bottom Editorial Strip */}
          <div className="pt-8 border-t border-[#C99A42]/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFFFFF]/75">
            <div className="flex items-center gap-4">
              <span className="font-semibold tracking-[0.24em] uppercase text-[#C99A42]">
                {data.brand.brandWordmark}
              </span>
              <span aria-hidden="true" className="text-[#C99A42]">—</span>
              <span className="tracking-[0.2em] uppercase text-[#F4E7D0]">Luxury · Comfort · Elegance</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => navigate('/cookie-policy')} className="hover:text-[#C99A42] transition-colors cursor-pointer">
                Cookie Policy ({cookieChoice === 'accepted' ? 'All' : 'Essential'})
              </button>
              <a href="/sitemap.xml" className="hover:text-[#C99A42] transition-colors">
                XML Sitemap
              </a>
              <span>© {new Date().getFullYear()} {data.brand.hotelName}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Compact Cookie Consent Banner */}
      {showCookieBar && (
        <div
          role="region"
          aria-label="Cookie preferences"
          className="fixed bottom-4 left-4 z-30 max-w-sm bg-[#071B49] border border-[#C99A42]/50 rounded-xl p-4 shadow-xl text-xs text-[#FFFFFF]"
        >
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#FFFFFF]">Privacy & Cookie Preferences</p>
              <p className="mt-1 text-[#FFFFFF]/80 leading-relaxed">
                Essential session cookies keep booking inquiries secure. Analytics remain optional.{' '}
                <button
                  type="button"
                  onClick={() => navigate('/cookie-policy')}
                  className="underline text-[#C99A42] hover:text-[#F4E7D0] cursor-pointer"
                >
                  Read Cookie Policy
                </button>
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCookieChoice('accepted');
                    setShowCookieBar(false);
                  }}
                  className="px-3.5 py-1.5 rounded-full btn-royal-gold font-semibold cursor-pointer"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCookieChoice('essential');
                    setShowCookieBar(false);
                  }}
                  className="px-3.5 py-1.5 rounded-full border border-[#C99A42]/50 text-[#FFFFFF] font-medium hover:border-[#C99A42] hover:text-[#C99A42] transition-colors cursor-pointer"
                >
                  Essential Only
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
