import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import { Reveal } from './Reveal';

export const FaqSection: React.FC = () => {
  const { data, navigate } = useHotel();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [openId, setOpenId] = useState<string | null>(data.faqs[0]?.id || null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(data.faqs.map((f) => f.category)))],
    [data.faqs]
  );

  const visibleFaqs = useMemo(
    () =>
      selectedCategory === 'All'
        ? data.faqs
        : data.faqs.filter((f) => f.category === selectedCategory),
    [data.faqs, selectedCategory]
  );

  return (
    <section id="faqs" className="py-16 sm:py-20 bg-[#F4E7D0] border-t border-[#C99A42]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <Reveal className="lg:col-span-5">
          <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#C99A42]">
            Guest Information
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-serif font-medium text-[#071B49]">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-[#292A32]/85 leading-relaxed">
            Essential guidance on check-in timings, private airport transfers, direct reservation policies, and accessibility support.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#C99A42] text-[#071B49] border-[#C99A42] shadow-sm'
                    : 'bg-[#FFFDF8] border-[#C99A42]/35 text-[#292A32] hover:border-[#C99A42]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => navigate('/faqs')}
              className="inline-flex items-center gap-1.5 text-[#071B49] hover:text-[#641927] transition-colors cursor-pointer"
            >
              <span>Search All FAQs</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-1.5 text-[#071B49] hover:text-[#641927] underline underline-offset-4 decoration-[#C99A42] transition-colors cursor-pointer"
            >
              <span>Contact Concierge</span>
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-7 space-y-3">
          {visibleFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="luxury-card bg-[#FFFDF8] border border-[#C99A42]/35 rounded-2xl overflow-hidden shadow-sm"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C99A42]">{faq.category}</p>
                    <h3 className="text-lg font-serif font-medium text-[#071B49] mt-0.5">{faq.question}</h3>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#071B49] shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-[#C99A42]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="px-6 pb-5 pt-3 text-sm text-[#292A32]/85 leading-relaxed border-t border-[#C99A42]/20 bg-[#FFFDF8]"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
};
