// Data for the staff quote maker (/team/quote). Built 11 Dec 2026 for Gatis, so Mercy can turn a booking request into a
// one-page quote (PDF) and a short message with the same prices and terms as the website pages.
// Prices are NOT typed here: they come from safaris.ts (standard safaris) and luxury-safari.ts (luxury safari), so the
// quote can never disagree with the pages. Only the short quote wording lives here.
import { safaris } from './safaris';
import { S3_GBP } from './safari-landing-en';
import { enLanding } from './luxury-landing-en';
import {
  LX_PRICE, LX_PRICE_EUR, LX_PRICE_GBP, LX_FLIGHT_USD, LX_FLIGHT_EUR, LX_FLIGHT_GBP,
  LX_DEPOSIT_PCT, LX_FREE_CANCEL_DAYS, LX_NAME_EN,
} from './luxury-safari';

/** Deposit for standard safaris (Gatis, 11 Dec 2026: luxury stays 20%, standard is 10%). */
export const STD_DEPOSIT_PCT = 10;
/** Free cancellation for standard safaris. NOT yet confirmed by Gatis (Mercy prefers a non-refundable deposit; Gatis
 *  said on 11 Dec 2026 that this "doesn't sound great"). The quote maker lets Mercy switch the line per quote. */
export const STD_FREE_CANCEL_DAYS = 14;
/** Days a quote stays valid, counted from the day it is made (Claude's default; editable in the tool). */
export const QUOTE_VALID_DAYS = 30;

export type Cur = 'USD' | 'GBP' | 'EUR';
export const CUR_SIGN: Record<Cur, string> = { USD: 'US$', GBP: '£', EUR: '€' };

export type QuoteProduct = {
  key: string;
  kind: 'luxury' | 'standard';
  name: string; // name the team and the guest see
  short: string; // for the file name
  title: [string, string]; // two lines on the photo
  days: number;
  nights: number;
  depositPct: number;
  freeCancelDays: number;
  /** Per-person price by number of guests, per currency. The last entry also covers bigger groups when `openEnded`. */
  prices: Partial<Record<Cur, Record<number, number>>>;
  openEnded: boolean; // true when the biggest tier is "N or more"
  minGuests: number;
  hero: string;
  heroPos: string;
  page: string;
  included: { b: string; t: string }[]; // page 1, short
  daysShort: string[]; // page 1
  notIncluded: string; // page 1, one sentence; "{flight}" is replaced by the flight price in the quote's currency
  flight: Partial<Record<Cur, string>>;
  daysLong: { title: string; text?: string; parts?: { t: string; d: string }[]; meals?: string; stay?: string }[]; // page 2
  includedGroups: { h: string; items: string[] }[]; // page 3
  excludedFull: string[]; // page 3
  photos: string[]; // three photos across the top of the last page
  inclShort: string; // one line for the WhatsApp message
  /** Luxury only: the vehicle, guide and animals from the luxury landing page, for pages 3 and 4 of its quote. */
  lx?: { vehicle: { h: string; p: string[] }; guide: { h: string; p: string[] }; animals: { img: string; label: string }[] };
};

const tiersOf = (s: (typeof safaris)[number]) => {
  const out: Record<number, number> = {};
  let openEnded = false;
  for (const t of s.tiers ?? []) {
    const n = parseInt(t.people, 10);
    out[n] = t.price;
    if (/or more/.test(t.people)) openEnded = true;
  }
  return { usd: out, openEnded };
};

const lx = enLanding({ variant: 'main', path: '/luxury-safari', cur: 'US$', currency: 'USD', price: LX_PRICE, flight: LX_FLIGHT_USD });

const luxury: QuoteProduct = {
  key: 'luxury',
  kind: 'luxury',
  name: LX_NAME_EN,
  short: 'luxury safari',
  title: ['3-Day Private Luxury Safari', 'from Zanzibar or Dar es Salaam'],
  days: 3,
  nights: 2,
  depositPct: LX_DEPOSIT_PCT,
  freeCancelDays: LX_FREE_CANCEL_DAYS,
  // Minimum two guests; the price for one guest is not set yet (Gatis), so the tool refuses a quote for one.
  prices: {
    USD: { 2: LX_PRICE },
    GBP: { 2: LX_PRICE_GBP },
    EUR: { 2: LX_PRICE_EUR },
  },
  openEnded: true,
  minGuests: 2,
  hero: '/images/wild/elephants-plain-1200.webp', // the luxury landing page's own hero
  heroPos: 'center 62%',
  page: 'www.camp-lilac.com/luxury-safari',
  included: [
    { b: 'Getting here and back:', t: 'ferry tickets from Zanzibar, SGR train tickets, and a private car between Morogoro station and the camp.' },
    { b: 'Your own safari vehicle and guide:', t: 'an open-sided Land Rover, private for your group, for two days of game drives in Mikumi National Park.' },
    { b: 'Two nights in a luxury suite:', t: 'the Mountain View Cabin or a Luxury Mountain View Tent, with a king-size bed, private bathroom, air conditioning and a deck facing the Mikumi Mountains.' },
    { b: 'Every meal:', t: 'from lunch on day 1 to breakfast on day 3, with a chef’s lunch at a set table in the park on day 2.' },
    { b: 'Every drink at the camp:', t: 'coffee, soft drinks, beer, wine and the bar. Cold drinks in the vehicle too.' },
    { b: 'Park fees and taxes', t: 'for both safari days.' },
  ],
  daysShort: [
    'The journey to Morogoro, where your driver meets you and brings you to Mikumi. Lunch, then an afternoon game drive. Dinner at the camp.',
    'A full day of game drives, with lunch at a set table in the park. A Maasai village visit if you would like one. Dinner at the camp.',
    'Breakfast, then your transfer and the journey back.',
  ],
  notIncluded: 'flights (flying from Zanzibar is optional, about {flight} per person each way), tips, travel insurance, visas and personal purchases.',
  flight: {
    USD: `US$${LX_FLIGHT_USD.from}–${LX_FLIGHT_USD.to}`,
    GBP: `£${LX_FLIGHT_GBP.from}–£${LX_FLIGHT_GBP.to}`,
    EUR: `${LX_FLIGHT_EUR.from}–${LX_FLIGHT_EUR.to} €`,
  },
  daysLong: lx.days.map((d) => ({ title: d.title, parts: d.moments })),
  includedGroups: lx.inclGroups,
  excludedFull: lx.excl,
  photos: ['/images/wild/lunch-park-800.webp', '/images/rooms/restaurant-dusk-800.webp', '/images/rooms/hero-deck-800.webp'],
  lx: { vehicle: lx.vehicle, guide: lx.guide, animals: lx.animals },
  inclShort: 'the journey to Mikumi (ferry and train tickets), your own safari vehicle and guide, 2 nights in a mountain-view cabin or luxury tent, all meals and drinks at the camp, park fees',
};

const heroPos: Record<string, string> = { '3-day-mikumi-safari': '50% 62%' };

const standard: QuoteProduct[] = safaris.map((s) => {
  const { usd, openEnded } = tiersOf(s);
  const nights = s.days - 1;
  const is3 = s.slug === '3-day-mikumi-safari';
  const stay = nights > 0
    ? [{ b: `${nights === 1 ? 'One night' : nights === 2 ? 'Two nights' : 'Three nights'} at Camp Lilac:`, t: 'a luxury tent or cabin just outside the park, with a private bathroom and air conditioning.' }]
    : [];
  const transfer = nights > 0
    ? [{ b: 'Train and transfers:', t: 'SGR train tickets between Dar es Salaam and Morogoro, and a private car between Morogoro station and the camp, both ways.' }]
    : [{ b: 'Pickup and return:', t: 'from Morogoro or from the camp.' }];
  const extra = s.slug === '4-day-mikumi-udzungwa-safari'
    ? [{ b: 'Udzungwa Mountains:', t: 'park entry and a ranger-guided hike to the waterfall.' }]
    : [];
  return {
    key: s.slug,
    kind: 'standard' as const,
    name: s.name,
    short: `${s.days}-day safari`,
    title: [`${s.days}-Day Private Safari`, s.days === 4 ? 'Mikumi and the Udzungwa waterfalls' : 'in Mikumi National Park'] as [string, string],
    days: s.days,
    nights,
    depositPct: STD_DEPOSIT_PCT,
    freeCancelDays: STD_FREE_CANCEL_DAYS,
    prices: { USD: usd, ...(is3 ? { GBP: Object.fromEntries(Object.entries(usd).map(([n, p]) => [n, S3_GBP[p]])) } : {}) },
    openEnded,
    minGuests: 1,
    hero: s.image.replace(/-1600\.jpg$/, '-1200.webp'),
    heroPos: heroPos[s.slug] ?? 'center',
    page: `www.camp-lilac.com/safaris/${s.slug}`,
    included: [
      { b: 'Your own safari jeep and guide:', t: 'a private open-roof 4×4 for your group only, with an English-speaking driver-guide.' },
      ...stay,
      { b: 'All meals on safari:', t: 'as listed day by day, with water and soft drinks.' },
      { b: 'Park fees and taxes:', t: 'Mikumi National Park entry fees and VAT.' },
      ...extra,
      ...transfer,
    ],
    daysShort: s.itinerary.map((d) => {
      const title = d.title.replace(/^[^—]*—\s*/, '');
      return `${title.charAt(0).toUpperCase()}${title.slice(1)}.${d.meals ? ` ${d.meals.replace(/, water and soft drinks$/, '')}.` : ''}`;
    }),
    notIncluded: `${s.excluded.filter((e) => !/Any government increase|International flights/.test(e)).map((e) => e.replace(/ — .*$/, '').replace(/^Personal items$/, 'personal items')).map((e, i) => (i === 0 || /^[A-Z]{2}/.test(e) ? e : e.charAt(0).toLowerCase() + e.slice(1))).join('; ')}.`,
    flight: {},
    daysLong: s.itinerary,
    includedGroups: [{ h: 'Included in the price', items: s.included }],
    excludedFull: s.excluded,
    photos: [s.image.replace(/-1600\.jpg$/, '-800.webp'), '/images/rooms/hero-deck-800.webp', '/images/rooms/restaurant-dusk-800.webp'],
    inclShort: [
      'your own safari jeep and guide',
      ...(nights > 0 ? [`${nights} ${nights === 1 ? 'night' : 'nights'} in a luxury tent or cabin`] : []),
      'all meals on safari',
      'park fees',
      ...(nights > 0 ? ['train tickets from Dar es Salaam and transfers from Morogoro station'] : []),
    ].join(', '),
  };
});

export const quoteProducts: QuoteProduct[] = [luxury, ...standard];
