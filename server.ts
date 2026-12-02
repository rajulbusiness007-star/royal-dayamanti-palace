import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DEFAULT_HOTEL_DATA } from './src/data/defaultHotelData.ts';
import { isConfiguredCanonicalDomain, normalizeSeoConfig } from './src/utils/seo.ts';
import type {
  CurrencyCode,
  GuestUser,
  HotelDatabaseState,
  InquiryRecord,
  NewsletterRecord,
  ReservationRecord,
} from './src/types/hotel.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'hotel-store.json');

const SESSION_SECRET: Buffer = process.env.SESSION_SECRET
  ? crypto.createHash('sha256').update(process.env.SESSION_SECRET).digest()
  : crypto.randomBytes(32);

interface StoredGuest extends GuestUser {
  passwordHash: string;
}

interface PersistedStore {
  hotelData: HotelDatabaseState;
  adminCredentialHash: string | null;
  reservations: ReservationRecord[];
  inquiries: InquiryRecord[];
  newsletter: NewsletterRecord[];
  guests: StoredGuest[];
}

interface TokenPayload {
  sub: string;
  role: 'admin' | 'guest';
  email?: string;
  exp: number;
}

function ensureStore(): PersistedStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: PersistedStore = {
      hotelData: DEFAULT_HOTEL_DATA,
      adminCredentialHash: null,
      reservations: [],
      inquiries: [],
      newsletter: [],
      guests: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const loadedData = parsed.hotelData ?? DEFAULT_HOTEL_DATA;
    if (loadedData.brand?.brandWordmark === 'AUREA') {
      loadedData.brand = { ...DEFAULT_HOTEL_DATA.brand };
      loadedData.seo = { ...DEFAULT_HOTEL_DATA.seo };
      loadedData.gallery = DEFAULT_HOTEL_DATA.gallery;
      if (loadedData.rooms?.[0]?.photoUrl?.includes('Santorini')) {
        loadedData.rooms[0].photoUrl = DEFAULT_HOTEL_DATA.rooms[0].photoUrl;
        loadedData.rooms[0].photoCaption = DEFAULT_HOTEL_DATA.rooms[0].photoCaption;
      }
    }
    if (
      loadedData.brand?.hotelName === 'Royal Dayamanti Palace' ||
      loadedData.brand?.brandWordmark === 'ROYAL DAYMANTI PALACE'
    ) {
      loadedData.brand.hotelName = DEFAULT_HOTEL_DATA.brand.hotelName;
      loadedData.brand.brandWordmark = DEFAULT_HOTEL_DATA.brand.brandWordmark;
      if (loadedData.seo?.ogSiteName === 'Royal Dayamanti Palace') {
        loadedData.seo.ogSiteName = DEFAULT_HOTEL_DATA.seo.ogSiteName;
      }
      if (loadedData.seo?.defaultTitle?.startsWith('Royal Dayamanti Palace')) {
        loadedData.seo.defaultTitle = DEFAULT_HOTEL_DATA.seo.defaultTitle;
      }
      if (loadedData.seo?.defaultDescription?.includes('Royal Dayamanti Palace')) {
        loadedData.seo.defaultDescription = DEFAULT_HOTEL_DATA.seo.defaultDescription;
      }
      if (loadedData.gallery?.[0]?.title === 'Royal Dayamanti Palace at Dusk') {
        loadedData.gallery[0].title = DEFAULT_HOTEL_DATA.gallery[0].title;
      }
    }
    if (
      loadedData.gallery?.[0]?.photoUrl &&
      (loadedData.gallery[0].photoUrl.includes('Royal_Dayamanti_Palace_at_Dusk_cf37b036') ||
        loadedData.gallery[0].photoUrl.startsWith('/assets/images/'))
    ) {
      loadedData.gallery[0].photoUrl = DEFAULT_HOTEL_DATA.gallery[0].photoUrl;
    }
    loadedData.seo = normalizeSeoConfig(loadedData.seo, DEFAULT_HOTEL_DATA.seo);
    return {
      hotelData: loadedData,
      adminCredentialHash: parsed.adminCredentialHash ?? null,
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : [],
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
      guests: Array.isArray(parsed.guests) ? parsed.guests : [],
    };
  } catch {
    return {
      hotelData: DEFAULT_HOTEL_DATA,
      adminCredentialHash: null,
      reservations: [],
      inquiries: [],
      newsletter: [],
      guests: [],
    };
  }
}

let store: PersistedStore = ensureStore();

function saveStore(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(payload: Omit<TokenPayload, 'exp'>, ttlSeconds = 86400): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): TokenPayload | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return verifyToken(auth.slice(7).trim());
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token || token.role !== 'admin') {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  next();
}

function requireGuest(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token || token.role !== 'guest') {
    res.status(401).json({ error: 'Guest authentication required.' });
    return;
  }
  (req as Request & { guestAuth?: TokenPayload }).guestAuth = token;
  next();
}

function isValidEmail(email: unknown): email is string {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && email.length <= 160;
}

function cleanText(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00Z`);
  const end = new Date(`${checkOut}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

function createApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'aurea-hotel-platform' });
  });

  // Public hotel content
  app.get('/api/hotel-data', (_req, res) => {
    res.json({
      ...store.hotelData,
      integrations: {
        pmsConfigured: Boolean(process.env.PMS_WEBHOOK_URL && process.env.PMS_API_KEY),
        stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
      },
    });
  });

  const resolvePublicBaseUrl = (req: Request): string => {
    const canonicalDomain = store.hotelData.seo?.canonicalDomain;
    if (isConfiguredCanonicalDomain(canonicalDomain)) {
      return canonicalDomain.trim().replace(/\/$/, '');
    }
    const envUrl = process.env.APP_URL?.trim();
    if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
      return envUrl.replace(/\/$/, '');
    }
    return `${req.protocol}://${req.get('host')}`.replace(/\/$/, '');
  };

  // SEO: robots.txt & sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolvePublicBaseUrl(req);
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolvePublicBaseUrl(req);
    const staticPaths = [
      '/',
      '/about',
      '/rooms',
      '/offers',
      '/dining',
      '/spa-wellness',
      '/pool-fitness',
      '/experiences',
      '/local-attractions',
      '/meetings-events',
      '/weddings-celebrations',
      '/gallery',
      '/journal',
      '/contact',
      '/faqs',
      '/book',
      '/manage-reservation',
      '/guest-portal',
      '/privacy-policy',
      '/terms-conditions',
      '/cancellation-policy',
      '/cookie-policy',
      '/accessibility',
    ].filter((p) => !store.hotelData.seo?.pages?.[p]?.noIndex);
    const roomPaths = store.hotelData.rooms.map((r) => `/rooms/${r.slug}`);
    const diningPaths = store.hotelData.dining.map((d) => `/dining/${d.slug}`);
    const allPaths = [...staticPaths, ...roomPaths, ...diningPaths];
    const urls = allPaths
      .map((p) => `  <url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`)
      .join('\n');
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
    );
  });

  // Booking Search (Honest Demo / PMS Integration Layer)
  app.post('/api/booking/search', (req, res) => {
    const checkIn = cleanText(req.body?.checkIn, 20);
    const checkOut = cleanText(req.body?.checkOut, 20);
    const adults = Math.max(1, Math.min(12, Number(req.body?.adults) || 2));
    const children = Math.max(0, Math.min(10, Number(req.body?.children) || 0));
    const roomsCount = Math.max(1, Math.min(6, Number(req.body?.roomsCount) || 1));
    const promoCode = cleanText(req.body?.promoCode, 40).toUpperCase();
    const corporateCode = cleanText(req.body?.corporateCode, 40).toUpperCase();

    const nights = calculateNights(checkIn, checkOut);
    if (!checkIn || !checkOut || nights <= 0 || nights > 60) {
      res.status(400).json({ error: 'Please select a valid check-in and check-out date range (1 to 60 nights).' });
      return;
    }

    const totalGuestsPerRoom = Math.ceil((adults + children) / roomsCount);
    const matchingRooms = store.hotelData.rooms.filter((room) => room.maxOccupancy >= totalGuestsPerRoom);
    const matchedOffer = promoCode
      ? store.hotelData.offers.find((o) => o.promoCode.toUpperCase() === promoCode) || null
      : null;

    const pmsConnected = Boolean(process.env.PMS_WEBHOOK_URL && process.env.PMS_API_KEY) || store.hotelData.brand.pmsConnected;

    res.json({
      mode: pmsConnected ? 'PMS_CONNECTED' : 'DEMO_PMS_DISCONNECTED',
      notice: pmsConnected
        ? 'Live PMS synchronization enabled.'
        : 'Demo Booking Mode: Connect your Hotel PMS / Channel Manager in .env or Admin to display live inventory and binding nightly tariffs.',
      search: { checkIn, checkOut, nights, adults, children, roomsCount, promoCode, corporateCode },
      matchedOffer,
      rooms: matchingRooms,
    });
  });

  // Submit Booking Request (Never accepts raw card numbers or CVV)
  app.post('/api/bookings', (req, res) => {
    const body = req.body ?? {};
    if (body.cardNumber || body.cvv || body.cardCvc) {
      res.status(400).json({
        error: 'Raw payment card data must never be transmitted directly. Use tokenized hosted checkout when configured.',
      });
      return;
    }

    const checkIn = cleanText(body.checkIn, 20);
    const checkOut = cleanText(body.checkOut, 20);
    const nights = calculateNights(checkIn, checkOut);
    const roomId = cleanText(body.roomId, 60);
    const guestName = cleanText(body.guestName, 120);
    const guestEmail = cleanText(body.guestEmail, 160).toLowerCase();
    const guestPhone = cleanText(body.guestPhone, 40);
    const guestCountry = cleanText(body.guestCountry, 80);
    const mealPlan = cleanText(body.mealPlan, 80) || 'Room Only';
    const arrivalTime = cleanText(body.arrivalTime, 40) || '15:00';
    const specialRequests = cleanText(body.specialRequests, 1000);
    const offerCode = cleanText(body.offerCode, 40).toUpperCase();
    const corporateCode = cleanText(body.corporateCode, 40).toUpperCase();
    const currency = (cleanText(body.currency, 5) || 'EUR') as CurrencyCode;
    const paymentProvider = cleanText(body.paymentProvider, 60) || 'Pay on Confirmation / Gateway Pending';
    const adults = Math.max(1, Math.min(12, Number(body.adults) || 2));
    const children = Math.max(0, Math.min(10, Number(body.children) || 0));
    const roomsCount = Math.max(1, Math.min(6, Number(body.roomsCount) || 1));

    if (!checkIn || !checkOut || nights <= 0) {
      res.status(400).json({ error: 'Valid check-in and check-out dates are required.' });
      return;
    }
    if (!guestName || !isValidEmail(guestEmail) || !guestPhone || !guestCountry) {
      res.status(400).json({ error: 'Full name, valid email address, mobile number, and country are required.' });
      return;
    }

    const room = store.hotelData.rooms.find((r) => r.id === roomId);
    if (!room) {
      res.status(404).json({ error: 'Selected room category was not found.' });
      return;
    }

    const guestAuth = extractBearer(req);
    const randomCode = crypto.randomBytes(2).toString('hex').toUpperCase();
    const year = new Date().getFullYear();
    const reference = `AUR-${year}-${randomCode}`;

    const estimatedTotalLabel =
      room.baseRateNumeric !== null
        ? `${currency} ${(room.baseRateNumeric * nights * roomsCount).toFixed(2)} (Excl. local taxes if applicable)`
        : 'Upon Live PMS Confirmation (Demo Request — Not Charged)';

    const record: ReservationRecord = {
      reference,
      createdAt: new Date().toISOString(),
      status: store.hotelData.brand.pmsConnected ? 'PENDING_PMS_CONFIRMATION' : 'DEMO_BOOKING_REQUEST',
      paymentStatus: 'NOT_CHARGED_DEMO',
      paymentProvider,
      checkIn,
      checkOut,
      nights,
      adults,
      children,
      roomsCount,
      roomId: room.id,
      roomName: room.name,
      mealPlan,
      offerCode,
      corporateCode,
      estimatedTotalLabel,
      currency,
      guestName,
      guestEmail,
      guestPhone,
      guestCountry,
      arrivalTime,
      specialRequests,
      guestUserId: guestAuth?.role === 'guest' ? guestAuth.sub : null,
    };

    store.reservations.unshift(record);
    saveStore();

    res.status(201).json({
      reservation: record,
      disclaimer:
        'Reservation request recorded. Payment has NOT been charged; binding confirmation requires live PMS & payment gateway authorization.',
    });
  });

  // Lookup reservation by reference + email
  app.get('/api/bookings/lookup', (req, res) => {
    const reference = cleanText(req.query.reference, 40).toUpperCase();
    const email = cleanText(req.query.email, 160).toLowerCase();
    if (!reference || !isValidEmail(email)) {
      res.status(400).json({ error: 'Reservation reference and matching guest email are required.' });
      return;
    }
    const found = store.reservations.find(
      (r) => r.reference.toUpperCase() === reference && r.guestEmail.toLowerCase() === email
    );
    if (!found) {
      res.status(404).json({ error: 'No reservation request matched that reference and email address.' });
      return;
    }
    res.json({ reservation: found });
  });

  app.post('/api/bookings/:reference/request-change', (req, res) => {
    const reference = cleanText(req.params.reference, 40).toUpperCase();
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const note = cleanText(req.body?.note, 500);
    const found = store.reservations.find(
      (r) => r.reference.toUpperCase() === reference && r.guestEmail.toLowerCase() === email
    );
    if (!found) {
      res.status(404).json({ error: 'Reservation not found for this email.' });
      return;
    }
    found.status = 'MODIFICATION_REQUESTED';
    found.modificationNote = note || 'Guest requested date or room modification.';
    saveStore();
    res.json({ reservation: found });
  });

  app.post('/api/bookings/:reference/cancel', (req, res) => {
    const reference = cleanText(req.params.reference, 40).toUpperCase();
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const found = store.reservations.find(
      (r) => r.reference.toUpperCase() === reference && r.guestEmail.toLowerCase() === email
    );
    if (!found) {
      res.status(404).json({ error: 'Reservation not found for this email.' });
      return;
    }
    found.status = 'CANCELLATION_REQUESTED';
    found.modificationNote = cleanText(req.body?.reason, 400) || 'Guest requested cancellation.';
    saveStore();
    res.json({ reservation: found });
  });

  // Inquiries (Contact, Dining Table, Spa, Events, Weddings, Transfers, Concierge, Feedback)
  app.post('/api/inquiries', (req, res) => {
    const body = req.body ?? {};
    // Honeypot anti-spam field
    if (body.websiteUrl && String(body.websiteUrl).trim().length > 0) {
      res.status(200).json({ ok: true, id: 'filtered' });
      return;
    }

    const allowedTypes = ['general', 'dining', 'spa', 'event', 'wedding', 'transfer', 'concierge', 'feedback'];
    const type = allowedTypes.includes(body.type) ? body.type : 'general';
    const name = cleanText(body.name, 120);
    const email = cleanText(body.email, 160).toLowerCase();
    const phone = cleanText(body.phone, 40);
    const subject = cleanText(body.subject, 160) || `${type.toUpperCase()} Request`;
    const message = cleanText(body.message, 2000);

    if (!name || !isValidEmail(email) || !message) {
      res.status(400).json({ error: 'Name, valid email address, and message details are required.' });
      return;
    }

    const record: InquiryRecord = {
      id: `INQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      createdAt: new Date().toISOString(),
      type,
      name,
      email,
      phone,
      subject,
      preferredDate: cleanText(body.preferredDate, 40),
      guestCount: cleanText(body.guestCount, 20),
      department: cleanText(body.department, 80),
      message,
      status: 'NEW',
    };
    store.inquiries.unshift(record);
    saveStore();
    res.status(201).json({ inquiry: record });
  });

  // Newsletter with explicit consent
  app.post('/api/newsletter', (req, res) => {
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const consentGiven = Boolean(req.body?.consentGiven);
    const language = cleanText(req.body?.language, 10) || 'en';
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!consentGiven) {
      res.status(400).json({ error: 'Marketing consent checkbox is required to subscribe.' });
      return;
    }
    const exists = store.newsletter.find((n) => n.email === email);
    if (!exists) {
      store.newsletter.unshift({
        id: `SUB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        email,
        consentGiven: true,
        subscribedAt: new Date().toISOString(),
        language,
      });
      saveStore();
    }
    res.status(201).json({
      ok: true,
      message: `Thank you for subscribing to ${store.hotelData.brand.hotelName} dispatches.`,
    });
  });

  // Guest Account Authentication
  app.post('/api/guest/register', (req, res) => {
    const fullName = cleanText(req.body?.fullName, 120);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const phone = cleanText(req.body?.phone, 40);
    const country = cleanText(req.body?.country, 80);
    const marketingConsent = Boolean(req.body?.marketingConsent);

    if (!fullName || !isValidEmail(email) || password.length < 8) {
      res.status(400).json({ error: 'Full name, valid email, and a password of at least 8 characters are required.' });
      return;
    }
    if (store.guests.some((g) => g.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newGuest: StoredGuest = {
      id: `GST-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      fullName,
      email,
      phone,
      country,
      preferences: '',
      marketingConsent,
      loyaltyTierLabel: 'Member [Loyalty Integration Placeholder]',
      passwordHash: hashPassword(password),
    };
    store.guests.push(newGuest);
    saveStore();

    const token = signToken({ sub: newGuest.id, role: 'guest', email: newGuest.email });
    const { passwordHash: _ignored, ...safeGuest } = newGuest;
    res.status(201).json({ token, guest: safeGuest });
  });

  app.post('/api/guest/login', (req, res) => {
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const guest = store.guests.find((g) => g.email === email);
    if (!guest || !verifyPassword(password, guest.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signToken({ sub: guest.id, role: 'guest', email: guest.email });
    const { passwordHash: _ignored, ...safeGuest } = guest;
    res.json({ token, guest: safeGuest });
  });

  app.post('/api/guest/reset-request', (req, res) => {
    const email = cleanText(req.body?.email, 160).toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    res.json({
      ok: true,
      message:
        'If an account exists for that email, password recovery instructions are dispatched once transactional email (SMTP/SendGrid) is configured.',
    });
  });

  app.get('/api/guest/me', requireGuest, (req, res) => {
    const auth = (req as Request & { guestAuth?: TokenPayload }).guestAuth!;
    const guest = store.guests.find((g) => g.id === auth.sub);
    if (!guest) {
      res.status(404).json({ error: 'Guest profile not found.' });
      return;
    }
    const { passwordHash: _ignored, ...safeGuest } = guest;
    const reservations = store.reservations.filter(
      (r) => r.guestUserId === guest.id || r.guestEmail.toLowerCase() === guest.email.toLowerCase()
    );
    res.json({ guest: safeGuest, reservations });
  });

  app.put('/api/guest/me', requireGuest, (req, res) => {
    const auth = (req as Request & { guestAuth?: TokenPayload }).guestAuth!;
    const guest = store.guests.find((g) => g.id === auth.sub);
    if (!guest) {
      res.status(404).json({ error: 'Guest profile not found.' });
      return;
    }
    if (typeof req.body?.fullName === 'string' && req.body.fullName.trim()) {
      guest.fullName = cleanText(req.body.fullName, 120);
    }
    if (typeof req.body?.phone === 'string') guest.phone = cleanText(req.body.phone, 40);
    if (typeof req.body?.country === 'string') guest.country = cleanText(req.body.country, 80);
    if (typeof req.body?.preferences === 'string') guest.preferences = cleanText(req.body.preferences, 800);
    if (typeof req.body?.marketingConsent === 'boolean') guest.marketingConsent = req.body.marketingConsent;
    saveStore();
    const { passwordHash: _ignored, ...safeGuest } = guest;
    res.json({ guest: safeGuest });
  });

  // Admin Authentication (First-run claim or env ADMIN_PASSCODE)
  app.get('/api/admin/status', (_req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    res.json({
      envConfigured,
      claimed: Boolean(store.adminCredentialHash),
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode || store.adminCredentialHash) {
      res.status(409).json({ error: 'Administrator credentials are already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Choose an administrator password of at least 8 characters.' });
      return;
    }
    store.adminCredentialHash = hashPassword(password);
    saveStore();
    const token = signToken({ sub: 'hotel-admin', role: 'admin' });
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    let authorized = false;
    if (envPasscode) {
      const providedDigest = crypto.createHash('sha256').update(password).digest();
      const expectedDigest = crypto.createHash('sha256').update(envPasscode).digest();
      authorized = crypto.timingSafeEqual(providedDigest, expectedDigest);
    } else if (store.adminCredentialHash) {
      authorized = verifyPassword(password, store.adminCredentialHash);
    }

    if (!authorized) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }
    const token = signToken({ sub: 'hotel-admin', role: 'admin' });
    res.json({ token });
  });

  // Protected Admin CMS routes
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      reservations: store.reservations,
      inquiries: store.inquiries,
      newsletter: store.newsletter,
      guestsCount: store.guests.length,
    });
  });

  app.put('/api/admin/hotel-data', requireAdmin, (req, res) => {
    const incoming = req.body as Partial<HotelDatabaseState>;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ error: 'Invalid hotel content payload.' });
      return;
    }
    store.hotelData = {
      ...store.hotelData,
      ...(incoming.brand ? { brand: incoming.brand } : {}),
      ...(incoming.seo ? { seo: normalizeSeoConfig(incoming.seo, store.hotelData.seo) } : {}),
      ...(Array.isArray(incoming.rooms) ? { rooms: incoming.rooms } : {}),
      ...(Array.isArray(incoming.dining) ? { dining: incoming.dining } : {}),
      ...(Array.isArray(incoming.offers) ? { offers: incoming.offers } : {}),
      ...(Array.isArray(incoming.spaTreatments) ? { spaTreatments: incoming.spaTreatments } : {}),
      ...(Array.isArray(incoming.experiences) ? { experiences: incoming.experiences } : {}),
      ...(Array.isArray(incoming.events) ? { events: incoming.events } : {}),
      ...(Array.isArray(incoming.gallery) ? { gallery: incoming.gallery } : {}),
      ...(Array.isArray(incoming.journal) ? { journal: incoming.journal } : {}),
      ...(Array.isArray(incoming.testimonials) ? { testimonials: incoming.testimonials } : {}),
      ...(Array.isArray(incoming.faqs) ? { faqs: incoming.faqs } : {}),
    };
    saveStore();
    res.json({ hotelData: store.hotelData });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const item = store.inquiries.find((i) => i.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    item.status = req.body?.status === 'REVIEWED' ? 'REVIEWED' : 'NEW';
    saveStore();
    res.json({ inquiry: item });
  });

  app.patch('/api/admin/reservations/:reference', requireAdmin, (req, res) => {
    const item = store.reservations.find((r) => r.reference === req.params.reference);
    if (!item) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }
    const allowed = [
      'PENDING_PMS_CONFIRMATION',
      'MODIFICATION_REQUESTED',
      'CANCELLATION_REQUESTED',
      'DEMO_BOOKING_REQUEST',
    ];
    if (allowed.includes(req.body?.status)) {
      item.status = req.body.status;
    }
    saveStore();
    res.json({ reservation: item });
  });

  // Server-side Gemini Multi-Turn Concierge & Search Grounding
  function getGeminiClient(): GoogleGenAI {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('MISSING_GEMINI_API_KEY');
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  function buildHotelSystemInstruction(): string {
    const { brand, rooms, dining, offers, spaTreatments, experiences } = store.hotelData;
    const roomSummary = rooms
      .map((r) => `- ${r.name} (${r.category}, ${r.sizeSqm}, max ${r.maxOccupancy} guests, rate: ${r.startingRateLabel})`)
      .join('\n');
    const diningSummary = dining
      .map((d) => `- ${d.name} (${d.cuisine}; Dinner: ${d.dinnerHours})`)
      .join('\n');
    const offerSummary = offers
      .map((o) => `- ${o.title} [Code: ${o.promoCode}] (${o.validityLabel})`)
      .join('\n');

    return [
      `You are the luxury hospitality concierge for ${brand.hotelName} (${brand.brandWordmark}), located in ${brand.location}.`,
      `Style: Refined, warm, concise, trustworthy, and practical. Respond in plain prose or crisp bullet lists.`,
      `Strict Accuracy Rule: Never invent unverified nightly rates, star ratings, awards, or confirmed room availability. If details show [Editable] placeholders or PMS is not connected, state clearly that guests can submit a reservation request on the Book Your Stay page or verify with the reservations desk (${brand.reservationEmail}, ${brand.phone}).`,
      `Check-in: ${brand.checkInTime} | Check-out: ${brand.checkOutTime} | Airport Distance: ${brand.airportDistance}`,
      `Rooms & Suites:\n${roomSummary}`,
      `Dining Venues:\n${diningSummary}`,
      `Current Offers:\n${offerSummary}`,
      `Spa Treatments: ${spaTreatments.map((s) => `${s.name} (${s.duration})`).join(', ')}`,
      `Curated Experiences: ${experiences.map((e) => e.title).join(', ')}`,
    ].join('\n\n');
  }

  app.post('/api/ai/concierge', async (req, res) => {
    try {
      const ai = getGeminiClient();
      const rawMessages: unknown[] = Array.isArray(req.body?.messages) ? req.body.messages : [];
      const mode = req.body?.mode === 'fast' || req.body?.mode === 'search' ? req.body.mode : 'standard';

      const sanitized: Array<{ role: 'user' | 'model'; text: string }> = rawMessages
        .filter(
          (m: unknown): m is { role: string; text: string } =>
            Boolean(m && typeof m === 'object' && 'role' in m && 'text' in m)
        )
        .slice(-16)
        .map((m) => ({
          role: m.role === 'model' ? ('model' as const) : ('user' as const),
          text: cleanText(m.text, 2000),
        }))
        .filter((m) => m.text.length > 0);

      if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
        res.status(400).json({ error: 'Please enter a message for the concierge.' });
        return;
      }

      const history = sanitized.slice(0, -1).map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));
      const latestUserMessage = sanitized[sanitized.length - 1].text;

      const model = mode === 'fast' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';
      const systemInstruction = buildHotelSystemInstruction();

      const config: Record<string, unknown> = {
        systemInstruction,
      };
      if (mode === 'standard') {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.MEDIUM };
      }
      if (mode === 'search') {
        config.tools = [{ googleSearch: {} }];
      }

      const chat = ai.chats.create({
        model,
        history,
        config,
      });

      const response = await chat.sendMessage({ message: latestUserMessage });
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources = chunks
        .map((c: { web?: { uri?: string; title?: string } }) => c.web)
        .filter((w): w is { uri: string; title?: string } => Boolean(w && w.uri))
        .slice(0, 6)
        .map((w) => ({ uri: w.uri, title: w.title || w.uri }));

      res.json({
        reply: response.text || 'I could not generate a response for that request.',
        modelUsed: model,
        sources,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'MISSING_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'Gemini API key is not configured. Please check your key in the Settings > Secrets panel.',
        });
        return;
      }
      if (/403|PERMISSION_DENIED|API_KEY_INVALID/i.test(msg)) {
        res.status(403).json({
          error: 'Gemini API authentication failed. Please verify your API key in Settings > Secrets.',
        });
        return;
      }
      if (/429|RESOURCE_EXHAUSTED/i.test(msg)) {
        res.status(429).json({
          error: 'Gemini API quota reached. Please wait a moment or check your plan in Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({ error: `Concierge service error: ${msg}` });
    }
  });

  app.post('/api/ai/destination-search', async (req, res) => {
    try {
      const ai = getGeminiClient();
      const query = cleanText(req.body?.query, 400);
      if (!query) {
        res.status(400).json({ error: 'Please enter a travel or destination question.' });
        return;
      }
      const locationContext =
        store.hotelData.brand.location && !store.hotelData.brand.location.includes('[')
          ? store.hotelData.brand.location
          : 'Damoh, Madhya Pradesh, India';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Destination context: ${locationContext}. Guest travel query: ${query}`,
        config: {
          systemInstruction:
            'You are a knowledgeable luxury destination researcher. Use Google Search grounding to deliver concise, accurate, up-to-date travel intelligence (weather, cultural highlights, ferries/flights, seasonal events). Keep answers well-structured and under 220 words.',
          tools: [{ googleSearch: {} }],
        },
      });

      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources = chunks
        .map((c: { web?: { uri?: string; title?: string } }) => c.web)
        .filter((w): w is { uri: string; title?: string } => Boolean(w && w.uri))
        .slice(0, 6)
        .map((w) => ({ uri: w.uri, title: w.title || w.uri }));

      res.json({
        summary: response.text || 'No search summary returned.',
        modelUsed: 'gemini-4-hydrogen',
        sources,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'MISSING_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'Gemini API key is not configured. Please check Settings > Secrets.',
        });
        return;
      }
      res.status(500).json({ error: `Destination search error: ${msg}` });
    }
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Royal Daymanti Palace Hotel server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
