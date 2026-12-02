import React from 'react';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

interface PageHeaderProps {
  kicker: string;
  title: string;
  subtitle: string;
  breadcrumbs: Array<{ label: string; path?: string }>;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ kicker, title, subtitle, breadcrumbs }) => {
  const { navigate } = useHotel();

  return (
    <section className="relative overflow-hidden pt-28 pb-14 bg-[#071B49] text-[#FFFFFF] border-b border-[#C99A42]/40">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#F4E7D0]/80 mb-5">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.label}>
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />}
              {crumb.path ? (
                <button
                  type="button"
                  onClick={() => navigate(crumb.path!)}
                  className="hover:text-[#C99A42] transition-colors cursor-pointer"
                >
                  {crumb.label}
                </button>
              ) : (
                <span className="text-[#C99A42] font-medium">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#C99A42]">{kicker}</p>
          <h1 className="mt-2 text-4xl sm:text-5xl font-serif font-medium text-[#FFFFFF] max-w-3xl leading-[1.1]">
            {title}
          </h1>
          <p className="mt-4 text-base text-[#FFFFFF]/80 max-w-2xl leading-relaxed">{subtitle}</p>
          <div className="mt-6 h-[2px] w-16 rounded-full bg-[#C99A42]" aria-hidden="true" />
        </motion.div>
      </div>
    </section>
  );
};
