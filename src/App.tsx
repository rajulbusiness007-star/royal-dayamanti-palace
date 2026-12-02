/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ConciergeChatWidget } from './components/ConciergeChatWidget';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ScrollProgressBar } from './components/Reveal';
import { HotelProvider, useHotel } from './context/HotelContext';
import { resolvePageSeo } from './utils/seo';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BookStayPage, BookingConfirmationPage, ManageReservationPage } from './pages/BookingPages';
import { GuestPortalPage } from './pages/GuestPortalPage';
import { HomePage } from './pages/HomePage';
import {
  DiningDetailPage,
  DiningListPage,
  ExperiencesPage,
  LocalAttractionsPage,
  MeetingsEventsPage,
  OffersPage,
  PoolFitnessPage,
  SpaWellnessPage,
  WeddingsPage,
} from './pages/HospitalityPages';
import { RoomDetailPage, RoomsListPage } from './pages/RoomsPage';
import {
  AboutPage,
  ContactPage,
  FaqsPage,
  GalleryPage,
  JournalPage,
  LegalPolicyPage,
} from './pages/StoryAndSupportPages';

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLinkTag(rel: string, href: string): void {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const RouteView: React.FC = () => {
  const { currentPath, data } = useHotel();

  useEffect(() => {
    const resolved = resolvePageSeo(currentPath, data, window.location.origin);

    document.title = resolved.title;
    upsertMetaTag('name', 'description', resolved.description);
    upsertMetaTag('name', 'robots', resolved.robots);
    upsertLinkTag('canonical', resolved.canonicalUrl);

    upsertMetaTag('property', 'og:type', resolved.ogType);
    upsertMetaTag('property', 'og:site_name', resolved.ogSiteName);
    upsertMetaTag('property', 'og:title', resolved.ogTitle);
    upsertMetaTag('property', 'og:description', resolved.ogDescription);
    upsertMetaTag('property', 'og:url', resolved.canonicalUrl);
    upsertMetaTag('property', 'og:image', resolved.ogImage);

    upsertMetaTag('name', 'twitter:card', resolved.twitterCard);
    upsertMetaTag('name', 'twitter:title', resolved.ogTitle);
    upsertMetaTag('name', 'twitter:description', resolved.ogDescription);
    upsertMetaTag('name', 'twitter:image', resolved.ogImage);

    const existingVerification = document.head.querySelector('meta[name="google-site-verification"]');
    if (resolved.gscVerificationMeta.trim()) {
      upsertMetaTag('name', 'google-site-verification', resolved.gscVerificationMeta.trim());
    } else if (existingVerification) {
      existingVerification.remove();
    }
  }, [currentPath, data]);

  if (currentPath === '/') return <HomePage />;
  if (currentPath === '/about') return <AboutPage />;
  if (currentPath === '/rooms') return <RoomsListPage />;
  if (currentPath.startsWith('/rooms/')) {
    return <RoomDetailPage slug={currentPath.replace('/rooms/', '')} />;
  }
  if (currentPath === '/offers') return <OffersPage />;
  if (currentPath === '/dining') return <DiningListPage />;
  if (currentPath.startsWith('/dining/')) {
    return <DiningDetailPage slug={currentPath.replace('/dining/', '')} />;
  }
  if (currentPath === '/spa-wellness') return <SpaWellnessPage />;
  if (currentPath === '/pool-fitness') return <PoolFitnessPage />;
  if (currentPath === '/experiences') return <ExperiencesPage />;
  if (currentPath === '/local-attractions') return <LocalAttractionsPage />;
  if (currentPath === '/meetings-events') return <MeetingsEventsPage />;
  if (currentPath === '/weddings-celebrations') return <WeddingsPage />;
  if (currentPath === '/gallery') return <GalleryPage />;
  if (currentPath === '/journal') return <JournalPage />;
  if (currentPath === '/contact') return <ContactPage />;
  if (currentPath === '/faqs') return <FaqsPage />;
  if (currentPath === '/book') return <BookStayPage />;
  if (currentPath === '/booking-confirmation') return <BookingConfirmationPage />;
  if (currentPath === '/manage-reservation') return <ManageReservationPage />;
  if (currentPath === '/guest-portal') return <GuestPortalPage />;
  if (currentPath === '/admin') return <AdminDashboardPage />;
  if (currentPath === '/privacy-policy') return <LegalPolicyPage kind="privacy" />;
  if (currentPath === '/terms-conditions') return <LegalPolicyPage kind="terms" />;
  if (currentPath === '/cancellation-policy') return <LegalPolicyPage kind="cancellation" />;
  if (currentPath === '/cookie-policy') return <LegalPolicyPage kind="cookie" />;
  if (currentPath === '/accessibility') return <LegalPolicyPage kind="accessibility" />;

  return <HomePage />;
};

const AppShell: React.FC = () => {
  const { currentPath } = useHotel();
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = React.useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF8] text-[#292A32]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#071B49] focus:text-[#FFFFFF] focus:border focus:border-[#C99A42] focus:rounded-lg"
      >
        Skip to main content
      </a>
      {mapsQuotaExceeded && (
        <div
          role="status"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <ScrollProgressBar />
      <Header />
      <main id="main-content" className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            <RouteView />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <ConciergeChatWidget />
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HotelProvider>
        <AppShell />
      </HotelProvider>
    </MotionConfig>
  );
}
