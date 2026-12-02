/// <reference types="google.maps" />

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiIsLoaded,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Compass, ExternalLink, Layers, Loader2, MapPin, Navigation, Train, Utensils } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

type ExploreCategory = 'property' | 'transit' | 'attractions' | 'dining';

interface LatLngPoint {
  lat: number;
  lng: number;
}

interface ResolvedPlacePin {
  id: string;
  title: string;
  address: string;
  position: LatLngPoint;
  googleMapsUri?: string;
  attributions?: Array<{ provider: string; providerUri: string | null }>;
  isPrimary?: boolean;
}

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function parseConfiguredCoordinates(label: string): LatLngPoint | null {
  const match = label.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

function isQuotaError(err: unknown): boolean {
  const text = err instanceof Error ? err.message : String(err || '');
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('OverQuotaMapError') ||
    text.includes('QuotaExceeded') ||
    text.includes('429')
  );
}

interface PinWithWindowProps {
  pin: ResolvedPlacePin;
  selected: boolean;
  onSelect: () => void;
  onClose: () => void;
}

const PinWithWindow: React.FC<PinWithWindowProps> = ({ pin, selected, onSelect, onClose }) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={pin.position}
        title={pin.title}
        onClick={onSelect}
        zIndex={pin.isPrimary ? 20 : 10}
      >
        {pin.isPrimary ? (
          <Pin
            background="#071B49"
            borderColor="#C99A42"
            glyphColor="#C99A42"
            scale={1.25}
          />
        ) : (
          <Pin
            background="#C99A42"
            borderColor="#071B49"
            glyphColor="#071B49"
            scale={1}
          />
        )}
      </AdvancedMarker>

      {selected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onClose}>
          <div className="p-1 text-[#292A32] space-y-1.5 font-sans">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C99A42]">
              {pin.isPrimary ? 'Property Location' : 'Nearby Destination'}
            </p>
            <p className="text-sm font-serif font-semibold text-[#071B49] leading-snug">{pin.title}</p>
            {pin.address && (
              <p className="text-xs text-[#292A32]/80 leading-relaxed">{pin.address}</p>
            )}
            {pin.googleMapsUri && (
              <a
                href={pin.googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#071B49] hover:text-[#641927] hover:underline pt-1"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface InteractiveMapCanvasProps {
  compact?: boolean;
}

const InteractiveMapCanvas: React.FC<InteractiveMapCanvasProps> = ({ compact = false }) => {
  const { data, language } = useHotel();
  const isLoaded = useApiIsLoaded();
  const loadingStatus = useApiLoadingStatus();
  const map = useMap('palace-location-map');
  const placesLib = useMapsLibrary('places');
  const coreLib = useMapsLibrary('core');

  const configuredCoords = useMemo(
    () => parseConfiguredCoordinates(data.brand.coordinatesLabel),
    [data.brand.coordinatesLabel]
  );

  const [primaryPin, setPrimaryPin] = useState<ResolvedPlacePin | null>(null);
  const [nearbyPins, setNearbyPins] = useState<ResolvedPlacePin[]>([]);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<ExploreCategory>('property');
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [resolvingLocation, setResolvingLocation] = useState(false);
  const [searchingNearby, setSearchingNearby] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const mapsLanguage = language === 'el' ? 'el' : language;

  useEffect(() => {
    if (configuredCoords) {
      setPrimaryPin({
        id: 'primary-palace',
        title: data.brand.hotelName,
        address: data.brand.address,
        position: configuredCoords,
        googleMapsUri: `https://www.google.com/maps/search/?api=1&query=${configuredCoords.lat},${configuredCoords.lng}`,
        isPrimary: true,
      });
      setSelectedPinId('primary-palace');
      return;
    }

    if (!placesLib) return;

    let cancelled = false;
    const resolveDestination = async () => {
      setResolvingLocation(true);
      setMapError(null);
      try {
        const queries = [
          `${data.brand.hotelName}, ${data.brand.location}`,
          data.brand.location,
        ];

        for (const textQuery of queries) {
          const { places } = await placesLib.Place.searchByText({
            textQuery,
            fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
            maxResultCount: 1,
            language: mapsLanguage,
            region: 'IN',
            internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
          });

          const first = places?.[0];
          if (first?.location && !cancelled) {
            const lat = first.location.lat();
            const lng = first.location.lng();
            const attrs = (first.attributions || [])
              .filter((a: google.maps.places.Attribution) => Boolean(a.provider))
              .map((a: google.maps.places.Attribution) => ({
                provider: a.provider || '',
                providerUri: a.providerURI || null,
              }));

            const resolved: ResolvedPlacePin = {
              id: first.id || 'primary-palace',
              title:
                textQuery === queries[0] && first.displayName
                  ? first.displayName
                  : data.brand.hotelName,
              address: first.formattedAddress || data.brand.location,
              position: { lat, lng },
              googleMapsUri:
                first.googleMapsURI ||
                `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
              attributions: attrs,
              isPrimary: true,
            };
            setPrimaryPin(resolved);
            setSelectedPinId(resolved.id);
            return;
          }
        }

        if (!cancelled) {
          setMapError('Location coordinates could not be resolved. Set exact coordinates in Staff Admin.');
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!cancelled) {
          setMapError('Unable to load map location data right now.');
        }
      } finally {
        if (!cancelled) {
          setResolvingLocation(false);
        }
      }
    };

    void resolveDestination();
    return () => {
      cancelled = true;
    };
  }, [configuredCoords, data.brand.address, data.brand.hotelName, data.brand.location, mapsLanguage, placesLib]);

  useEffect(() => {
    if (!map || !primaryPin) return;
    if (activeCategory === 'property') {
      map.panTo(primaryPin.position);
      map.setZoom(14);
    }
  }, [activeCategory, map, primaryPin]);

  const handleExploreNearby = useCallback(
    async (category: ExploreCategory) => {
      setActiveCategory(category);
      if (category === 'property') {
        setNearbyPins([]);
        if (primaryPin) {
          setSelectedPinId(primaryPin.id);
        }
        return;
      }

      if (!placesLib || !primaryPin) return;

      const queryByCategory: Record<Exclude<ExploreCategory, 'property'>, string> = {
        transit: `railway station and transit near ${data.brand.location}`,
        attractions: `tourist attractions and heritage landmarks near ${data.brand.location}`,
        dining: `restaurants and cafes near ${data.brand.location}`,
      };

      setSearchingNearby(true);
      setMapError(null);
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: queryByCategory[category],
          fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
          locationBias: primaryPin.position,
          maxResultCount: 5,
          language: mapsLanguage,
          region: 'IN',
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        });

        const pins: ResolvedPlacePin[] = (places || [])
          .filter((p: google.maps.places.Place) => p.location != null)
          .map((p: google.maps.places.Place, idx: number) => ({
            id: p.id || `nearby-${category}-${idx}`,
            title: p.displayName || 'Local Point of Interest',
            address: p.formattedAddress || '',
            position: { lat: p.location!.lat(), lng: p.location!.lng() },
            googleMapsUri: p.googleMapsURI || undefined,
            attributions: (p.attributions || [])
              .filter((a: google.maps.places.Attribution) => Boolean(a.provider))
              .map((a: google.maps.places.Attribution) => ({
                provider: a.provider || '',
                providerUri: a.providerURI || null,
              })),
          }));

        setNearbyPins(pins);
        if (pins[0]) {
          setSelectedPinId(pins[0].id);
          if (map && coreLib) {
            const bounds = new coreLib.LatLngBounds();
            bounds.extend(primaryPin.position);
            pins.forEach((p) => bounds.extend(p.position));
            map.fitBounds(bounds, 48);
          }
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setMapError('Unable to load nearby destinations right now.');
      } finally {
        setSearchingNearby(false);
      }
    },
    [coreLib, data.brand.location, map, mapsLanguage, placesLib, primaryPin]
  );

  const allPins = useMemo(() => {
    const list: ResolvedPlacePin[] = [];
    if (primaryPin) list.push(primaryPin);
    nearbyPins.forEach((p) => {
      if (!list.some((existing) => existing.id === p.id)) {
        list.push(p);
      }
    });
    return list;
  }, [nearbyPins, primaryPin]);

  const allAttributions = useMemo(() => {
    const seen = new Set<string>();
    const collected: Array<{ provider: string; providerUri: string | null }> = [];
    allPins.forEach((p) => {
      (p.attributions || []).forEach((attr) => {
        if (attr.provider && !seen.has(attr.provider)) {
          seen.add(attr.provider);
          collected.push(attr);
        }
      });
    });
    return collected;
  }, [allPins]);

  const directionsHref = primaryPin
    ? `https://www.google.com/maps/dir/?api=1&destination=${primaryPin.position.lat},${primaryPin.position.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${data.brand.hotelName}, ${data.brand.location}`
      )}`;

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="rounded-xl border border-[#C99A42]/35 bg-[#F4E7D0] p-6 text-xs text-[#292A32] space-y-2">
        <p className="font-semibold text-[#071B49]">Map service temporarily unavailable</p>
        <p>Please check your Google Maps Platform configuration or view the destination directly on Google Maps.</p>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[#071B49] font-semibold hover:underline"
        >
          <span>Open {data.brand.location} in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Interactive Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'property', label: 'Palace Location', icon: MapPin },
              { id: 'transit', label: 'Railway & Transit', icon: Train },
              { id: 'attractions', label: 'Heritage Nearby', icon: Compass },
              { id: 'dining', label: 'Dining Nearby', icon: Utensils },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => void handleExploreNearby(tab.id)}
                disabled={!primaryPin || searchingNearby}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'bg-[#071B49] text-[#FFFFFF] border-[#C99A42]'
                    : 'bg-[#FFFDF8] text-[#292A32] border-[#C99A42]/35 hover:bg-[#F4E7D0]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#C99A42]' : 'text-[#071B49]'}`} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setMapType((prev) => (prev === 'roadmap' ? 'hybrid' : 'roadmap'))}
          className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FFFDF8] text-[#071B49] border border-[#C99A42]/40 hover:bg-[#F4E7D0] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-[#C99A42]" aria-hidden="true" />
          <span>{mapType === 'roadmap' ? 'Satellite View' : 'Map View'}</span>
        </button>
      </div>

      {/* Map Viewport */}
      <div
        className={`relative w-full rounded-xl overflow-hidden border border-[#C99A42]/40 bg-[#F4E7D0] ${
          compact ? 'h-[280px] sm:h-[320px]' : 'h-[360px] sm:h-[420px]'
        }`}
      >
        {!isLoaded || resolvingLocation || !primaryPin ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-xs text-[#292A32]">
            <Loader2 className="w-5 h-5 animate-spin text-[#071B49]" aria-hidden="true" />
            <span>Loading interactive map of {data.brand.location}...</span>
          </div>
        ) : (
          <GoogleMap
            id="palace-location-map"
            mapId="DEMO_MAP_ID"
            defaultCenter={primaryPin.position}
            defaultZoom={14}
            mapTypeId={mapType}
            gestureHandling="cooperative"
            streetViewControl
            fullscreenControl
            mapTypeControl={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="w-full h-full"
          >
            {allPins.map((pin) => (
              <PinWithWindow
                key={pin.id}
                pin={pin}
                selected={selectedPinId === pin.id}
                onSelect={() => setSelectedPinId(pin.id)}
                onClose={() => setSelectedPinId(null)}
              />
            ))}
          </GoogleMap>
        )}

        {searchingNearby && (
          <div className="absolute top-3 left-3 bg-[#FFFDF8]/95 backdrop-blur-sm border border-[#C99A42]/45 rounded-full px-3 py-1.5 text-xs text-[#071B49] inline-flex items-center gap-1.5 shadow-sm">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C99A42]" aria-hidden="true" />
            <span>Finding nearby places...</span>
          </div>
        )}
      </div>

      {mapError && (
        <p role="status" className="text-xs text-[#FFFFFF] bg-[#641927] rounded-lg px-3 py-2">
          {mapError}
        </p>
      )}

      {/* Map Footer Actions & Required Places Attributions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
        <div className="text-[#292A32]/85">
          {primaryPin ? (
            <span>
              Pinned: <strong className="text-[#071B49] font-semibold">{primaryPin.address}</strong>
            </span>
          ) : (
            <span>{data.brand.location}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-full btn-royal-gold font-semibold inline-flex items-center gap-1.5"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Get Directions</span>
          </a>
          {primaryPin?.googleMapsUri && (
            <a
              href={primaryPin.googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#071B49] font-semibold hover:text-[#641927] hover:underline inline-flex items-center gap-1"
            >
              <span>View on Google Maps</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      {allAttributions.length > 0 && (
        <div className="text-[11px] text-[#292A32]/75 flex flex-wrap items-center gap-2">
          <span>Place data attributions:</span>
          {allAttributions.map((attr) =>
            attr.providerUri ? (
              <a
                key={attr.provider}
                href={attr.providerUri}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#071B49]"
              >
                {attr.provider}
              </a>
            ) : (
              <span key={attr.provider}>{attr.provider}</span>
            )
          )}
        </div>
      )}
    </div>
  );
};

export const HotelLocationMap: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { data, language } = useHotel();
  const mapsLanguage = language === 'el' ? 'el' : language;

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="p-5 rounded-xl bg-[#F4E7D0] border border-[#C99A42]/40 text-xs text-[#292A32] space-y-2">
        <p className="font-semibold text-[#071B49]">Google Maps API key pending</p>
        <p>
          Configure <code className="font-mono">VITE_GOOGLE_MAPS_API_KEY</code> to display the interactive map for{' '}
          {data.brand.hotelName} ({data.brand.location}).
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      libraries={['marker', 'places']}
      language={mapsLanguage}
      region="IN"
    >
      <InteractiveMapCanvas compact={compact} />
    </APIProvider>
  );
};
