// Every word on the luxury safari ad landing page (src/components/LuxuryLanding.astro), for one language and currency.
// English (UK and main page): src/data/luxury-landing-en.ts; other languages: src/data/luxury-landing-<lang>.ts. Strings marked (HTML) may contain <em> or <b>.
export interface LpText {
  lang: string;
  path: string;
  title: string;
  description: string;
  cur: string; // currency sign, e.g. '£', 'US$', '€'
  /** true = the sign goes after the number with a space (695 €), as French, German, Spanish and Italian write it. */
  curAfter?: boolean;
  price: number;
  /** ISO code for the price in structured data: GBP, USD, EUR. */
  currency: string;
  /** Thank-you page of this language (where the form sends the guest). */
  thanks: string;
  /** true = a main page: shown to Google, with structured data, breadcrumbs and the full footer. false = an ad page (noindex). */
  index: boolean;
  name: string;
  crumbs: { name: string; href: string }[];
  unitText: string;
  touristType: string;
  /** Text that opens in WhatsApp; {ad} becomes e.g. "UK-A" (prefix + the ad letter from utm_content). */
  waText: string;
  adPrefix: string;
  /** Small line above the heading, one per ad (utm_content a/b/c/d); 'a' is the default. */
  hooks: { a: string; b: string; c: string; d: string };
  heroAlt: { a: string; c: string; d: string };
  h1: [string, string];
  pills: string[];
  priceLabel: string;
  per: string;
  heroFine: string;
  ctaDates: string;
  ctaWa: string;
  trust: (score: number, count: number) => string;
  promises: string[];
  inclKicker: string;
  inclH2: string; // (HTML)
  incl: { t: string; d: string }[];
  photos: { img: string; w: number; h: number; alt: string; cap: string }[];
  inclAll: (n: number) => string;
  inclGroups: { h: string; items: string[] }[];
  exclH: string;
  excl: string[];
  cmpKicker: string;
  cmpH2: string; // (HTML)
  cmpLede: string;
  cmpThem: string;
  cmpUs: string;
  cmpRows: { k: string; them: string; us: string }[];
  cmpDay: string; // (HTML)
  cmpSource: string;
  vgKicker: string;
  vgH2: string; // (HTML)
  vehicle: { k: string; h: string; p: string[] };
  guide: { k: string; h: string; p: string[] };
  /** main = the AI picture made from the real photos (its caption must say so); side and front = the real photos. */
  vehAlt: string;
  vehCap: string;
  daysKicker: string;
  daysH2: string; // (HTML)
  daysLede: string;
  dayWord: string;
  /** Day photos come from lxPhotos.days (same as the main luxury page). */
  days: { title: string; alt: string; moments: { t: string; d: string }[] }[];
  /** Four animal photos from the website, one each: elephants, lions, giraffes, zebras. img = file stem in /images/wild (square tile `<img>-sq-480.webp`). */
  animalsH: string;
  animals: { img: string; label: string; alt: string }[];
  /** Text tile after the photos: animals we have no photo of. */
  animalsMore: string;
  /** AI picture of the day-2 lunch table in the park; the caption must say it was made with AI. */
  lunchAlt: string;
  /** Big line over the lunch picture (HTML) and its small caption (must say the picture was made with AI). */
  lunchLine: string;
  lunchCap: string;
  zanKicker: string;
  zanH2: string; // (HTML)
  routes: { k: string; t: string; d: string; p?: string }[];
  zanNote: string;
  revKicker: string;
  revH2: (score: number, count: number) => string;
  reviewPicks: string[];
  readAll: string;
  and: string;
  bookKicker: string;
  bookH2: string; // (HTML)
  steps: { t: string; d: string }[];
  company: string;
  formKicker: string;
  formH2: string; // (HTML)
  formSteps: [string, string];
  fDate: string;
  fFlex: string;
  fGuests: string; // adults only: children have their own row
  fKids: string;
  fAges: string;
  fAgesPh: string;
  fAgesNote: string;
  fRoute: string;
  routeOpts: { v: string; l: string }[];
  /** Said wherever flying is offered: the flight tickets are NOT in the package price (Gatis, 22 Dec 2026). */
  flyNote: string;
  fNotes: string;
  fNotesPh: string;
  fCountry: string;
  fCountryPh: string;
  fNext: string;
  fBack: string;
  fName: string;
  fPhone: string;
  fPhonePh: string;
  fPhoneHint: string;
  fEmail: string;
  fSend: string;
  fSending: string;
  fNote: string;
  fWaAlt: [string, string]; // text before the link, link text
  fErr: [string, string]; // text before the link, link text
  fDateMsg: string;
  team: {
    safari: string; // what the team sees in the "Safari" column
    room: string;
    routes: Record<string, string>;
    flexible: string;
    five: string;
    from: string;
    /** Country sent to the sheet when the phone number has no country code. */
    noCountry: string;
    /** Put in front of the message, e.g. '[Italian website] ' ('' for English). */
    prefix: string;
    waIntro: string; // first line of the WhatsApp copy of the request
    labels: { name: string; email: string; wa: string; arrive: string; guests: string; safari: string; route: string; flex: string; ad: string; yes: string; no: string };
  };
  phonePrefill: string;
  faqKicker: string;
  faqH2: string; // (HTML)
  faqs: { q: string; a: string }[];
  endH2: string; // (HTML)
  endKicker: string;
  endText: string;
  endAlt: string;
  inclPromise: string;
  inclAllHint: string;
  barPer: string;
  barRest: string;
  /** Shown after barRest on wide screens, on its own line on phones. */
  barMin: string;
  barCta: string;
  // ---- optional: used by the standard safari pages (src/data/safari-landing-en.ts), which share this layout ----
  /** Own first-screen photo: tall = phones (9:16 crop), wide = laptops, wide2x = sharp screens. Without it: the luxury photos. */
  hero?: { tall: string; wide: string; wide2x?: string; pos?: string; posTall?: string };
  /** Photos of the day-by-day plan (file stem with -800/-1200/-1600.webp). Without it: the luxury page's photos. */
  dayPhotos?: { img: string; w: number; h: number }[];
  /** Picture shown when the page is shared, and in structured data. */
  ogImage?: string;
  /** Guest-number buttons in the form. Default 2, 3, 4, 5+. */
  guestOpts?: string[];
  /** Nights at the camp (sets the check-out date sent with the request). Default 2. */
  nights?: number;
  /** Price per person by group size, shown under the big price (standard safaris with group prices). */
  tiers?: { h: string; rows: { people: string; price: string }[]; note?: string };
  /** Price by where the guests start (standard safaris, Gatis 16 Dec 2026): one row per way of getting here. */
  starts?: { h: string; cols: [string, string, string]; rows: { from: string; add: string; total: string }[]; note: string; mix?: { h: string; p: string }; flight?: { h: string; p: string } };
  /** Links under the questions (other safaris, travel pages). */
  links?: { h: string; items: { href: string; label: string }[] };
}

/** Text of one translation: every visible string; photos, animal files and the team's (English) strings come from the English page. */
export type LpWords = Omit<LpText, 'photos' | 'animals' | 'team' | 'cur' | 'curAfter' | 'price' | 'currency' | 'index' | 'adPrefix' | 'reviewPicks' | 'phonePrefill'> & {
  photoText: { alt: string; cap: string }[];
  animalText: { label: string; alt: string }[];
};

/** Build a translated page from the English one (same market settings) and the translated words. `site` is the English name
 *  of the language, e.g. 'Italian': requests reach the team in English, marked "[Italian website]". */
export function localize(en: LpText, w: LpWords, site: string, adPrefix: string): LpText {
  const { photoText, animalText, ...words } = w;
  return {
    ...en,
    ...words,
    adPrefix,
    photos: en.photos.map((p, i) => ({ ...p, ...photoText[i] })),
    animals: en.animals.map((a, i) => ({ ...a, ...animalText[i] })),
    team: { ...en.team, prefix: `[${site} website] `, noCountry: `Not given (${site} luxury page)`, waIntro: `${en.team.waIntro} [${site} website]` },
  };
}
