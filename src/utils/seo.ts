import { DEFAULT_HOTEL_DATA, DEFAULT_OG_IMAGE_PATH, DEFAULT_PAGE_SEO } from '../data/defaultHotelData.ts';
import type { HotelDatabaseState, PageSeoConfig, SeoConfig } from '../types/hotel.ts';

export interface ResolvedPageSeo {
  path: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: 'website' | 'article' | 'place';
  ogSiteName: string;
  twitterCard: 'summary_large_image' | 'summary';
  canonicalUrl: string;
  robots: string;
  gscVerificationMeta: string;
}

export function normalizePagePath(path: string): string {
  const trimmed = (path || '/').trim();
  if (!trimmed) return '/';
  const withSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (withSlash.length > 1 && withSlash.endsWith('/')) {
    return withSlash.slice(0, -1);
  }
  return withSlash;
}

export function normalizeSeoConfig(
  incoming?: Partial<SeoConfig> | null,
  fallback: SeoConfig = DEFAULT_HOTEL_DATA.seo
): SeoConfig {
  const basePages = fallback.pages ?? DEFAULT_PAGE_SEO;
  const incomingPages = incoming?.pages ?? {};
  const mergedPages: Record<string, PageSeoConfig> = {};

  const allKeys = new Set([...Object.keys(DEFAULT_PAGE_SEO), ...Object.keys(basePages), ...Object.keys(incomingPages)]);
  for (const rawKey of allKeys) {
    const key = normalizePagePath(rawKey);
    const defaultPage = DEFAULT_PAGE_SEO[key] ?? basePages[key];
    const incomingPage = incomingPages[rawKey] ?? incomingPages[key];
    const title = incomingPage?.metaTitle ?? defaultPage?.metaTitle ?? fallback.defaultTitle;
    const desc = incomingPage?.metaDescription ?? defaultPage?.metaDescription ?? fallback.defaultDescription;

    mergedPages[key] = {
      path: key,
      pageLabel: incomingPage?.pageLabel || defaultPage?.pageLabel || key,
      group: incomingPage?.group || defaultPage?.group || 'Core Pages',
      metaTitle: title,
      metaDescription: desc,
      ogTitle: incomingPage?.ogTitle || defaultPage?.ogTitle || title,
      ogDescription: incomingPage?.ogDescription || defaultPage?.ogDescription || desc,
      ogImage: incomingPage?.ogImage || defaultPage?.ogImage || incoming?.defaultOgImage || DEFAULT_OG_IMAGE_PATH,
      ogType: incomingPage?.ogType || defaultPage?.ogType || 'website',
      twitterCard: incomingPage?.twitterCard || defaultPage?.twitterCard || 'summary_large_image',
      canonicalOverride: incomingPage?.canonicalOverride ?? defaultPage?.canonicalOverride ?? '',
      noIndex: incomingPage?.noIndex ?? defaultPage?.noIndex ?? false,
    };
  }

  return {
    defaultTitle: incoming?.defaultTitle ?? fallback.defaultTitle ?? DEFAULT_HOTEL_DATA.seo.defaultTitle,
    defaultDescription:
      incoming?.defaultDescription ?? fallback.defaultDescription ?? DEFAULT_HOTEL_DATA.seo.defaultDescription,
    defaultOgImage: incoming?.defaultOgImage || fallback.defaultOgImage || DEFAULT_OG_IMAGE_PATH,
    ogSiteName: incoming?.ogSiteName || fallback.ogSiteName || 'Royal Daymanti Palace Hotel',
    canonicalDomain: incoming?.canonicalDomain ?? fallback.canonicalDomain ?? DEFAULT_HOTEL_DATA.seo.canonicalDomain,
    ga4MeasurementId: incoming?.ga4MeasurementId ?? fallback.ga4MeasurementId ?? '',
    gscVerificationMeta: incoming?.gscVerificationMeta ?? fallback.gscVerificationMeta ?? '',
    pages: mergedPages,
  };
}

export function isConfiguredCanonicalDomain(domain?: string): boolean {
  if (!domain) return false;
  const trimmed = domain.trim();
  if (!trimmed || trimmed.includes('example-hotel-domain.com')) return false;
  return /^https?:\/\/[^/\s]+/i.test(trimmed);
}

export function toAbsoluteUrl(urlOrPath: string, baseOrigin: string): string {
  const value = (urlOrPath || '').trim();
  if (!value) return baseOrigin;
  if (/^https?:\/\//i.test(value)) return value;
  const normalizedBase = baseOrigin.replace(/\/$/, '');
  const normalizedPath = value.startsWith('/') ? value : `/${value}`;
  return `${normalizedBase}${normalizedPath}`;
}

export function resolvePageSeo(
  rawPath: string,
  data: HotelDatabaseState,
  runtimeOrigin = ''
): ResolvedPageSeo {
  const path = normalizePagePath(rawPath);
  const seo = data.seo;
  const brandName = data.brand.hotelName || seo.ogSiteName || 'Royal Daymanti Palace Hotel';

  const baseOrigin = isConfiguredCanonicalDomain(seo.canonicalDomain)
    ? seo.canonicalDomain.trim().replace(/\/$/, '')
    : (runtimeOrigin || 'https://example-hotel-domain.com').replace(/\/$/, '');

  const configuredPage = seo.pages?.[path];

  if (configuredPage) {
    const title = configuredPage.metaTitle.trim() || seo.defaultTitle;
    const description = configuredPage.metaDescription.trim() || seo.defaultDescription;
    const ogTitle = configuredPage.ogTitle.trim() || title;
    const ogDescription = configuredPage.ogDescription.trim() || description;
    const ogImageRaw = configuredPage.ogImage.trim() || seo.defaultOgImage || DEFAULT_OG_IMAGE_PATH;
    const canonicalRaw = configuredPage.canonicalOverride?.trim();
    const canonicalUrl = canonicalRaw
      ? toAbsoluteUrl(canonicalRaw, baseOrigin)
      : `${baseOrigin}${path === '/' ? '' : path}` || baseOrigin;

    return {
      path,
      title,
      description,
      ogTitle,
      ogDescription,
      ogImage: toAbsoluteUrl(ogImageRaw, runtimeOrigin || baseOrigin),
      ogType: configuredPage.ogType || 'website',
      ogSiteName: seo.ogSiteName || brandName,
      twitterCard: configuredPage.twitterCard || 'summary_large_image',
      canonicalUrl,
      robots: configuredPage.noIndex ? 'noindex, nofollow' : 'index, follow',
      gscVerificationMeta: seo.gscVerificationMeta || '',
    };
  }

  // Dynamic room detail fallback
  if (path.startsWith('/rooms/')) {
    const slug = path.replace('/rooms/', '');
    const room = data.rooms.find((r) => r.slug === slug);
    const title = room ? `${room.name} | ${brandName}` : `${seo.defaultTitle}`;
    const description = room?.shortDescription || seo.defaultDescription;
    const ogImageRaw = room?.photoUrl || seo.defaultOgImage || DEFAULT_OG_IMAGE_PATH;
    return {
      path,
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: toAbsoluteUrl(ogImageRaw, runtimeOrigin || baseOrigin),
      ogType: 'place',
      ogSiteName: seo.ogSiteName || brandName,
      twitterCard: 'summary_large_image',
      canonicalUrl: `${baseOrigin}${path}`,
      robots: 'index, follow',
      gscVerificationMeta: seo.gscVerificationMeta || '',
    };
  }

  // Dynamic dining detail fallback
  if (path.startsWith('/dining/')) {
    const slug = path.replace('/dining/', '');
    const venue = data.dining.find((d) => d.slug === slug);
    const title = venue ? `${venue.name} | ${brandName}` : `${seo.defaultTitle}`;
    const description = venue?.summary || seo.defaultDescription;
    const ogImageRaw = venue?.photoUrl || seo.defaultOgImage || DEFAULT_OG_IMAGE_PATH;
    return {
      path,
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: toAbsoluteUrl(ogImageRaw, runtimeOrigin || baseOrigin),
      ogType: 'place',
      ogSiteName: seo.ogSiteName || brandName,
      twitterCard: 'summary_large_image',
      canonicalUrl: `${baseOrigin}${path}`,
      robots: 'index, follow',
      gscVerificationMeta: seo.gscVerificationMeta || '',
    };
  }

  return {
    path,
    title: seo.defaultTitle,
    description: seo.defaultDescription,
    ogTitle: seo.defaultTitle,
    ogDescription: seo.defaultDescription,
    ogImage: toAbsoluteUrl(seo.defaultOgImage || DEFAULT_OG_IMAGE_PATH, runtimeOrigin || baseOrigin),
    ogType: 'website',
    ogSiteName: seo.ogSiteName || brandName,
    twitterCard: 'summary_large_image',
    canonicalUrl: `${baseOrigin}${path === '/' ? '' : path}`,
    robots: 'index, follow',
    gscVerificationMeta: seo.gscVerificationMeta || '',
  };
}
