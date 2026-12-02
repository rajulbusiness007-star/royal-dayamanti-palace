export type LanguageCode = 'en' | 'el' | 'fr' | 'es';
export type CurrencyCode = 'EUR' | 'USD' | 'GBP' | 'INR';

export interface BrandConfig {
  hotelName: string;
  brandWordmark: string;
  tagline: string;
  location: string;
  category: string;
  phone: string;
  whatsapp: string;
  reservationEmail: string;
  address: string;
  currency: string;
  additionalLanguages: string[];
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  bookingSystem: string;
  pmsConnected: boolean;
  paymentGateway: string;
  paymentConnected: boolean;
  airportDistance: string;
  checkInTime: string;
  checkOutTime: string;
  supportHours: string;
  coordinatesLabel: string;
}

export interface RoomCategory {
  id: string;
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  sizeSqm: string;
  maxOccupancy: number;
  maxAdults: number;
  maxChildren: number;
  bedConfig: string;
  viewType: string;
  bathroomFacilities: string[];
  amenities: string[];
  accessibilityFeatures: string[];
  packagesAvailable: string[];
  startingRateLabel: string;
  baseRateNumeric: number | null;
  cancellationPolicy: string;
  photoUrl: string;
  photoCaption: string;
  featured: boolean;
  availableDemoUnits: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  priceLabel: string;
  dietary: string[];
  signature?: boolean;
}

export interface DiningVenue {
  id: string;
  slug: string;
  name: string;
  cuisine: string;
  summary: string;
  fullDescription: string;
  chefLabel: string;
  breakfastHours: string;
  lunchHours: string;
  dinnerHours: string;
  dressCode: string;
  privateDiningAvailable: boolean;
  photoUrl: string;
  photoCaption: string;
  signatureDishes: string[];
  menu: MenuItem[];
}

export interface OfferPackage {
  id: string;
  title: string;
  category: string;
  description: string;
  inclusions: string[];
  promoCode: string;
  discountLabel: string;
  validityLabel: string;
  terms: string;
  availabilityStatus: string;
}

export interface SpaTreatment {
  id: string;
  name: string;
  category: string;
  duration: string;
  priceLabel: string;
  description: string;
}

export interface ExperienceItem {
  id: string;
  title: string;
  category: string;
  duration: string;
  distanceLabel: string;
  description: string;
  itineraryNotes: string;
  reservationRequired: boolean;
  photoUrl: string;
}

export interface EventVenue {
  id: string;
  name: string;
  eventTypes: string[];
  areaSqm: string;
  theatreCapacity: number | null;
  banquetCapacity: number | null;
  boardroomCapacity: number | null;
  equipment: string[];
  cateringOptions: string;
  description: string;
}

export interface GalleryPhoto {
  id: string;
  category: 'Exterior' | 'Lobby & Reception' | 'Rooms & Suites' | 'Restaurants' | 'Swimming Pool' | 'Spa' | 'Events' | 'Surroundings';
  title: string;
  caption: string;
  photoUrl: string;
  isPlaceholder: boolean;
}

export interface JournalArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  publishedLabel: string;
  readTime: string;
  excerpt: string;
  body: string[];
  photoUrl: string;
}

export interface TestimonialItem {
  id: string;
  guestName: string;
  origin: string;
  platform: string;
  ratingLabel: string;
  quote: string;
  verified: boolean;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export type OgType = 'website' | 'article' | 'place';
export type TwitterCardType = 'summary_large_image' | 'summary';

export interface PageSeoConfig {
  path: string;
  pageLabel: string;
  group?: 'Core Pages' | 'Rooms & Hospitality' | 'Guest & Booking' | 'Policies & System';
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType: OgType;
  twitterCard: TwitterCardType;
  canonicalOverride?: string;
  noIndex?: boolean;
}

export interface SeoConfig {
  defaultTitle: string;
  defaultDescription: string;
  defaultOgImage: string;
  ogSiteName: string;
  canonicalDomain: string;
  ga4MeasurementId: string;
  gscVerificationMeta: string;
  pages: Record<string, PageSeoConfig>;
}

export interface ReservationRecord {
  reference: string;
  createdAt: string;
  status: 'PENDING_PMS_CONFIRMATION' | 'MODIFICATION_REQUESTED' | 'CANCELLATION_REQUESTED' | 'DEMO_BOOKING_REQUEST';
  paymentStatus: 'NOT_CHARGED_DEMO' | 'GATEWAY_PENDING';
  paymentProvider: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  roomsCount: number;
  roomId: string;
  roomName: string;
  mealPlan: string;
  offerCode: string;
  corporateCode: string;
  estimatedTotalLabel: string;
  currency: CurrencyCode;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestCountry: string;
  arrivalTime: string;
  specialRequests: string;
  guestUserId?: string | null;
  modificationNote?: string;
}

export interface InquiryRecord {
  id: string;
  createdAt: string;
  type: 'general' | 'dining' | 'spa' | 'event' | 'wedding' | 'transfer' | 'concierge' | 'feedback';
  name: string;
  email: string;
  phone: string;
  subject: string;
  preferredDate?: string;
  guestCount?: string;
  department?: string;
  message: string;
  status: 'NEW' | 'REVIEWED';
}

export interface NewsletterRecord {
  id: string;
  email: string;
  consentGiven: boolean;
  subscribedAt: string;
  language: string;
}

export interface GuestUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  preferences: string;
  marketingConsent: boolean;
  loyaltyTierLabel: string;
}

export interface HotelDatabaseState {
  brand: BrandConfig;
  seo: SeoConfig;
  rooms: RoomCategory[];
  dining: DiningVenue[];
  offers: OfferPackage[];
  spaTreatments: SpaTreatment[];
  experiences: ExperienceItem[];
  events: EventVenue[];
  gallery: GalleryPhoto[];
  journal: JournalArticle[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}
