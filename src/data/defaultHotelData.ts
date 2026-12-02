import type { HotelDatabaseState, PageSeoConfig } from '../types/hotel.ts';

export const HERO_MEDIA_PATH =
  '/src/assets/images/royal_dayamanti_palace_hero_1796134464113.jpg';

export const DEFAULT_OG_IMAGE_PATH =
  '/assets/aistudio/Royal_Dayamanti_Palace_at_Dusk_cf37b036.png';

function createPageSeo(
  path: string,
  pageLabel: string,
  group: PageSeoConfig['group'],
  metaTitle: string,
  metaDescription: string,
  options?: Partial<Pick<PageSeoConfig, 'ogTitle' | 'ogDescription' | 'ogImage' | 'ogType' | 'twitterCard' | 'noIndex'>>
): PageSeoConfig {
  return {
    path,
    pageLabel,
    group,
    metaTitle,
    metaDescription,
    ogTitle: options?.ogTitle ?? metaTitle,
    ogDescription: options?.ogDescription ?? metaDescription,
    ogImage: options?.ogImage ?? DEFAULT_OG_IMAGE_PATH,
    ogType: options?.ogType ?? 'website',
    twitterCard: options?.twitterCard ?? 'summary_large_image',
    canonicalOverride: '',
    noIndex: options?.noIndex ?? false,
  };
}

export const DEFAULT_PAGE_SEO: Record<string, PageSeoConfig> = {
  '/': createPageSeo(
    '/',
    'Home',
    'Core Pages',
    'Royal Daymanti Palace Hotel – Damoh | Five-Star Palace Hotel',
    'Discover Royal Daymanti Palace Hotel in Damoh. Reserve regal suites, savour fine dining, host grand celebrations, and enjoy five-star hospitality.',
    { ogType: 'place' }
  ),
  '/about': createPageSeo(
    '/about',
    'About Us',
    'Core Pages',
    'Our Heritage & Architecture | Royal Daymanti Palace Hotel',
    'Explore the story, architectural heritage, and five-star service philosophy behind Royal Daymanti Palace Hotel in Damoh, Madhya Pradesh.'
  ),
  '/rooms': createPageSeo(
    '/rooms',
    'Rooms & Suites',
    'Rooms & Hospitality',
    'Luxury Rooms & Royal Suites | Royal Daymanti Palace Hotel',
    'Compare our luxury guestrooms, panoramic suites, and royal residences with spacious layouts, serene views, and direct stay reservations.'
  ),
  '/offers': createPageSeo(
    '/offers',
    'Offers & Packages',
    'Rooms & Hospitality',
    'Exclusive Offers & Stay Packages | Royal Daymanti Palace Hotel',
    'Unlock seasonal palace retreats, honeymoon escapes, early-booking privileges, and curated dining packages at Royal Daymanti Palace Hotel.'
  ),
  '/dining': createPageSeo(
    '/dining',
    'Dining & Lounges',
    'Rooms & Hospitality',
    'Fine Dining & Royal Lounges | Royal Daymanti Palace Hotel',
    'Indulge in heirloom regional cuisine, curated cellar pairings, and candlelit terrace dining at Royal Daymanti Palace Hotel restaurants.'
  ),
  '/spa-wellness': createPageSeo(
    '/spa-wellness',
    'Spa & Wellness',
    'Rooms & Hospitality',
    'Royal Spa & Holistic Wellness | Royal Daymanti Palace Hotel',
    'Restore balance with Ayurvedic rituals, botanical therapies, hydrotherapy suites, and tranquil wellness treatments at our palace spa.'
  ),
  '/pool-fitness': createPageSeo(
    '/pool-fitness',
    'Pool & Fitness',
    'Rooms & Hospitality',
    'Poolside Sanctuary & Fitness Studio | Royal Daymanti Palace Hotel',
    'Unwind beside the palace infinity pool, sun loungers, and private fitness pavilion designed for serene rejuvenation throughout your stay.'
  ),
  '/experiences': createPageSeo(
    '/experiences',
    'Signature Experiences',
    'Rooms & Hospitality',
    'Curated Palace Experiences | Royal Daymanti Palace Hotel',
    'Enjoy bespoke cultural evenings, culinary masterclasses, heritage walks, and private concierge itineraries curated around your stay.'
  ),
  '/local-attractions': createPageSeo(
    '/local-attractions',
    'Local Attractions',
    'Rooms & Hospitality',
    'Explore Damoh & Surroundings | Royal Daymanti Palace Hotel',
    'Discover temples, forts, wildlife reserves, and scenic landmarks around Damoh with private chauffeur excursions from our concierge.'
  ),
  '/meetings-events': createPageSeo(
    '/meetings-events',
    'Meetings & Events',
    'Rooms & Hospitality',
    'Royal Banquets, Meetings & Events | Royal Daymanti Palace Hotel',
    'Host executive conferences, gala dinners, and private gatherings in majestic pillarless ballrooms with dedicated culinary and AV teams.'
  ),
  '/weddings-celebrations': createPageSeo(
    '/weddings-celebrations',
    'Weddings & Celebrations',
    'Rooms & Hospitality',
    'Palace Weddings & Celebrations | Royal Daymanti Palace Hotel',
    'Celebrate unforgettable destination weddings, royal processions, and courtyard receptions in timeless architectural grandeur in Damoh.'
  ),
  '/gallery': createPageSeo(
    '/gallery',
    'Photo Gallery',
    'Core Pages',
    'Palace Photography Gallery | Royal Daymanti Palace Hotel',
    'Browse photography of our twilight facade, grand courtyard, luxury suites, signature restaurants, and celebration spaces.'
  ),
  '/journal': createPageSeo(
    '/journal',
    'Palace Journal',
    'Core Pages',
    'The Palace Journal & Stories | Royal Daymanti Palace Hotel',
    'Read seasonal stories, chef notes, heritage features, and travel inspiration from Royal Daymanti Palace Hotel in Madhya Pradesh.',
    { ogType: 'article' }
  ),
  '/contact': createPageSeo(
    '/contact',
    'Contact & Directions',
    'Core Pages',
    'Contact Concierge & Directions | Royal Daymanti Palace Hotel',
    'Reach our 24/7 reservations desk, plan airport or rail transfers, and view our interactive Damoh location map and arrival details.'
  ),
  '/faqs': createPageSeo(
    '/faqs',
    'FAQs',
    'Core Pages',
    'Frequently Asked Questions | Royal Daymanti Palace Hotel',
    'Find clear answers on check-in times, airport transfers, dining reservations, accessibility, and flexible booking policies.'
  ),
  '/book': createPageSeo(
    '/book',
    'Book Your Stay',
    'Guest & Booking',
    'Direct Reservations & Rates | Royal Daymanti Palace Hotel',
    'Check real-time availability, select room packages, apply promo codes, and request your direct stay reservation at Royal Daymanti Palace Hotel.'
  ),
  '/booking-confirmation': createPageSeo(
    '/booking-confirmation',
    'Booking Confirmation',
    'Guest & Booking',
    'Reservation Confirmation | Royal Daymanti Palace Hotel',
    'View your Royal Daymanti Palace Hotel reservation summary, stay dates, arrival preferences, and concierge contact details.',
    { noIndex: true }
  ),
  '/manage-reservation': createPageSeo(
    '/manage-reservation',
    'Manage Reservation',
    'Guest & Booking',
    'Manage Your Reservation | Royal Daymanti Palace Hotel',
    'Look up your booking reference to review stay details, request modifications, or contact the palace reservations team.'
  ),
  '/guest-portal': createPageSeo(
    '/guest-portal',
    'Guest Portal',
    'Guest & Booking',
    'Guest Account & Preferences | Royal Daymanti Palace Hotel',
    'Sign in to your Royal Daymanti Palace Hotel guest profile to view stays, save preferences, and enjoy streamlined reservations.'
  ),
  '/admin': createPageSeo(
    '/admin',
    'Staff Admin CMS',
    'Policies & System',
    'Staff Admin CMS | Royal Daymanti Palace Hotel',
    'Internal hospitality operations dashboard for authorized Royal Daymanti Palace Hotel staff to manage rooms, inquiries, and SEO settings.',
    { noIndex: true }
  ),
  '/privacy-policy': createPageSeo(
    '/privacy-policy',
    'Privacy Policy',
    'Policies & System',
    'Guest Privacy Policy | Royal Daymanti Palace Hotel',
    'Learn how Royal Daymanti Palace Hotel collects, protects, and processes personal reservation and inquiry information.'
  ),
  '/terms-conditions': createPageSeo(
    '/terms-conditions',
    'Terms & Conditions',
    'Policies & System',
    'Terms & Conditions | Royal Daymanti Palace Hotel',
    'Review booking terms, check-in guidelines, and property policies governing stays and events at Royal Daymanti Palace Hotel.'
  ),
  '/cancellation-policy': createPageSeo(
    '/cancellation-policy',
    'Cancellation Policy',
    'Policies & System',
    'Cancellation & Amendment Policy | Royal Daymanti Palace Hotel',
    'Read flexible and seasonal rate cancellation windows, amendment guidelines, and refund terms for Royal Daymanti Palace Hotel.'
  ),
  '/cookie-policy': createPageSeo(
    '/cookie-policy',
    'Cookie Policy',
    'Policies & System',
    'Cookie Preferences & Policy | Royal Daymanti Palace Hotel',
    'Understand how essential session cookies and optional analytics preferences operate on the Royal Daymanti Palace Hotel website.'
  ),
  '/accessibility': createPageSeo(
    '/accessibility',
    'Accessibility Statement',
    'Policies & System',
    'Property & Web Accessibility | Royal Daymanti Palace Hotel',
    'Explore our commitment to barrier-free digital navigation, step-free suites, and inclusive hospitality at Royal Daymanti Palace Hotel.'
  ),
};

export const DEFAULT_HOTEL_DATA: HotelDatabaseState = {
  brand: {
    hotelName: 'Royal Daymanti Palace Hotel',
    brandWordmark: 'ROYAL DAYMANTI PALACE HOTEL',
    tagline: 'Experience Royal Hospitality · Luxury · Comfort · Elegance',
    location: 'Damoh, India',
    category: 'Luxury / Five-Star Palace Hotel',
    phone: '[PHONE NUMBER — Editable]',
    whatsapp: '[WHATSAPP NUMBER — Editable]',
    reservationEmail: '[EMAIL ADDRESS — Editable]',
    address: '[FULL ADDRESS — Damoh, Madhya Pradesh]',
    currency: 'INR',
    additionalLanguages: ['Hindi (हिन्दी)', 'French (Français)', 'Spanish (Español)'],
    instagramUrl: '[INSTAGRAM URL]',
    facebookUrl: '[FACEBOOK URL]',
    youtubeUrl: '[YOUTUBE URL]',
    bookingSystem: '[PMS / CHANNEL MANAGER / BOOKING ENGINE]',
    pmsConnected: false,
    paymentGateway: 'Stripe / Razorpay / PayPal (Configurable)',
    paymentConnected: false,
    airportDistance: '[DISTANCE TO AIRPORT & RAILWAY STATION — Editable]',
    checkInTime: '15:00 (Editable)',
    checkOutTime: '11:00 (Editable)',
    supportHours: '24/7 Reservations & Concierge Desk (Editable)',
    coordinatesLabel: '[LATITUDE / LONGITUDE — Configure Google Maps Embed]',
  },
  seo: {
    defaultTitle: 'Royal Daymanti Palace Hotel – Damoh | Luxury Hospitality & Reservations',
    defaultDescription:
      'Welcome to Royal Daymanti Palace Hotel in Damoh. Experience royal hospitality, refined rooms and suites, fine dining, events, and direct stay reservations.',
    defaultOgImage: DEFAULT_OG_IMAGE_PATH,
    ogSiteName: 'Royal Daymanti Palace Hotel',
    canonicalDomain: 'https://example-hotel-domain.com',
    ga4MeasurementId: '',
    gscVerificationMeta: '',
    pages: DEFAULT_PAGE_SEO,
  },
  rooms: [
    {
      id: 'room-1',
      slug: 'horizon-terrace-room',
      name: 'Horizon Terrace Room [Editable Category]',
      category: 'Luxury Guestroom',
      shortDescription:
        'Sun-drenched minimalist sanctuary with private outdoor terrace, architectural limewash finishes, and curated coastal calm.',
      fullDescription:
        'Designed for unhurried mornings and golden-hour stillness, this category serves as an editable template for your lead-in luxury room. Replace dimensions, occupancy, bed configurations, and verified PMS rates directly from the Staff Admin Console.',
      sizeSqm: '[XX m² — Editable]',
      maxOccupancy: 2,
      maxAdults: 2,
      maxChildren: 0,
      bedConfig: '[King Bed / Twin Configuration — Editable]',
      viewType: '[Sea / Caldera / Garden View — Editable]',
      bathroomFacilities: [
        'Walk-in rain shower [Verify with property]',
        'Natural stone vanity [Verify with property]',
        'Artisanal bath amenities [Editable]',
      ],
      amenities: [
        'Complimentary Wi-Fi',
        'Private terrace seating',
        'Climate control',
        'In-room espresso & tea service',
        'Electronic safe',
      ],
      accessibilityFeatures: [
        'Step-free threshold option [Confirm room unit]',
        'Visual & tactile emergency indicators [Confirm compliance]',
      ],
      packagesAvailable: ['Room Only', 'Bed & Breakfast [Editable]', 'Early Booking Offer'],
      startingRateLabel: '[Live Rate Upon PMS Connection]',
      baseRateNumeric: null,
      cancellationPolicy: '[Insert verified flexible & non-refundable cancellation terms]',
      photoUrl: '',
      photoCaption: '[PHOTO PLACEHOLDER — Upload verified Room photography in Admin CMS]',
      featured: true,
      availableDemoUnits: 4,
    },
    {
      id: 'room-2',
      slug: 'signature-caldera-suite',
      name: 'Signature Panoramic Suite [Editable Category]',
      category: 'Signature Suite',
      shortDescription:
        'Expansive indoor-outdoor living quarters featuring a separate lounge, private plunge terrace, and uninterrupted horizon vistas.',
      fullDescription:
        'Crafted around calm architectural curves and abundant daylight, this signature suite template highlights spacious layouts ideal for couples and extended retreats. Connect your PMS or channel manager to synchronize live inventory and nightly tariffs.',
      sizeSqm: '[XX m² — Editable]',
      maxOccupancy: 3,
      maxAdults: 3,
      maxChildren: 1,
      bedConfig: '[King Bed + Lounge Daybed — Editable]',
      viewType: '[Panoramic Horizon View — Editable]',
      bathroomFacilities: [
        'Freestanding soaking tub [Verify with property]',
        'Dual stone basins [Verify with property]',
        'Separate rain shower [Verify with property]',
      ],
      amenities: [
        'Complimentary Wi-Fi',
        'Private plunge terrace [Editable]',
        'Dedicated lounge area',
        '24-hour room service [If offered]',
        'Curated minibar [Editable]',
      ],
      accessibilityFeatures: [
        'Wide doorway clearances [Confirm exact width]',
        'Accessible terrace access on select suites [Confirm]',
      ],
      packagesAvailable: ['Bed & Breakfast [Editable]', 'Romantic Getaway Package', 'Honeymoon Package'],
      startingRateLabel: '[Live Rate Upon PMS Connection]',
      baseRateNumeric: null,
      cancellationPolicy: '[Insert verified suite cancellation policy]',
      photoUrl: '',
      photoCaption: '[PHOTO PLACEHOLDER — Upload verified Signature Suite photography in Admin]',
      featured: true,
      availableDemoUnits: 2,
    },
    {
      id: 'room-3',
      slug: 'grand-residence-villa',
      name: 'Grand Two-Bedroom Residence [Editable Category]',
      category: 'Private Residence / Villa',
      shortDescription:
        'Discreet multi-room sanctuary tailored for families or private gatherings with bespoke dining terrace and concierge privileges.',
      fullDescription:
        'Our flagship multi-bedroom accommodation template offers full privacy, generous dining terraces, and seamless family or small-group hosting. Update verified room counts, floor plans, and seasonal pricing via the Admin CMS.',
      sizeSqm: '[XXX m² — Editable]',
      maxOccupancy: 5,
      maxAdults: 4,
      maxChildren: 2,
      bedConfig: '[2 King Bedrooms + Living Salon — Editable]',
      viewType: '[Full Estate & Horizon View — Editable]',
      bathroomFacilities: [
        'Two en-suite stone bathrooms [Verify]',
        'Outdoor shower terrace [Verify]',
        'Luxury linen robes & slippers [Editable]',
      ],
      amenities: [
        'Complimentary Wi-Fi',
        'Private dining terrace',
        'Dedicated concierge liaison',
        'Private transfer coordination [Editable]',
        'In-residence dining setup',
      ],
      accessibilityFeatures: [
        'Ground-level private entry option [Confirm]',
        'Accessible en-suite configuration [Confirm]',
      ],
      packagesAvailable: ['Family Retreat Package', 'Long-Stay Offer', 'Half Board [Editable]'],
      startingRateLabel: '[Live Rate Upon PMS Connection]',
      baseRateNumeric: null,
      cancellationPolicy: '[Insert verified villa/residence deposit & cancellation policy]',
      photoUrl: '',
      photoCaption: '[PHOTO PLACEHOLDER — Upload verified Residence photography in Admin]',
      featured: true,
      availableDemoUnits: 1,
    },
  ],
  dining: [
    {
      id: 'dining-1',
      slug: 'thalassa-terrace-restaurant',
      name: '[Signature Restaurant Name — Editable]',
      cuisine: 'Contemporary Mediterranean & Seasonal Coastal Cuisine [Editable]',
      summary:
        'Open-air terrace dining celebrating regional harvests, line-caught seafood, and sommelier-curated cellar pairings.',
      fullDescription:
        'Configure your signature dining venue details, Executive Chef biography, seasonal tasting menus, and dietary accommodations here. Table reservation requests flow directly to your hospitality concierge queue.',
      chefLabel: '[Executive Chef Name — Editable in Admin]',
      breakfastHours: '07:30 – 10:30 [Editable]',
      lunchHours: '12:30 – 15:30 [Editable]',
      dinnerHours: '18:30 – 22:30 [Editable]',
      dressCode: 'Resort Elegant [Editable]',
      privateDiningAvailable: true,
      photoUrl: '',
      photoCaption: '[PHOTO PLACEHOLDER — Upload verified Restaurant photography in Admin]',
      signatureDishes: [
        '[Signature Dish 01 — Editable]',
        '[Signature Dish 02 — Editable]',
        '[Signature Dessert — Editable]',
      ],
      menu: [
        {
          id: 'm1',
          name: '[Seasonal Coastal Starter — Editable]',
          description: 'Prepared with locally sourced olive oil, citrus herbs, and artisanal sea salt [Replace with verified dish description].',
          priceLabel: '[Price — Editable]',
          dietary: ['GF', 'V'],
          signature: true,
        },
        {
          id: 'm2',
          name: '[Catch of the Day / Main Course — Editable]',
          description: 'Chargrilled coastal catch accompanied by roasted heritage vegetables and saffron reduction [Editable].',
          priceLabel: '[Price — Editable]',
          dietary: ['GF'],
          signature: true,
        },
        {
          id: 'm3',
          name: '[Plant-Forward Harvest Plate — Editable]',
          description: 'Slow-roasted seasonal produce with tahini emulsion and toasted grains [Editable].',
          priceLabel: '[Price — Editable]',
          dietary: ['VG', 'DF'],
        },
      ],
    },
    {
      id: 'dining-2',
      slug: 'solis-poolside-bar-lounge',
      name: '[Poolside Bar & Sunset Lounge — Editable]',
      cuisine: 'Artisanal Cocktails, Light Plates & Specialty Coffee [Editable]',
      summary:
        'Day-to-dusk lounge overlooking the main pool terrace with botanical aperitifs, light Mediterranean fare, and sunset views.',
      fullDescription:
        'Use this venue slot for your hotel bar, cafe, or rooftop sunset lounge. Update daily service hours, signature mixology menu, and private reception availability from the Admin panel.',
      chefLabel: '[Head Mixologist / Bar Director — Editable]',
      breakfastHours: '10:00 – 12:00 (Coffee & Pastries) [Editable]',
      lunchHours: '12:00 – 18:00 (Poolside Menu) [Editable]',
      dinnerHours: '18:00 – 00:00 (Aperitifs & Small Plates) [Editable]',
      dressCode: 'Casual Chic [Editable]',
      privateDiningAvailable: true,
      photoUrl: '',
      photoCaption: '[PHOTO PLACEHOLDER — Upload verified Lounge photography in Admin]',
      signatureDishes: [
        '[Signature Botanical Aperitif — Editable]',
        '[Artisanal Mezze Selection — Editable]',
      ],
      menu: [
        {
          id: 'm4',
          name: '[Signature Sunset Aperitif — Editable]',
          description: 'Infused Mediterranean botanicals, citrus zest, and sparkling mineral water [Editable].',
          priceLabel: '[Price — Editable]',
          dietary: ['VG', 'GF'],
          signature: true,
        },
        {
          id: 'm5',
          name: '[Artisanal Mezzeh Board — Editable]',
          description: 'Regional cheeses, marinated olives, wood-fired flatbread, and seasonal dips [Editable].',
          priceLabel: '[Price — Editable]',
          dietary: ['V'],
        },
      ],
    },
  ],
  offers: [
    {
      id: 'offer-1',
      title: 'Early Booking Privilege [Editable Offer]',
      category: 'Early Booking',
      description:
        'Reserve your stay in advance to unlock preferred seasonal privileges. Edit exact percentage savings and lead-time windows in Admin.',
      inclusions: [
        '[Daily breakfast for two — Verify]',
        '[Preferred room category upgrade subject to availability — Verify]',
        '[Flexible modification terms — Specify]',
      ],
      promoCode: 'EARLYSTAY',
      discountLabel: '[Advance Purchase Benefit — Configure in PMS]',
      validityLabel: 'Valid for bookings made [XX] days prior · Expires [DD MMM YYYY]',
      terms: 'Subject to seasonal availability and minimum stay requirements. Taxes and local levies apply as configured in PMS.',
      availabilityStatus: 'Active Template — Connect PMS to Validate Live Rates',
    },
    {
      id: 'offer-2',
      title: 'Romantic & Honeymoon Escape [Editable Offer]',
      category: 'Romantic & Honeymoon',
      description:
        'Curated celebration stay designed around private dining, couples spa rituals, and unhurried coastal mornings.',
      inclusions: [
        '[Welcome artisanal amenity on arrival — Verify]',
        '[Private candlelight dinner setup — Verify]',
        '[Late check-out subject to availability — Verify]',
      ],
      promoCode: 'ROMANCE',
      discountLabel: '[Curated Package — Configure Rate in PMS]',
      validityLabel: 'Available year-round [Verify blackout dates] · Expires [DD MMM YYYY]',
      terms: 'Minimum [X] nights stay required. Advance spa & dining reservations recommended.',
      availabilityStatus: 'Active Template — Request / PMS Sync',
    },
    {
      id: 'offer-3',
      title: 'Extended Sanctuary & Long-Stay Offer [Editable Offer]',
      category: 'Long-Stay & Seasonal',
      description:
        'Stay [X]+ nights and immerse deeper into local culture, wellness rituals, and private transfers.',
      inclusions: [
        '[Complimentary one-way airport transfer — Verify]',
        '[Wellness sanctuary credit — Verify]',
        '[Dedicated concierge itinerary — Verify]',
      ],
      promoCode: 'EXTEND',
      discountLabel: '[Complimentary Night / Rate Benefit — Configure]',
      validityLabel: 'Valid on stays of [X]+ consecutive nights · Expires [DD MMM YYYY]',
      terms: 'Non-combinable with other corporate or promotional codes unless specified by hotel policy.',
      availabilityStatus: 'Active Template — Request / PMS Sync',
    },
  ],
  spaTreatments: [
    {
      id: 'spa-1',
      name: '[Signature Aegean Mineral Ritual — Editable]',
      category: 'Body Ritual',
      duration: '90 min [Editable]',
      priceLabel: '[Price Upon Configuration]',
      description: 'Full-body exfoliation, warm volcanic stone massage, and hydrating botanical wrap [Replace with verified spa menu description].',
    },
    {
      id: 'spa-2',
      name: '[Restorative Holistic Facial — Editable]',
      category: 'Facial Care',
      duration: '60 min [Editable]',
      priceLabel: '[Price Upon Configuration]',
      description: 'Lymphatic sculpting, botanical serums, and calming acupressure tailored to sun-exposed skin [Editable].',
    },
    {
      id: 'spa-3',
      name: '[Sunrise Breathwork & Private Yoga — Editable]',
      category: 'Movement & Mindfulness',
      duration: '60 min [Editable]',
      priceLabel: '[Included / Private Fee — Editable]',
      description: 'Guided terrace practice overlooking the water, tailored to guest mobility and pace [Editable].',
    },
  ],
  experiences: [
    {
      id: 'exp-1',
      title: 'Private Sunset Sailing & Cove Exploration [Editable]',
      category: 'Maritime & Sunset',
      duration: '[4–5 Hours — Editable]',
      distanceLabel: '[XX min transfer to Marina — Editable]',
      description: 'Explore secluded coves, volcanic coastlines, and open-sea horizons aboard a chartered catamaran curated by our concierge.',
      itineraryNotes: 'Includes private pier transfer, bespoke refreshments, and sunset anchorage [Verify inclusions].',
      reservationRequired: true,
      photoUrl: HERO_MEDIA_PATH,
    },
    {
      id: 'exp-2',
      title: 'Artisanal Vineyard & Culinary Heritage Tour [Editable]',
      category: 'Culture & Gastronomy',
      duration: '[3 Hours — Editable]',
      distanceLabel: '[XX km from Hotel — Editable]',
      description: 'Private sommelier-led tasting through historic hillside estates paired with regional artisanal delicacies.',
      itineraryNotes: 'Private chauffeur coordination available upon request [Editable].',
      reservationRequired: true,
      photoUrl: '',
    },
    {
      id: 'exp-3',
      title: 'Guided Architectural & Village Walk [Editable]',
      category: 'Heritage & Sightseeing',
      duration: '[2.5 Hours — Editable]',
      distanceLabel: '[Direct from Hotel / XX min — Editable]',
      description: 'Discover Cycladic heritage, historic chapels, independent galleries, and quiet coastal footpaths at an unhurried pace.',
      itineraryNotes: 'Morning or late-afternoon departures recommended [Editable].',
      reservationRequired: true,
      photoUrl: '',
    },
  ],
  events: [
    {
      id: 'event-1',
      name: '[Grand Panorama Terrace — Editable Venue]',
      eventTypes: ['Weddings & Celebrations', 'Private Galas', 'Cocktail Receptions'],
      areaSqm: '[XXX m² — Editable]',
      theatreCapacity: null,
      banquetCapacity: null,
      boardroomCapacity: null,
      equipment: ['Bespoke acoustic audio setup [Verify]', 'Architectural evening lighting [Verify]', 'Dedicated catering kitchen access'],
      cateringOptions: 'Custom multi-course plated menus, tasting stations, and sommelier beverage packages [Editable].',
      description: 'Open-air architectural terrace suited to milestone celebrations and sunset wedding ceremonies. Enter verified guest capacities in Admin.',
    },
    {
      id: 'event-2',
      name: '[Executive Salon & Boardroom — Editable Venue]',
      eventTypes: ['Corporate Retreats', 'Board Meetings', 'Private Briefings'],
      areaSqm: '[XX m² — Editable]',
      theatreCapacity: null,
      banquetCapacity: null,
      boardroomCapacity: null,
      equipment: ['High-speed dedicated Wi-Fi', '4K presentation display & video conferencing [Verify]', 'Natural daylight with blackout blinds'],
      cateringOptions: 'Artisanal coffee breaks, working Mediterranean lunches, and private executive dinners [Editable].',
      description: 'Discreet indoor meeting venue engineered for leadership offsites and private briefings. Enter verified capacities & floor plan PDF in Admin.',
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      category: 'Exterior',
      title: 'Royal Daymanti Palace Hotel at Dusk',
      caption: 'Illuminated palace facade, manicured gardens, and arrival fountain at twilight',
      photoUrl: HERO_MEDIA_PATH,
      isPlaceholder: false,
    },
    {
      id: 'gal-2',
      category: 'Lobby & Reception',
      title: 'Arrival Lounge & Reception [Photo Slot]',
      caption: '[PHOTO PLACEHOLDER — Upload verified lobby & reception photography in Admin CMS]',
      photoUrl: '',
      isPlaceholder: true,
    },
    {
      id: 'gal-3',
      category: 'Rooms & Suites',
      title: 'Suite Interior & Private Terrace [Photo Slot]',
      caption: '[PHOTO PLACEHOLDER — Upload verified suite photography in Admin CMS]',
      photoUrl: '',
      isPlaceholder: true,
    },
    {
      id: 'gal-4',
      category: 'Restaurants',
      title: 'Signature Terrace Dining [Photo Slot]',
      caption: '[PHOTO PLACEHOLDER — Upload verified dining photography in Admin CMS]',
      photoUrl: '',
      isPlaceholder: true,
    },
    {
      id: 'gal-5',
      category: 'Swimming Pool',
      title: 'Infinity Pool Deck [Photo Slot]',
      caption: '[PHOTO PLACEHOLDER — Upload verified pool deck photography in Admin CMS]',
      photoUrl: '',
      isPlaceholder: true,
    },
    {
      id: 'gal-6',
      category: 'Spa',
      title: 'Spa & Hydrotherapy Sanctuary [Photo Slot]',
      caption: '[PHOTO PLACEHOLDER — Upload verified spa photography in Admin CMS]',
      photoUrl: '',
      isPlaceholder: true,
    },
    {
      id: 'gal-7',
      category: 'Events',
      title: 'Weddings & Private Gatherings [Photo Slot]',
      caption: '[PHOTO PLACEHOLDER — Upload verified events photography in Admin CMS]',
      photoUrl: '',
      isPlaceholder: true,
    },
    {
      id: 'gal-8',
      category: 'Surroundings',
      title: 'Garden Courtyard & Approach',
      caption: '[PHOTO PLACEHOLDER — Upload verified local surroundings photography in Admin CMS]',
      photoUrl: '',
      isPlaceholder: true,
    },
  ],
  journal: [
    {
      id: 'post-1',
      slug: 'architecture-of-mediterranean-calm',
      title: 'The Architecture of Unhurried Light [Editable Journal Essay]',
      category: 'Design & Architecture',
      publishedLabel: '[Publication Date — Editable]',
      readTime: '4 min read',
      excerpt:
        'How limewashed plaster, natural limestone, and open horizon lines shape an atmosphere of quiet restoration.',
      body: [
        'True luxury hospitality rarely announces itself loudly. It lives in the coolness of natural stone underfoot, the cadence of morning shadows across an ivory terrace, and the effortless transition between sheltered interior calm and open sea air.',
        'Replace this editorial essay with your property’s authentic architectural story, local artisans, material provenance, and seasonal destination dispatches via the Admin CMS.',
      ],
      photoUrl: HERO_MEDIA_PATH,
    },
    {
      id: 'post-2',
      slug: 'seasonal-table-coastal-harvest',
      title: 'From Island Soil to Sunset Table [Editable Journal Essay]',
      category: 'Culinary Notes',
      publishedLabel: '[Publication Date — Editable]',
      readTime: '3 min read',
      excerpt:
        'Exploring regional olive groves, volcanic-soil viticulture, and the rhythm of our seasonal dining menus.',
      body: [
        'Each season brings distinct botanicals, heirloom produce, and coastal harvests that guide our culinary calendar.',
        'Use the Admin Journal editor to publish interviews with your Executive Chef, sommelier pairing guides, and cultural calendar announcements.',
      ],
      photoUrl: '',
    },
  ],
  testimonials: [
    {
      id: 'test-1',
      guestName: '[Verified Guest Name — Editable]',
      origin: '[City / Stay Date — Editable]',
      platform: '[Verified Review Source / Google Reviews — Editable]',
      ratingLabel: '[Rating Pending Verification]',
      quote:
        '[Placeholder for verified guest feedback. Never fabricate reviews—paste authentic approved guest quotes and link to your verified Google Reviews or TripAdvisor profile in Admin.]',
      verified: false,
    },
    {
      id: 'test-2',
      guestName: '[Verified Guest Name 02 — Editable]',
      origin: '[City / Stay Date — Editable]',
      platform: '[Direct Guest Survey — Editable]',
      ratingLabel: '[Rating Pending Verification]',
      quote:
        '[Placeholder for second verified review. Staff can publish, edit, or hide testimonials anytime inside the Admin Dashboard.]',
      verified: false,
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      category: 'Reservations & Check-In',
      question: 'What are the standard check-in and check-out times?',
      answer:
        'Standard check-in begins at [15:00 — Editable] and check-out is by [11:00 — Editable]. Early arrival and late departure requests are accommodated subject to live availability.',
    },
    {
      id: 'faq-2',
      category: 'Transfers & Arrival',
      question: 'Does the hotel arrange private airport or port transfers?',
      answer:
        'Yes, private chauffeur transfers can be requested during booking or via our Concierge & Contact page once your flight or ferry schedule is confirmed.',
    },
    {
      id: 'faq-3',
      category: 'Booking Engine & Payments',
      question: 'How are live room rates and payments processed?',
      answer:
        'This site is architected for direct PMS/Channel Manager synchronization and tokenized payment gateways (Stripe, Razorpay, or PayPal). Until live PMS and gateway credentials are connected, reservations submitted online are recorded as non-charged booking requests for confirmation.',
    },
    {
      id: 'faq-4',
      category: 'Accessibility & Dietary Needs',
      question: 'Can you accommodate accessibility requirements and special diets?',
      answer:
        'Please note accessibility preferences or dietary requirements in the reservation special requests field or contact our reservations desk directly prior to arrival.',
    },
  ],
};
