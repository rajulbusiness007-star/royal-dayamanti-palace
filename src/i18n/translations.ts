import { CurrencyCode, LanguageCode } from '../types/hotel';

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  el: 'Ελληνικά',
  fr: 'Français',
  es: 'Español',
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  EUR: '€',
  USD: '$',
  GBP: '£',
  INR: '₹',
};

export const UI_COPY: Record<
  LanguageCode,
  {
    navHome: string;
    navRooms: string;
    navDining: string;
    navExperiences: string;
    navContact: string;
    navMenu: string;
    bookStay: string;
    exploreHotel: string;
    heroHeadline: string;
    heroSubtitle: string;
    searchAvailability: string;
    checkIn: string;
    checkOut: string;
    adults: string;
    children: string;
    rooms: string;
    promoCode: string;
    corporateCode: string;
    viewDetails: string;
    bookNow: string;
  }
> = {
  en: {
    navHome: 'Home',
    navRooms: 'Rooms & Suites',
    navDining: 'Dining',
    navExperiences: 'Experiences',
    navContact: 'Contact',
    navMenu: 'Explore All',
    bookStay: 'Book Your Stay',
    exploreHotel: 'Explore the Hotel',
    heroHeadline: 'An Extraordinary Stay. An Unforgettable Experience.',
    heroSubtitle:
      'Discover exceptional hospitality, refined comfort, and unforgettable experiences in a destination designed around you.',
    searchAvailability: 'Search Availability',
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    adults: 'Adults',
    children: 'Children',
    rooms: 'Rooms',
    promoCode: 'Promo Code',
    corporateCode: 'Corporate Code',
    viewDetails: 'View Details',
    bookNow: 'Book Now',
  },
  el: {
    navHome: 'Αρχική',
    navRooms: 'Δωμάτια & Σουίτες',
    navDining: 'Γαστρονομία',
    navExperiences: 'Εμπειρίες',
    navContact: 'Επικοινωνία',
    navMenu: 'Μενού',
    bookStay: 'Κράτηση Διαμονής',
    exploreHotel: 'Εξερευνήστε το Ξενοδοχείο',
    heroHeadline: 'Μια Εξαιρετική Διαμονή. Μια Αξέχαστη Εμπειρία.',
    heroSubtitle:
      'Ανακαλύψτε εκλεπτυσμένη φιλοξενία, διαχρονική άνεση και αυθεντικές εμπειρίες σε έναν προορισμό σχεδιασμένο για εσάς.',
    searchAvailability: 'Έλεγχος Διαθεσιμότητας',
    checkIn: 'Άφιξη',
    checkOut: 'Αναχώρηση',
    adults: 'Ενήλικες',
    children: 'Παιδιά',
    rooms: 'Δωμάτια',
    promoCode: 'Κωδικός Προσφοράς',
    corporateCode: 'Εταιρικός Κωδικός',
    viewDetails: 'Λεπτομέρειες',
    bookNow: 'Κράτηση',
  },
  fr: {
    navHome: 'Accueil',
    navRooms: 'Chambres & Suites',
    navDining: 'Gastronomie',
    navExperiences: 'Expériences',
    navContact: 'Contact',
    navMenu: 'Explorer',
    bookStay: 'Réserver Votre Séjour',
    exploreHotel: 'Découvrir l’Hôtel',
    heroHeadline: 'Un Séjour Extraordinaire. Une Expérience Inoubliable.',
    heroSubtitle:
      'Découvrez une hospitalité d’exception, un confort raffiné et des moments mémorables dans un lieu pensé pour vous.',
    searchAvailability: 'Vérifier la Disponibilité',
    checkIn: 'Arrivée',
    checkOut: 'Départ',
    adults: 'Adultes',
    children: 'Enfants',
    rooms: 'Chambres',
    promoCode: 'Code Promo',
    corporateCode: 'Code Entreprise',
    viewDetails: 'Voir les Détails',
    bookNow: 'Réserver',
  },
  es: {
    navHome: 'Inicio',
    navRooms: 'Habitaciones y Suites',
    navDining: 'Gastronomía',
    navExperiences: 'Experiencias',
    navContact: 'Contacto',
    navMenu: 'Explorar Todo',
    bookStay: 'Reservar Estancia',
    exploreHotel: 'Explorar el Hotel',
    heroHeadline: 'Una Estancia Extraordinaria. Una Experiencia Inolvidable.',
    heroSubtitle:
      'Descubra una hospitalidad excepcional, confort refinado y vivencias inolvidables en un destino diseñado para usted.',
    searchAvailability: 'Buscar Disponibilidad',
    checkIn: 'Entrada',
    checkOut: 'Salida',
    adults: 'Adultos',
    children: 'Niños',
    rooms: 'Habitaciones',
    promoCode: 'Código Promocional',
    corporateCode: 'Código Corporativo',
    viewDetails: 'Ver Detalles',
    bookNow: 'Reservar Ahora',
  },
};
