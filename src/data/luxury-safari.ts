// Facts shared by every language version of the 3-Day Mikumi Luxury Safari page.
// The layout and styling live in src/components/LuxurySafari.astro; the words of each language live in the page files:
// src/pages/luxury-safari.astro (English) and src/pages/{it,fr,de,es,ru}/… (see the luxury row in src/data/i18n.ts).
// Package facts come from Gatis (3–4 Dec 2026). Price lowered from US$890 to US$790 on 4 Dec 2026.
import type { Lang } from './i18n';

/** Gatis, 2 Jan 2027: hide the luxury safari for now and sell only the standard safaris. While true, nothing on the
 *  website links to or mentions the luxury safari (safaris pages, home pages, booking forms, standard safari pages) and its
 *  own pages are hidden from Google. The pages themselves still open by direct link, because running ads point at them.
 *  The team's quote tool keeps the package. Set to false to bring everything back. */
export const LX_HIDDEN = true;
/** Dollar price (English and Russian pages). Gatis, 9 Dec 2026: US$776, to match £595. Was US$790. */
export const LX_PRICE = 776;
/** Euro price (Italian, French, German and Spanish pages). Gatis, 9 Dec 2026. */
export const LX_PRICE_EUR = 695;
/** Optional flight from Zanzibar, per person each way (Gatis: US$150–270). */
export const LX_FLIGHT_USD = { from: 150, to: 270 };
export const LX_FLIGHT_EUR = { from: 135, to: 240 };
/** Price in pounds for the UK ad page (Gatis, 8 Dec 2026). */
export const LX_PRICE_GBP = 595;
/** Optional flight from Zanzibar, per person each way: US$150–270 (Gatis), shown to UK visitors as about £115–£205. */
export const LX_FLIGHT_GBP = { from: 115, to: 205 };
/** Booking terms for the ad pages (Gatis, 8 Dec 2026; deposit changed to 15% on 11 Dec 2026): deposit by card; free cancellation up to this many days before arrival
 *  (14 confirmed); the rest is paid on arrival, by payment link or by card on the spot. */
export const LX_DEPOSIT_PCT = 15; // Gatis, 11 Dec 2026: 15% for the luxury safari (was 20%); standard safaris 10%
export const LX_FREE_CANCEL_DAYS = 14;
/** Value the booking forms send for this package. */
export const LX_SLUG = '3-day-luxury-safari';
/** English name the team sees in booking requests from every language. */
export const LX_NAME_EN = '3-Day Mikumi Luxury Safari';
/** Guest reviews quoted on the page (shown in their original English). */
export const LX_REVIEW_PICKS = ['Nassima & Karim', 'Famille C.', 'Ursina'];

/** Photos, in page order. Every photo exists as -800 / -1200 / -1600 (some -2000) .webp */
export const lxPhotos = {
  days: [
    { img: '/images/wild/safari-hero', w: 1536, h: 1024 },
    { img: '/images/wild/lions-tree', w: 1300, h: 866 },
    { img: '/images/rooms/hero-deck', w: 1600, h: 900 },
  ],
  stay: ['/images/rooms/mv-cabin-1', '/images/rooms/mv-tent-1', '/images/rooms/mv-cabin-2', '/images/rooms/mv-tent-2', '/images/rooms/mv-cabin-5', '/images/rooms/mv-tent-8'],
};

/** Every word on the page, for one language. Strings marked (HTML) may contain <em>. */
export interface LxText {
  lang: Lang;
  /** URL path of this language version, e.g. /it/safari-di-lusso */
  path: string;
  title: string;
  description: string;
  /** Package name in this language. */
  name: string;
  crumbs: { name: string; href: string }[];
  /** Booking page of this language with ?safari=3-day-luxury-safari&adults=2 */
  bookHref: string;
  /** Text that opens in WhatsApp. */
  waText: string;
  heroAlt: string;
  kicker: string;
  /** Two lines of the main heading; the second is set in italics. */
  h1: [string, string];
  heroSub: string;
  requestDates: string;
  /** After "US$790" in the hero, e.g. "per person · everything included". */
  heroPrice: string;
  minTwo: string;
  openKicker: string;
  statement: string; // (HTML)
  glance: { k: string; v: string }[];
  daysKicker: string;
  daysH2: string; // (HTML)
  daysLede: string;
  /** "Day", for screen readers and the itinerary data. */
  dayWord: string;
  days: { title: string; alt: string; moments: { t: string; d: string }[] }[];
  driveKicker: string;
  driveH2: string; // (HTML)
  driveLede: string;
  vehicle: { k: string; h: string; p: string[] };
  guide: { k: string; h: string; p: string[] };
  careKicker: string;
  careH2: string; // (HTML)
  careAria: string;
  care: { t: string; d: string }[];
  people: string;
  bandAlt: string;
  band: string; // (HTML)
  bandCap: string;
  stayKicker: string;
  stayH2: string; // (HTML)
  stayLede: string;
  galleryAria: string;
  stay: { alt: string; cap: string }[];
  inclKicker: string;
  priceSub: string;
  priceMin: string;
  promise: string;
  included: { h: string; items: string[] }[];
  exclH: string;
  excluded: string[];
  note: string;
  wayKicker: string;
  wayH2: string; // (HTML)
  wayLede: string;
  steps: { t: string; d: string }[];
  zanKicker: string;
  zanH3: string; // (HTML)
  routes: { k: string; t: string; d: string; p: string }[];
  wayNote: string;
  guestsKicker: string;
  guestsH2: (score: number, count: number) => string;
  /** Shown before the review links when the quotes are not in the page language. */
  reviewsNote?: string;
  readAll: string;
  and: string;
  faqKicker: string;
  faqH2: string; // (HTML)
  faqs: { q: string; a: string }[];
  closeAlt: string;
  closeKicker: string;
  closeH2: string; // (HTML)
  closeText: string;
  askWa: string;
  barPer: string;
  barName: string;
  barRest: string;
  barCta: string;
  touristType: string[];
  unitText: string;
}
