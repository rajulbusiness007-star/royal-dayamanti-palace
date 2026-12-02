import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  EyeOff,
  Globe,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Search,
  Share2,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_OG_IMAGE_PATH, DEFAULT_PAGE_SEO } from '../data/defaultHotelData';
import {
  GalleryPhoto,
  OgType,
  PageSeoConfig,
  SeoConfig,
  TwitterCardType,
} from '../types/hotel';
import { isConfiguredCanonicalDomain, normalizePagePath, toAbsoluteUrl } from '../utils/seo';

interface AdminSeoSettingsProps {
  seo: SeoConfig;
  brandName: string;
  gallery: GalleryPhoto[];
  onChange: (nextSeo: SeoConfig) => void;
  onSave: () => Promise<void>;
}

const GROUP_FILTERS: Array<'All' | NonNullable<PageSeoConfig['group']>> = [
  'All',
  'Core Pages',
  'Rooms & Hospitality',
  'Guest & Booking',
  'Policies & System',
];

function getLengthTone(len: number, min: number, max: number): {
  label: string;
  badgeClass: string;
  barClass: string;
} {
  if (len === 0) {
    return {
      label: `${len} chars · Missing`,
      badgeClass: 'bg-[#641927] text-[#FFFFFF]',
      barClass: 'bg-[#641927]',
    };
  }
  if (len >= min && len <= max) {
    return {
      label: `${len} / ${max} chars · Optimal`,
      badgeClass: 'bg-[#071B49] text-[#FFFFFF] border border-[#C99A42]/60',
      barClass: 'bg-[#C99A42]',
    };
  }
  if (len < min) {
    return {
      label: `${len} / ${max} chars · Too short`,
      badgeClass: 'bg-[#FFFDF8] text-[#071B49] border border-[#C99A42]',
      barClass: 'bg-[#C99A42]/70',
    };
  }
  return {
    label: `${len} / ${max} chars · May truncate`,
    badgeClass: 'bg-[#641927] text-[#FFFFFF]',
    barClass: 'bg-[#641927]',
  };
}

function getProgressWidthClass(len: number, max: number): string {
  const ratio = max > 0 ? len / max : 0;
  if (ratio <= 0) return 'w-0';
  if (ratio <= 0.25) return 'w-1/4';
  if (ratio <= 0.5) return 'w-1/2';
  if (ratio <= 0.75) return 'w-3/4';
  if (ratio <= 0.92) return 'w-11/12';
  return 'w-full';
}

export const AdminSeoSettings: React.FC<AdminSeoSettingsProps> = ({
  seo,
  brandName,
  gallery,
  onChange,
  onSave,
}) => {
  const pageEntries = useMemo(() => {
    return Object.values(seo.pages || {}).sort((a, b) => {
      if (a.path === '/') return -1;
      if (b.path === '/') return 1;
      return a.pageLabel.localeCompare(b.pageLabel);
    });
  }, [seo.pages]);

  const [selectedPath, setSelectedPath] = useState<string>(() => (seo.pages?.['/'] ? '/' : pageEntries[0]?.path || '/'));
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'All' | NonNullable<PageSeoConfig['group']>>('All');
  const [customRouteInput, setCustomRouteInput] = useState('');
  const [copiedBanner, setCopiedBanner] = useState<string | null>(null);
  const [ogPreviewError, setOgPreviewError] = useState(false);

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pageEntries.filter((page) => {
      const matchesGroup = groupFilter === 'All' || (page.group || 'Core Pages') === groupFilter;
      const matchesQuery =
        !q ||
        page.pageLabel.toLowerCase().includes(q) ||
        page.path.toLowerCase().includes(q) ||
        page.metaTitle.toLowerCase().includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [pageEntries, searchQuery, groupFilter]);

  const activePage: PageSeoConfig = seo.pages?.[selectedPath] ||
    DEFAULT_PAGE_SEO['/'] || {
      path: selectedPath,
      pageLabel: selectedPath,
      group: 'Core Pages',
      metaTitle: seo.defaultTitle,
      metaDescription: seo.defaultDescription,
      ogTitle: seo.defaultTitle,
      ogDescription: seo.defaultDescription,
      ogImage: seo.defaultOgImage || DEFAULT_OG_IMAGE_PATH,
      ogType: 'website',
      twitterCard: 'summary_large_image',
      canonicalOverride: '',
      noIndex: false,
    };

  const updateActivePage = (patch: Partial<PageSeoConfig>) => {
    if ('ogImage' in patch) {
      setOgPreviewError(false);
    }
    onChange({
      ...seo,
      pages: {
        ...seo.pages,
        [activePage.path]: {
          ...activePage,
          ...patch,
        },
      },
    });
  };

  const syncMetaToOg = () => {
    updateActivePage({
      ogTitle: activePage.metaTitle,
      ogDescription: activePage.metaDescription,
    });
    setCopiedBanner('Meta title & description copied to Open Graph tags.');
    window.setTimeout(() => setCopiedBanner(null), 2600);
  };

  const resetCurrentPage = () => {
    const defaults = DEFAULT_PAGE_SEO[activePage.path];
    if (defaults) {
      updateActivePage({ ...defaults });
      setCopiedBanner(`Restored default SEO settings for ${defaults.pageLabel}.`);
    } else {
      updateActivePage({
        metaTitle: seo.defaultTitle,
        metaDescription: seo.defaultDescription,
        ogTitle: seo.defaultTitle,
        ogDescription: seo.defaultDescription,
        ogImage: seo.defaultOgImage || DEFAULT_OG_IMAGE_PATH,
        ogType: 'website',
        twitterCard: 'summary_large_image',
        canonicalOverride: '',
        noIndex: false,
      });
      setCopiedBanner('Reset custom route to global fallback defaults.');
    }
    window.setTimeout(() => setCopiedBanner(null), 2600);
  };

  const addCustomRoute = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizePagePath(customRouteInput);
    if (!normalized) return;
    if (seo.pages?.[normalized]) {
      setSelectedPath(normalized);
      setCustomRouteInput('');
      return;
    }
    const label = normalized
      .replace(/^\//, '')
      .split('/')
      .map((seg) => seg.replace(/-/g, ' '))
      .map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
      .join(' › ');
    const created: PageSeoConfig = {
      path: normalized,
      pageLabel: label || 'Custom Route',
      group: 'Rooms & Hospitality',
      metaTitle: `${label || 'Palace Page'} | ${brandName}`,
      metaDescription: seo.defaultDescription,
      ogTitle: `${label || 'Palace Page'} | ${brandName}`,
      ogDescription: seo.defaultDescription,
      ogImage: seo.defaultOgImage || DEFAULT_OG_IMAGE_PATH,
      ogType: 'website',
      twitterCard: 'summary_large_image',
      canonicalOverride: '',
      noIndex: false,
    };
    onChange({
      ...seo,
      pages: {
        ...seo.pages,
        [normalized]: created,
      },
    });
    setSelectedPath(normalized);
    setGroupFilter('All');
    setSearchQuery('');
    setCustomRouteInput('');
  };

  const titleStats = getLengthTone(activePage.metaTitle.trim().length, 30, 60);
  const descStats = getLengthTone(activePage.metaDescription.trim().length, 120, 160);

  const previewBaseOrigin = isConfiguredCanonicalDomain(seo.canonicalDomain)
    ? seo.canonicalDomain.trim().replace(/\/$/, '')
    : typeof window !== 'undefined'
      ? window.location.origin
      : 'https://royaldaymantipalacehotel.com';

  const resolvedPreviewUrl = activePage.canonicalOverride?.trim()
    ? toAbsoluteUrl(activePage.canonicalOverride.trim(), previewBaseOrigin)
    : `${previewBaseOrigin}${activePage.path === '/' ? '' : activePage.path}`;

  const resolvedPreviewHost = resolvedPreviewUrl.replace(/^https?:\/\//i, '').split('/')[0];
  const resolvedOgImageSrc = activePage.ogImage.trim() || seo.defaultOgImage || DEFAULT_OG_IMAGE_PATH;

  const quickImageOptions = useMemo(() => {
    const items: Array<{ label: string; url: string }> = [
      { label: 'Palace Dusk Hero', url: DEFAULT_OG_IMAGE_PATH },
    ];
    for (const photo of gallery) {
      if (photo.photoUrl && !items.some((item) => item.url === photo.photoUrl)) {
        items.push({ label: photo.title.slice(0, 28), url: photo.photoUrl });
      }
      if (items.length >= 4) break;
    }
    return items;
  }, [gallery]);

  const configuredPagesCount = pageEntries.filter(
    (p) => p.metaTitle.trim().length >= 20 && p.metaDescription.trim().length >= 80 && p.ogImage.trim().length > 0
  ).length;

  return (
    <div className="space-y-8">
      {/* Top Overview Strip */}
      <div className="bg-[#071B49] text-[#FFFFFF] border border-[#C99A42]/45 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#C99A42] font-semibold">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Search Engine & Open Graph Manager</span>
          </div>
          <h2 className="text-2xl font-serif text-[#FFFFFF]">
            Page-by-Page SEO, Meta Tags & Social Previews
          </h2>
          <p className="text-xs text-[#FFFDF8]/80 max-w-2xl">
            Customize search titles, descriptions, canonical URLs, and Open Graph share cards for every route. Changes apply immediately to browser metadata once published.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-[#FFFFFF]/10 border border-[#C99A42]/35 text-xs">
            <span className="text-[#FFFDF8]/75">Configured Pages: </span>
            <strong className="text-[#C99A42] tabular-nums">
              {configuredPagesCount}/{pageEntries.length}
            </strong>
          </div>
          <button
            type="button"
            onClick={onSave}
            className="px-5 py-2.5 rounded-full btn-royal-gold text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Publish SEO Settings</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Page Directory */}
        <aside className="lg:col-span-4 bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-serif font-semibold text-[#071B49]">
              Application Pages ({pageEntries.length})
            </h3>
            <span className="text-[11px] font-medium text-[#292A32]/75">Select to edit</span>
          </div>

          <div className="relative">
            <Search
              className="w-4 h-4 text-[#071B49]/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search page or /route..."
              aria-label="Filter pages"
              className="w-full h-10 pl-9 pr-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs text-[#292A32] focus:outline-none focus:border-[#071B49]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {GROUP_FILTERS.map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setGroupFilter(group)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition-colors ${
                  groupFilter === group
                    ? 'bg-[#071B49] text-[#FFFFFF] border-[#C99A42]'
                    : 'bg-[#FFFDF8]/80 text-[#292A32] border-[#C99A42]/30 hover:border-[#C99A42]'
                }`}
              >
                {group === 'Rooms & Hospitality' ? 'Hospitality' : group}
              </button>
            ))}
          </div>

          <div className="max-h-[420px] overflow-y-auto pr-1 space-y-1.5" role="listbox" aria-label="Website pages">
            {filteredPages.map((page) => {
              const isSelected = page.path === activePage.path;
              const isHealthy =
                page.metaTitle.trim().length >= 25 &&
                page.metaDescription.trim().length >= 100 &&
                Boolean(page.ogImage.trim());
              return (
                <button
                  key={page.path}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedPath(page.path);
                    setOgPreviewError(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#071B49] text-[#FFFFFF] border-[#C99A42] shadow-sm'
                      : 'bg-[#FFFDF8] text-[#292A32] border-[#C99A42]/25 hover:border-[#C99A42]'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold truncate ${
                        isSelected ? 'text-[#FFFFFF]' : 'text-[#071B49]'
                      }`}
                    >
                      {page.pageLabel}
                    </p>
                    <p
                      className={`text-[11px] font-mono truncate ${
                        isSelected ? 'text-[#C99A42]' : 'text-[#292A32]/65'
                      }`}
                    >
                      {page.path}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {page.noIndex && (
                      <span className="px-1.5 py-0.5 rounded bg-[#641927] text-[#FFFFFF] text-[9px] font-semibold uppercase tracking-wide">
                        noindex
                      </span>
                    )}
                    <span
                      title={isHealthy ? 'Metadata complete' : 'Review metadata length or image'}
                      className={`w-2 h-2 rounded-full ${
                        isHealthy ? 'bg-[#C99A42]' : 'bg-[#641927]'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
            {filteredPages.length === 0 && (
              <p className="text-xs text-[#292A32]/75 py-6 text-center">
                No routes match "{searchQuery}".
              </p>
            )}
          </div>

          <form onSubmit={addCustomRoute} className="pt-3 border-t border-[#C99A42]/30 space-y-2">
            <label className="block text-[11px] font-semibold text-[#071B49]">
              Add Custom Route (e.g. /rooms/horizon-terrace-room)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customRouteInput}
                onChange={(e) => setCustomRouteInput(e.target.value)}
                placeholder="/rooms/suite-slug"
                className="flex-1 h-9 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs font-mono text-[#292A32]"
              />
              <button
                type="submit"
                className="px-3 h-9 rounded-lg bg-[#071B49] text-[#FFFFFF] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#071B49]/90 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </form>
        </aside>

        {/* Right: Active Page SEO & Open Graph Editor + Previews */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 space-y-6 shadow-sm">
            {/* Selected Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#C99A42]/30">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#071B49] text-[#C99A42] text-[10px] font-mono font-semibold">
                    {activePage.path}
                  </span>
                  {activePage.group && (
                    <span className="text-[11px] text-[#292A32]/70 font-medium">
                      {activePage.group}
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 text-xl font-serif font-semibold text-[#071B49]">
                  {activePage.pageLabel} — SEO & Open Graph
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={syncMetaToOg}
                  className="px-3 py-1.5 rounded-full bg-[#FFFDF8] border border-[#C99A42]/50 text-[#071B49] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#C99A42] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
                  <span>Copy Meta to OG</span>
                </button>
                <button
                  type="button"
                  onClick={resetCurrentPage}
                  className="px-3 py-1.5 rounded-full bg-[#FFFDF8] border border-[#C99A42]/40 text-[#292A32] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#C99A42] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#641927]" aria-hidden="true" />
                  <span>Reset Page</span>
                </button>
              </div>
            </div>

            {copiedBanner && (
              <div className="px-4 py-2.5 rounded-xl bg-[#071B49] text-[#FFFFFF] text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
                <span>{copiedBanner}</span>
              </div>
            )}

            {/* Search Engine Metadata */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#071B49]">
                <Globe className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
                <span>Search Engine Meta Tags</span>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <label htmlFor="seo-page-title" className="text-xs font-semibold text-[#071B49]">
                    Meta Title (<code className="font-mono text-[11px]">&lt;title&gt;</code>)
                  </label>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${titleStats.badgeClass}`}>
                    {titleStats.label} (Target 30–60)
                  </span>
                </div>
                <input
                  id="seo-page-title"
                  type="text"
                  value={activePage.metaTitle}
                  onChange={(e) => updateActivePage({ metaTitle: e.target.value })}
                  placeholder="Page Title | Royal Daymanti Palace Hotel"
                  className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg text-sm text-[#292A32] focus:outline-none focus:border-[#071B49]"
                />
                <div className="mt-1.5 h-1 rounded-full bg-[#FFFDF8] overflow-hidden">
                  <div
                    className={`h-full transition-all ${titleStats.barClass} ${getProgressWidthClass(
                      activePage.metaTitle.trim().length,
                      65
                    )}`}
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <label htmlFor="seo-page-description" className="text-xs font-semibold text-[#071B49]">
                    Meta Description
                  </label>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${descStats.badgeClass}`}>
                    {descStats.label} (Target 120–160)
                  </span>
                </div>
                <textarea
                  id="seo-page-description"
                  rows={3}
                  value={activePage.metaDescription}
                  onChange={(e) => updateActivePage({ metaDescription: e.target.value })}
                  placeholder="Write an inviting, concise description highlighting this page..."
                  className="w-full p-3 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg text-sm text-[#292A32] focus:outline-none focus:border-[#071B49]"
                />
                <div className="mt-1.5 h-1 rounded-full bg-[#FFFDF8] overflow-hidden">
                  <div
                    className={`h-full transition-all ${descStats.barClass} ${getProgressWidthClass(
                      activePage.metaDescription.trim().length,
                      165
                    )}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                <div>
                  <label htmlFor="seo-canonical-override" className="block text-xs font-semibold text-[#071B49] mb-1">
                    Canonical URL Override (Optional)
                  </label>
                  <input
                    id="seo-canonical-override"
                    type="text"
                    value={activePage.canonicalOverride || ''}
                    onChange={(e) => updateActivePage({ canonicalOverride: e.target.value })}
                    placeholder={resolvedPreviewUrl}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg text-xs font-mono text-[#292A32]"
                  />
                </div>

                <label className="flex items-center justify-between gap-3 h-10 px-3.5 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg cursor-pointer">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#071B49]">
                      <EyeOff className="w-3.5 h-3.5 text-[#641927]" aria-hidden="true" />
                      <span>Exclude from Search (noindex)</span>
                    </span>
                  <input
                    type="checkbox"
                    checked={Boolean(activePage.noIndex)}
                    onChange={(e) => updateActivePage({ noIndex: e.target.checked })}
                    className="w-4 h-4 accent-[#641927] cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Open Graph & Social Media Tags */}
            <div className="pt-5 border-t border-[#C99A42]/30 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#071B49]">
                <Share2 className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
                <span>Open Graph & Social Card Tags</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="seo-og-title" className="block text-xs font-semibold text-[#071B49] mb-1">
                    Open Graph Title (<code className="font-mono text-[11px]">og:title</code>)
                  </label>
                  <input
                    id="seo-og-title"
                    type="text"
                    value={activePage.ogTitle}
                    onChange={(e) => updateActivePage({ ogTitle: e.target.value })}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg text-sm text-[#292A32]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="seo-og-description" className="block text-xs font-semibold text-[#071B49] mb-1">
                    Open Graph Description (<code className="font-mono text-[11px]">og:description</code>)
                  </label>
                  <textarea
                    id="seo-og-description"
                    rows={2}
                    value={activePage.ogDescription}
                    onChange={(e) => updateActivePage({ ogDescription: e.target.value })}
                    className="w-full p-3 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg text-sm text-[#292A32]"
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label htmlFor="seo-og-image" className="block text-xs font-semibold text-[#071B49]">
                    Open Graph Share Image URL (<code className="font-mono text-[11px]">og:image</code> · Recommended 1200×630)
                  </label>
                  <div className="relative">
                    <ImageIcon
                      className="w-4 h-4 text-[#C99A42] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="seo-og-image"
                      type="text"
                      value={activePage.ogImage}
                      onChange={(e) => updateActivePage({ ogImage: e.target.value })}
                      placeholder={DEFAULT_OG_IMAGE_PATH}
                      className="w-full h-10 pl-9 pr-3 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg text-xs font-mono text-[#292A32]"
                    />
                  </div>
                  {quickImageOptions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-[#292A32]/75 mr-1">Quick select:</span>
                      {quickImageOptions.map((item) => (
                        <button
                          key={item.url}
                          type="button"
                          onClick={() => updateActivePage({ ogImage: item.url })}
                          className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer transition-colors ${
                            activePage.ogImage === item.url
                              ? 'bg-[#071B49] text-[#FFFFFF] border-[#C99A42]'
                              : 'bg-[#FFFDF8] text-[#292A32] border-[#C99A42]/35 hover:border-[#C99A42]'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="seo-og-type" className="block text-xs font-semibold text-[#071B49] mb-1">
                    Open Graph Type (<code className="font-mono text-[11px]">og:type</code>)
                  </label>
                  <select
                    id="seo-og-type"
                    value={activePage.ogType}
                    onChange={(e) => updateActivePage({ ogType: e.target.value as OgType })}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg text-xs text-[#292A32]"
                  >
                    <option value="website">website (Standard Page)</option>
                    <option value="place">place (Hotel / Venue Location)</option>
                    <option value="article">article (Journal / Editorial Story)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="seo-twitter-card" className="block text-xs font-semibold text-[#071B49] mb-1">
                    Twitter / X Card Format
                  </label>
                  <select
                    id="seo-twitter-card"
                    value={activePage.twitterCard}
                    onChange={(e) => updateActivePage({ twitterCard: e.target.value as TwitterCardType })}
                    className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/40 rounded-lg text-xs text-[#292A32]"
                  >
                    <option value="summary_large_image">summary_large_image (Wide Visual Card)</option>
                    <option value="summary">summary (Compact Thumbnail Card)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Live Search Engine & Open Graph Social Previews */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Google Search Result Preview */}
            <div className="bg-[#FFFDF8] border border-[#C99A42]/40 rounded-2xl p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#071B49]">
                  Search Engine Snippet Preview
                </p>
                {activePage.noIndex ? (
                  <span className="px-2 py-0.5 rounded-full bg-[#641927] text-[#FFFFFF] text-[10px] font-semibold">
                    Hidden from Search (noindex)
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-[#F4E7D0] text-[#071B49] border border-[#C99A42]/40 text-[10px] font-semibold">
                    Indexable
                  </span>
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#C99A42]/25 space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-[#071B49] text-[#C99A42] flex items-center justify-center text-[11px] font-serif font-bold shrink-0">
                    R
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#292A32] truncate">
                      {seo.ogSiteName || brandName}
                    </p>
                    <p className="text-[11px] text-[#292A32]/65 truncate">{resolvedPreviewUrl}</p>
                  </div>
                </div>
                <p className="text-base font-medium text-[#071B49] leading-snug line-clamp-2 pt-0.5">
                  {activePage.metaTitle || seo.defaultTitle}
                </p>
                <p className="text-xs text-[#292A32]/85 leading-relaxed line-clamp-3">
                  {activePage.metaDescription || seo.defaultDescription}
                </p>
              </div>
            </div>

            {/* Open Graph Social Share Card Preview */}
            <div className="bg-[#FFFDF8] border border-[#C99A42]/40 rounded-2xl p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#071B49]">
                  Open Graph Social Card Preview
                </p>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F4E7D0] text-[#071B49] border border-[#C99A42]/35">
                  {activePage.ogType} · {activePage.twitterCard}
                </span>
              </div>

              <div className="rounded-xl overflow-hidden border border-[#C99A42]/35 bg-[#F4E7D0]/55">
                <div className="aspect-[1.91/1] bg-[#071B49] relative overflow-hidden">
                  {!ogPreviewError && resolvedOgImageSrc ? (
                    <img
                      src={resolvedOgImageSrc}
                      alt={activePage.ogTitle || activePage.pageLabel}
                      onError={() => setOgPreviewError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[#FFFDF8]/80 text-xs gap-1 p-4 text-center">
                      <ImageIcon className="w-5 h-5 text-[#C99A42]" aria-hidden="true" />
                      <span>Preview unavailable — enter a valid public image path or URL</span>
                    </div>
                  )}
                </div>
                <div className="p-3.5 space-y-1 bg-[#FFFDF8]">
                  <p className="text-[10px] uppercase tracking-wider text-[#292A32]/65 font-semibold">
                    {resolvedPreviewHost} · {seo.ogSiteName || brandName}
                  </p>
                  <p className="text-sm font-semibold text-[#071B49] line-clamp-1">
                    {activePage.ogTitle || activePage.metaTitle}
                  </p>
                  <p className="text-xs text-[#292A32]/80 line-clamp-2">
                    {activePage.ogDescription || activePage.metaDescription}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Defaults, Domain & Verification Settings */}
      <div className="bg-[#F4E7D0] border border-[#C99A42]/40 rounded-2xl p-6 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#C99A42]/30">
          <div>
            <h3 className="text-lg font-serif font-semibold text-[#071B49]">
              Global Fallbacks, Canonical Domain & Search Console Verification
            </h3>
            <p className="text-xs text-[#292A32]/80">
              Used for dynamic room/dining routes and site-wide sitemaps, robots.txt, and analytics verification.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-full bg-[#FFFDF8] border border-[#C99A42]/45 text-[#071B49] hover:border-[#C99A42]"
            >
              View sitemap.xml
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-full bg-[#FFFDF8] border border-[#C99A42]/45 text-[#071B49] hover:border-[#C99A42]"
            >
              View robots.txt
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#071B49] mb-1">
              Global Fallback Meta Title
            </label>
            <input
              type="text"
              value={seo.defaultTitle}
              onChange={(e) => onChange({ ...seo, defaultTitle: e.target.value })}
              className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#071B49] mb-1">
              Open Graph Site Name (<code className="font-mono text-[11px]">og:site_name</code>)
            </label>
            <input
              type="text"
              value={seo.ogSiteName}
              onChange={(e) => onChange({ ...seo, ogSiteName: e.target.value })}
              className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#071B49] mb-1">
              Global Fallback Meta Description
            </label>
            <textarea
              rows={2}
              value={seo.defaultDescription}
              onChange={(e) => onChange({ ...seo, defaultDescription: e.target.value })}
              className="w-full p-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-sm text-[#292A32]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#071B49] mb-1">
              Default Open Graph Share Image
            </label>
            <input
              type="text"
              value={seo.defaultOgImage}
              onChange={(e) => onChange({ ...seo, defaultOgImage: e.target.value })}
              className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs font-mono text-[#292A32]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#071B49] mb-1">
              Production Canonical Domain
            </label>
            <input
              type="url"
              placeholder="https://www.royaldaymantipalacehotel.com"
              value={seo.canonicalDomain}
              onChange={(e) => onChange({ ...seo, canonicalDomain: e.target.value })}
              className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs font-mono text-[#292A32]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#071B49] mb-1">
              Google Search Console Verification Token
            </label>
            <input
              type="text"
              placeholder="Paste meta verification content token"
              value={seo.gscVerificationMeta}
              onChange={(e) => onChange({ ...seo, gscVerificationMeta: e.target.value })}
              className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs font-mono text-[#292A32]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#071B49] mb-1">
              Google Analytics 4 Measurement ID
            </label>
            <input
              type="text"
              placeholder="G-XXXXXXXXXX"
              value={seo.ga4MeasurementId}
              onChange={(e) => onChange({ ...seo, ga4MeasurementId: e.target.value })}
              className="w-full h-10 px-3 bg-[#FFFDF8] border border-[#C99A42]/35 rounded-lg text-xs font-mono text-[#292A32]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
