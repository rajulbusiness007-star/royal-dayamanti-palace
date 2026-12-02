import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { Reveal, StaggerGrid, StaggerItem } from './Reveal';

export const ReviewSection: React.FC = () => {
  const { data } = useHotel();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [origin, setOrigin] = useState('');
  const [rating, setRating] = useState('5 / 5');
  const [quote, setQuote] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'feedback',
          name,
          email,
          subject: `Guest Stay Review (${rating}) – ${origin || 'Guest'}`,
          message: `Rating: ${rating}\nOrigin/Stay: ${origin}\nReview: ${quote}`,
          websiteUrl: honeypot,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not submit your feedback.');
      } else {
        setSubmitted(true);
        setName('');
        setEmail('');
        setOrigin('');
        setQuote('');
      }
    } catch {
      setError('Network error while submitting review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="py-16 sm:py-20 bg-[#FFFDF8] border-t border-[#C99A42]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#C99A42]">
              Guest Reviews & Reflections
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-medium text-[#071B49]">
              Verified Guest Reviews
            </h2>
            <p className="mt-2 text-sm text-[#292A32]/80 leading-relaxed">
              Only authentic, staff-verified guest reviews and connected platform feedback are published here.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((v) => !v);
              setSubmitted(false);
            }}
            className="px-5 py-2.5 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4 text-[#071B49]" aria-hidden="true" />
            <span>{showForm ? 'Close Review Form' : 'Submit Stay Feedback'}</span>
          </button>
        </Reveal>

        <AnimatePresence initial={false}>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mb-10 bg-[#F4E7D0] border border-[#C99A42]/45 rounded-2xl p-6 sm:p-8 max-w-3xl shadow-sm"
            >
              {submitted ? (
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#C99A42] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-xl font-serif font-medium text-[#071B49]">Thank You for Your Review</h3>
                    <p className="mt-1 text-xs text-[#292A32]/85 leading-relaxed">
                      Your stay feedback has been routed to our hospitality team for verification in the Staff Admin console prior to publication.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="hidden" aria-hidden="true">
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>
                  <h3 className="text-2xl font-serif font-medium text-[#071B49]">Share Your Stay Experience</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#071B49] mb-1">Guest Name *</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#071B49] mb-1">Verification Email *</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#071B49] mb-1">City & Month of Stay</label>
                      <input
                        type="text"
                        placeholder="e.g. New Delhi · October 2026"
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#071B49] mb-1">Overall Impression</label>
                      <select
                        value={rating}
                        onChange={(e) => setRating(e.target.value)}
                        className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                      >
                        <option value="5 / 5">5 / 5 — Extraordinary</option>
                        <option value="4 / 5">4 / 5 — Very Good</option>
                        <option value="3 / 5">3 / 5 — Satisfactory</option>
                        <option value="2 / 5">2 / 5 — Needs Attention</option>
                        <option value="1 / 5">1 / 5 — Unsatisfactory</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#071B49] mb-1">Your Review *</label>
                    <textarea
                      rows={3}
                      required
                      value={quote}
                      onChange={(e) => setQuote(e.target.value)}
                      placeholder="Share highlights of your suite, dining, spa, or concierge experience..."
                      className="w-full p-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
                    />
                  </div>
                  {error && <p role="alert" className="text-xs text-[#FFFFFF] bg-[#641927] px-3 py-2 rounded-lg">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-full btn-royal-gold text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit Review for Verification'}
                  </button>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.testimonials.map((item) => (
            <StaggerItem key={item.id}>
              <article className="luxury-card h-full bg-[#F4E7D0] border border-[#C99A42]/35 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-[#292A32]/80">
                    <span className="font-mono font-semibold text-[#071B49]">{item.ratingLabel}</span>
                    <span className="inline-flex items-center gap-1 text-[#292A32]/80">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
                      <span>{item.verified ? 'Verified Guest' : 'Editable Review Slot'}</span>
                    </span>
                  </div>
                  <blockquote className="mt-4 text-base text-[#292A32] leading-relaxed italic font-serif">
                    “{item.quote}”
                  </blockquote>
                </div>
                <footer className="mt-5 pt-4 border-t border-[#C99A42]/25 text-xs text-[#292A32]/80">
                  <span className="font-semibold text-[#071B49]">{item.guestName}</span> · {item.origin} · {item.platform}
                </footer>
              </article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
};
