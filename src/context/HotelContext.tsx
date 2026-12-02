import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_HOTEL_DATA } from '../data/defaultHotelData';
import { normalizeSeoConfig } from '../utils/seo';
import {
  CurrencyCode,
  GuestUser,
  HotelDatabaseState,
  LanguageCode,
  ReservationRecord,
} from '../types/hotel';

export interface BookingSearchParams {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomsCount: number;
  promoCode: string;
  corporateCode: string;
}

interface HotelContextValue {
  data: HotelDatabaseState;
  pmsConfigured: boolean;
  stripeConfigured: boolean;
  loadingData: boolean;
  refreshData: () => Promise<void>;
  setHotelDataLocal: (next: HotelDatabaseState) => void;
  currentPath: string;
  queryString: string;
  navigate: (to: string) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  currency: CurrencyCode;
  setCurrency: (curr: CurrencyCode) => void;
  searchParams: BookingSearchParams;
  setSearchParams: (next: BookingSearchParams) => void;
  latestReservation: ReservationRecord | null;
  setLatestReservation: (res: ReservationRecord | null) => void;
  guestToken: string | null;
  guestUser: GuestUser | null;
  setGuestSession: (token: string | null, user: GuestUser | null) => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  sitemapOpen: boolean;
  setSitemapOpen: (open: boolean) => void;
}

function getDefaultDates(): { checkIn: string; checkOut: string } {
  const today = new Date();
  const inDate = new Date(today);
  inDate.setDate(today.getDate() + 14);
  const outDate = new Date(inDate);
  outDate.setDate(inDate.getDate() + 3);
  return {
    checkIn: inDate.toISOString().slice(0, 10),
    checkOut: outDate.toISOString().slice(0, 10),
  };
}

const HotelContext = createContext<HotelContextValue | null>(null);

export const HotelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<HotelDatabaseState>(DEFAULT_HOTEL_DATA);
  const [pmsConfigured, setPmsConfigured] = useState(false);
  const [stripeConfigured, setStripeConfigured] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [queryString, setQueryString] = useState<string>(() => window.location.search || '');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [currency, setCurrency] = useState<CurrencyCode>('EUR');

  const defaultDates = getDefaultDates();
  const [searchParams, setSearchParams] = useState<BookingSearchParams>({
    checkIn: defaultDates.checkIn,
    checkOut: defaultDates.checkOut,
    adults: 2,
    children: 0,
    roomsCount: 1,
    promoCode: '',
    corporateCode: '',
  });

  const [latestReservation, setLatestReservation] = useState<ReservationRecord | null>(null);
  const [guestToken, setGuestToken] = useState<string | null>(null);
  const [guestUser, setGuestUser] = useState<GuestUser | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [sitemapOpen, setSitemapOpen] = useState(false);

  const refreshData = useCallback(async () => {
    try {
      const res = await fetch('/api/hotel-data');
      if (!res.ok) return;
      const json = await res.json();
      const { integrations, ...rest } = json;
      const hydrated = rest as HotelDatabaseState;
      hydrated.seo = normalizeSeoConfig(hydrated.seo, DEFAULT_HOTEL_DATA.seo);
      setData(hydrated);
      if (integrations) {
        setPmsConfigured(Boolean(integrations.pmsConfigured));
        setStripeConfigured(Boolean(integrations.stripeConfigured));
      }
    } catch {
      // Keep default fallback data if offline
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
      setQueryString(window.location.search || '');
      setSitemapOpen(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const [pathOnly, search] = to.split('?');
    const normalizedPath = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`;
    const fullUrl = search ? `${normalizedPath}?${search}` : normalizedPath;
    if (window.location.pathname + window.location.search !== fullUrl) {
      window.history.pushState({}, '', fullUrl);
    }
    setCurrentPath(normalizedPath);
    setQueryString(search ? `?${search}` : '');
    setSitemapOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setGuestSession = useCallback((token: string | null, user: GuestUser | null) => {
    setGuestToken(token);
    setGuestUser(user);
  }, []);

  return (
    <HotelContext.Provider
      value={{
        data,
        pmsConfigured,
        stripeConfigured,
        loadingData,
        refreshData,
        setHotelDataLocal: setData,
        currentPath,
        queryString,
        navigate,
        language,
        setLanguage,
        currency,
        setCurrency,
        searchParams,
        setSearchParams,
        latestReservation,
        setLatestReservation,
        guestToken,
        guestUser,
        setGuestSession,
        adminToken,
        setAdminToken,
        sitemapOpen,
        setSitemapOpen,
      }}
    >
      {children}
    </HotelContext.Provider>
  );
};

export function useHotel(): HotelContextValue {
  const ctx = useContext(HotelContext);
  if (!ctx) throw new Error('useHotel must be used inside HotelProvider');
  return ctx;
}
