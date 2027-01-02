// The four standard safari pages (/safaris/<slug> and their translations) share the luxury safari page layout
// (src/components/LuxuryLanding.astro). This file builds the page text for one safari in one language.
// Built 10 Dec 2026 so these safaris can be advertised too (Gatis).
//
// Every package fact comes from src/data/safaris.ts and its translations (itinerary, meals, included, not included,
// prices by group size). The words around those facts are in a `SafariUi` object per language:
// English src/data/safari-landing-en.ts, others src/data/safari-landing-<lang>.ts.
// Differences from the luxury package, on purpose: no set-table lunch in the park, no alcohol included, no Land Rover
// picture, no "free cancellation" or deposit percentage (not agreed for these safaris).
import type { LpText } from './luxury-landing';
import { safaris, startCosts, type Safari } from './safaris';
import { LX_HIDDEN } from './luxury-safari';

const W = '/images/wild/';
const R = '/images/rooms/';

/** The translated package facts every language file already provides (safariIt, frSafari, safariDe, tSafari, safariRu). */
export interface SafariWords {
  name: string;
  summary: string;
  imageAlt: string;
  metaTitle?: string;
  metaDescription?: string;
  variants?: { name: string; text: string; price?: string }[];
  itinerary: { title: string; text: string; meals?: string; stay?: string }[];
  included: string[];
  excluded: string[];
}

export interface SafariUi {
  hook: string;
  /** Short two-line heading per safari slug. */
  h1: Record<string, [string, string]>;
  pills: { jeep: string; guide: string; fees: string; lunch: string; nights: (n: number) => string };
  /** 3-day safari only (Gatis, 10 Dec 2026): [meals on safari and park fees included, two nights at a luxury tented camp]. */
  pills3: [string, string];
  fineRoom: string; // 1-day: a room is not included
  fineTickets: string; // 2-4 days: train tickets are included
  solo: (price: string) => string; // "One guest travelling alone: US$850."
  four: (price: string) => string; // "Four guests: US$415 each."
  priceLabelTwo: string;
  priceLabelTwoPlus: string;
  promises: [string, string]; // + "Reply within 4 hours" from the shared text
  inclKicker: string;
  inclPromiseStay: string;
  inclPromiseDay: string;
  incl: {
    carT: string; carD: string; nightsT: (n: number) => string; nightsD: string; feesT: string; feesD: string; feesD4: string;
    mealsT: string; mealsD: string; mealsD4: string; transT: string; transD: string; transD1: string; taxT: string; taxD: string;
  };
  /** The "price by where you start" table. Amounts arrive already formatted ("US$75"). */
  starts: {
    h: string;
    cols: [string, string, string];
    train: string; train1: string; car: string; ferry: string;
    /** What each total covers. No breakdown of the car cost (Gatis, 16 Dec 2026: show the price with the car, not what the car costs). */
    included: string;
    /** Any mix of transport, and the tip to put the safari at the start or the end of a Tanzania trip (Gatis, 17 Dec 2026). */
    mixH: string;
    mix: string;
    /** {car} is replaced by the extra per car, e.g. "US$150". */
    carAdd: string;
    ferryAdd: string;
    /** Zanzibar -> Mikumi flights are no longer sold or priced (Gatis, 2 Jan 2027): one information text. {r} is the price range per person each way. */
    flightH: string;
    flightInfo: string;
    note: (taxiTzs: string, taxiUsd: string, carMax: number, oneDay: boolean) => string;
  };
  /** One hero photo per room in room order (Mountain View Cabin, Luxury Mountain View Tent, Jungle Cabin, Luxury Jungle Tent, Luxury Family Tent). */
  roomPhotos: { alt: string; cap: string }[];
  groups: { getting: string; safari: string; camp: string; food: string };
  items: {
    pickup1: string; driveTo1: string; driveBack1: string; darTransfers: string; driverPlatform: string; toMikumi: string;
    backMorogoro: string; jeep: string; guide: string; fees: string; nights: (n: number) => string; campOutside: string;
    reception: string; wifi: string; dayMeals: (day: number, meals: string) => string; taxes: string;
  };
  /** What happens on safari, per safari slug (restates the itinerary). */
  drives: Record<string, string[]>;
  /** Alt text of the day photos, by file name. */
  dayAlts: Record<string, string>;
  vg: { h2: string; vh: string; vp: string; gh: string; gp1: string; gp2: string };
  daysKicker: (n: number) => string;
  daysH2: string;
  daysLede: string;
  fullDayTitle: string; // 1-day safari
  mDay: string;
  mMeals: string;
  mNight: string;
  getKicker: string;
  getH2: string;
  getTags: [string, string, string, string];
  getNote: string;
  bookH2: string;
  step3: { t: string; d: string };
  step4: { t: string; d: string };
  routeOpts: [string, string, string, string, string]; // train, ferry, fly, road, unsure
  tiersH: string;
  tiersNote: string;
  tiersNote7: string;
  guests: (n: number, orMore: boolean) => string; // "4 guests", "6 or more guests", "1 guest"
  each: (n: number, orMore: boolean, price: string) => string; // "4 guests US$415 each"
  faq: {
    inclQ: string; inclA: (price: string, group: boolean, list: string) => string; exclQ: string;
    groupQ: string; groupA: (price: string, line: string, solo: string) => string;
    soloQ: string; soloA: (solo: string, price: string) => string;
    waysQ: string; getQ: string; getA: string; sleepQ: string; sleepA: string; kidsQ: string; kidsA: string;
    bookQ: string; bookA: string; luxQ: string; luxA: string;
  };
  links: { h: string; lux: string; dar: string; zan: string; train: string; getting: string };
  endH2: (n: number) => string;
  barRest: (n: number) => string;
  barMin: string;
  barMinGroup: (price: string) => string;
  unit: string;
  unitGroup: string;
  touristType: string;
  waText: (name: string, price: string) => string;
}

// First-screen photo and day photos per safari (same in every language).
const look: Record<string, { key: string; pos?: string; days: { img: string; w: number; h: number }[] }> = {
  '1-day-mikumi-safari': { key: 'pkg-1', pos: '50% 60%', days: [{ img: 'elephants-walk', w: 1600, h: 900 }] },
  '2-day-mikumi-safari': { key: 'pkg-2', pos: '50% 45%', days: [{ img: 'safari-hero', w: 1536, h: 1024 }, { img: 'lions-tree', w: 1300, h: 866 }] },
  '3-day-mikumi-safari': { key: 'pkg-3-lions', pos: '50% 55%', days: [{ img: 'jeep-giraffes', w: 1600, h: 1060 }, { img: 'elephants-storm', w: 1600, h: 900 }, { img: 'own-giraffes', w: 1200, h: 1600 }] },
  '4-day-mikumi-udzungwa-safari': { key: 'pkg-4', pos: '50% 50%', days: [{ img: 'road-sunset', w: 1280, h: 853 }, { img: 'lions-tree', w: 1300, h: 866 }, { img: 'sanje-waterfall', w: 1600, h: 1000 }, { img: 'own-giraffe', w: 1200, h: 1600 }] },
};
// Every room is available on every standard safari (Gatis, 16 Dec 2026). One photo per room, its hero photo, in the site's room order (Gatis, 17 Dec 2026).
const roomFiles = ['mv-cabin-1', 'mv-tent-1', 'jungle-cabin-1', 'jungle-tent-1', 'family-tent-1'];

/** "Day 1 — Dar es Salaam to Mikumi" / "Giorno 1: da Dar es Salaam…" -> the part after the separator, capitalised. */
const afterSep = (t: string) => { const r = t.replace(/^[^:—–]*[:—–]\s*/, ''); return r.charAt(0).toUpperCase() + r.slice(1); };
const beforeSep = (t: string) => t.split(/\s*[:—–]/)[0].trim();

export interface SafariPageOpts {
  s: Safari;
  /** Translated package facts (for English: the safari itself). */
  w: SafariWords;
  ui: SafariUi;
  /** The luxury page text of this language in US dollars: the source of the shared strings (form, reviews, animals). */
  base: LpText;
  path: string;
  /** Turns an English path into this language's path. */
  href: (enPath: string) => string;
  /** Name of another safari in this language. */
  nameOf: (o: Safari) => string;
  /** Getting here: SGR train from Dar, ferry from Zanzibar, plane from Zanzibar, already on the road. */
  travel: { title: string; text: string }[];
  /** Price of the luxury safari as shown in this language, e.g. "US$776" or "695 €". */
  luxPrice: string;
  /** Ad landing page in another currency (UK page, 10 Dec 2026). Without it the page shows US dollars. */
  market?: {
    cur: string; // '£'
    currency: string; // 'GBP'
    /** Dollar price -> price shown on this page, for every price of the package. */
    prices: Record<number, number>;
    /** Flight from Zanzibar per person each way, in this page's currency. */
    flight?: { from: number; to: number };
    tag: string; // short code in messages to the team, e.g. 'UK'
    /** Ad pages are hidden from Google and carry no links away from the page. */
    hooks: { a: string; b: string; c: string; d: string };
    h1?: [string, string];
    pills?: string[];
    title?: string;
    description?: string;
    waText?: string;
    luxHref?: string;
  };
}

export function buildSafariLanding({ s, w, ui, base, path, href, nameOf, travel, luxPrice, market }: SafariPageOpts): LpText {
  const L = look[s.slug];
  const P = s.price ?? 0;
  const cur = market?.cur ?? 'US$';
  /** A package price in the page's currency. */
  const pr = (usd: number) => {
    if (!market) return `US$${usd}`;
    const v = market.prices[usd];
    if (v === undefined) throw new Error(`No ${market.currency} price for US$${usd} (${s.slug})`);
    return `${cur}${v}`;
  };
  const M = pr(P);
  const nights = s.days - 1;
  const solo = s.tiers?.find((t) => /^1 /.test(t.people))?.price;
  // Group prices: when the package has a price for each group size (not just "1" and "2 or more").
  const group = (s.tiers?.length ?? 0) > 2;
  const tierOf = (n: number) => s.tiers?.find((t) => t.people.startsWith(`${n} `));
  const orMore = (n: number) => /more$/.test(tierOf(n)?.people ?? '');
  const groupLine = group ? [3, 4, 5, 6].filter((n) => tierOf(n)).map((n) => ui.each(n, orMore(n), pr(tierOf(n)!.price))).join(', ') : '';
  const groupLineEn = group ? [3, 4, 5, 6].filter((n) => tierOf(n)).map((n) => `${n}${orMore(n) ? '+' : ''}: ${pr(tierOf(n)!.price)}`).join(', ') : '';
  // Zanzibar -> Mikumi flights: information only, never a price of ours (Gatis, 2 Jan 2027).
  const flightText = ui.starts.flightInfo.replace('{r}', market?.flight ? `${cur}${market.flight.from}–${cur}${market.flight.to}` : `US$${startCosts.flightEachWay[0]}–${startCosts.flightEachWay[1]}`);
  const excluded = w.excluded.filter((i) => !/November 2026|novembre 2026|noviembre de 2026|ноябр/i.test(i));

  const days: LpText['days'] = s.days === 1
    ? [{
        title: ui.fullDayTitle,
        alt: ui.dayAlts[L.days[0].img],
        moments: [
          ...w.itinerary.map((d) => ({ t: beforeSep(d.title), d: d.text })),
          ...(w.itinerary[0].meals ? [{ t: ui.mMeals, d: w.itinerary[0].meals }] : []),
        ],
      }]
    : w.itinerary.map((d, i) => ({
        title: afterSep(d.title),
        alt: ui.dayAlts[L.days[i].img],
        moments: [
          { t: ui.mDay, d: d.text },
          ...(d.meals ? [{ t: ui.mMeals, d: d.meals }] : []),
          ...(d.stay ? [{ t: ui.mNight, d: d.stay.replace(' — ', ': ') }] : []),
        ],
      }));

  const it = ui.items;
  const inclGroups: LpText['inclGroups'] = [
    {
      h: ui.groups.getting,
      items: s.days === 1
        ? [it.pickup1, it.driveTo1, it.driveBack1]
        : [...(s.included.some((i) => /^Transfers in Dar/.test(i)) ? [it.darTransfers] : []), it.driverPlatform, it.toMikumi, it.backMorogoro],
    },
    { h: ui.groups.safari, items: [it.jeep, it.guide, ...ui.drives[s.slug], it.fees] },
    ...(nights > 0 ? [{ h: ui.groups.camp, items: [it.nights(nights), it.campOutside, it.reception, it.wifi] }] : []),
    { h: ui.groups.food, items: [...w.itinerary.filter((d) => d.meals).map((d, i) => it.dayMeals(i + 1, d.meals!)), it.taxes] },
  ];

  const others = safaris.filter((o) => o.slug !== s.slug);
  const en = s; // the team always reads English

  return {
    ...base,
    path,
    title: market?.title ?? w.metaTitle ?? `${w.name} | Camp Lilac`,
    description: market?.description ?? w.metaDescription ?? w.summary,
    cur,
    curAfter: false,
    currency: market?.currency ?? 'USD',
    price: market ? market.prices[P] : P,
    index: !market,
    name: w.name,
    crumbs: [{ name: base.crumbs[0].name, href: href('/safaris') }, { name: w.name, href: path }],
    unitText: group ? ui.unitGroup : ui.unit,
    touristType: ui.touristType,
    waText: market?.waText ?? ui.waText(w.name, M),
    adPrefix: `S${s.days}${market ? `-${market.tag}` : base.lang === 'en' ? '' : `-${base.lang.toUpperCase()}`}`,
    hooks: market?.hooks ?? { a: ui.hook, b: ui.hook, c: ui.hook, d: ui.hook },
    heroAlt: { a: w.imageAlt, c: w.imageAlt, d: w.imageAlt },
    hero: { tall: `${W}${L.key}-tall.webp`, wide: `${W}${L.key}-1600.webp`, wide2x: `${W}${L.key}-3200.webp`, pos: L.pos },
    ogImage: s.image,
    h1: market?.h1 ?? ui.h1[s.slug],
    pills: market?.pills ?? (s.slug === '3-day-mikumi-safari' ? [ui.pills.jeep, ui.pills.guide, ...ui.pills3] : [ui.pills.jeep, ui.pills.guide, ui.pills.fees, nights > 0 ? ui.pills.nights(nights) : ui.pills.lunch]),
    priceLabel: group ? ui.priceLabelTwo : ui.priceLabelTwoPlus,
    heroFine: `${group && tierOf(4) ? `${ui.four(pr(tierOf(4)!.price))} ` : ''}${solo ? `${ui.solo(pr(solo))} ` : ''}${nights > 0 ? ui.fineTickets : ui.fineRoom}`,
    tiers: group ? {
      h: ui.tiersH,
      rows: s.tiers!.map((t) => ({ people: ui.guests(parseInt(t.people, 10), /more$/.test(t.people)), price: pr(t.price) })),
      note: `${ui.tiersNote}${s.tiers!.some((t) => /more$/.test(t.people)) ? '' : ` ${ui.tiersNote7}`}`,
    } : undefined,
    starts: market ? undefined : (() => {
      const C = startCosts;
      const usd = (n: number) => `US$${Math.round(n)}`;
      const per = ui.starts;
      const rows = [
        { from: s.days === 1 ? per.train1 : per.train, add: per.included, total: usd(P) },
        ...(s.days === 1 ? [] : [
          // the car is priced per car and shared: the total shown is for two guests
          { from: per.car, add: per.carAdd.replace('{car}', usd(C.carPerCar)), total: usd(P + C.carPerCar / 2) },
          // ferry tickets both ways and the Dar es Salaam taxi are in this price (Gatis, 2 Jan 2027)
          { from: per.ferry, add: per.ferryAdd, total: usd(P + C.ferryExtra) },
        ]),
      ];
      return {
        h: per.h, cols: per.cols, rows,
        mix: s.days === 1 ? undefined : { h: per.mixH, p: per.mix },
        flight: { h: per.flightH, p: flightText },
        note: per.note(C.darTaxiTzs.toLocaleString(base.lang), usd(C.darTaxiUsd), C.carMaxGuests, s.days === 1),
      };
    })(),
    promises: [ui.promises[0], ui.promises[1], base.promises[2]],

    inclKicker: ui.inclKicker,
    inclH2: '',
    inclPromise: nights > 0 ? ui.inclPromiseStay : ui.inclPromiseDay,
    incl: [
      { t: ui.incl.carT, d: ui.incl.carD },
      ...(nights > 0 ? [{ t: ui.incl.nightsT(nights), d: ui.incl.nightsD }] : []),
      { t: ui.incl.feesT, d: s.days === 4 ? ui.incl.feesD4 : ui.incl.feesD },
      { t: ui.incl.mealsT, d: s.days === 4 ? ui.incl.mealsD4 : ui.incl.mealsD },
      { t: ui.incl.transT, d: s.days === 1 ? ui.incl.transD1 : ui.incl.transD },
      { t: ui.incl.taxT, d: ui.incl.taxD },
    ],
    photos: nights > 0 ? roomFiles.map((f, i) => ({ img: `${R}${f}`, w: 1200, h: f === 'restaurant-dusk' ? 819 : 1600, ...ui.roomPhotos[i] })) : [],
    inclGroups,
    excl: excluded,

    cmpRows: [], // the "why it costs more" table belongs to the luxury safari only

    vgH2: ui.vg.h2,
    vehicle: { k: base.vehicle.k, h: ui.vg.vh, p: [ui.vg.vp] },
    guide: { k: base.guide.k, h: ui.vg.gh, p: [ui.vg.gp1, ui.vg.gp2] },
    vehAlt: '',
    vehCap: '', // no vehicle picture on these pages

    daysKicker: ui.daysKicker(s.days),
    daysH2: ui.daysH2,
    daysLede: ui.daysLede,
    days,
    dayPhotos: L.days.map(({ img, w: pw, h }) => ({ img: `${W}${img}`, w: pw, h })),

    lunchAlt: '',
    lunchLine: '', // the set lunch table in the park is part of the luxury safari only
    lunchCap: '',

    zanKicker: ui.getKicker,
    zanH2: ui.getH2,
    routes: travel.map((g, i) => ({ k: ui.getTags[i], t: g.title, d: g.text })),
    zanNote: ui.getNote,

    bookH2: ui.bookH2,
    steps: [base.steps[0], base.steps[1], ui.step3, ui.step4],

    routeOpts: (['train', 'ferry', 'fly', 'road', 'unsure'] as const).map((v, i) => ({ v, l: ui.routeOpts[i] })),
    flyNote: flightText,
    guestOpts: ['1', '2', '3', '4', '5+'],
    nights,
    team: {
      ...base.team,
      safari: group ? `${en.name} — ${M} per person for 2 guests (${groupLineEn}; 1 guest ${solo ? pr(solo) : ''})${market ? ` [${market.tag} ad page, prices in ${market.currency}]` : ''}` : `${en.name} — from ${M} per person (2 or more guests)`,
      room: nights > 0 ? 'Luxury tent or cabin (part of the safari)' : 'No room (day safari)',
      routes: {
        train: 'From Dar es Salaam by SGR train',
        ferry: 'From Zanzibar by ferry',
        fly: 'From Zanzibar by plane (flight extra)',
        road: 'Already on the road (Morogoro, Iringa, self-drive)',
        unsure: 'Not sure how yet',
      },
      from: group ? `Sent from the ${en.name} ${market ? `${market.tag} ad page` : 'page'} (prices shown: ${M} per person for 2 guests; ${groupLineEn}; 1 guest ${solo ? pr(solo) : ''}).` : `Sent from the ${en.name} page (price shown: ${M} per person for 2 or more).`,
      noCountry: base.team.noCountry.replace(/luxury (safari )?page/, 'safari page'),
      waIntro: `Booking request from camp-lilac.com (${en.name}${market ? `, ${market.tag} page` : ''})${base.lang === 'en' ? '' : ` [${base.lang.toUpperCase()} website]`}`,
    },

    faqs: [
      { q: ui.faq.inclQ, a: ui.faq.inclA(M, group, w.included.join('; ')) },
      { q: ui.faq.exclQ, a: `${excluded.join('; ')}.` },
      ...(group
        ? [{ q: ui.faq.groupQ, a: ui.faq.groupA(M, groupLine, pr(solo!)) }]
        : solo ? [{ q: ui.faq.soloQ, a: ui.faq.soloA(pr(solo), M) }] : []),
      ...(w.variants ? [{ q: ui.faq.waysQ, a: w.variants.map((v) => `${v.name}${v.price ? ` (${v.price})` : ''}: ${v.text}`).join(' ') }] : []),
      { q: ui.faq.getQ, a: ui.faq.getA },
      ...(nights > 0 ? [{ q: ui.faq.sleepQ, a: ui.faq.sleepA }] : []),
      { q: ui.faq.kidsQ, a: ui.faq.kidsA },
      base.faqs[4], // Is the camp inside the park?
      base.faqs[5], // What will we see?
      { q: ui.faq.bookQ, a: ui.faq.bookA },
      ...(LX_HIDDEN ? [] : [{ q: ui.faq.luxQ, a: ui.faq.luxA.replace('{price}', luxPrice) }]),
    ],
    links: market ? undefined : {
      h: ui.links.h,
      items: [
        ...(LX_HIDDEN ? [] : [{ href: href('/luxury-safari'), label: ui.links.lux }]),
        ...others.map((o) => ({ href: href(`/safaris/${o.slug}`), label: nameOf(o) })),
        { href: href('/safari-from-dar-es-salaam'), label: ui.links.dar },
        { href: href('/safari-from-zanzibar'), label: ui.links.zan },
        { href: href('/blog/dar-es-salaam-to-mikumi-by-sgr-train'), label: ui.links.train },
        { href: href('/getting-here'), label: ui.links.getting },
      ],
    },

    endH2: ui.endH2(s.days),
    barRest: ui.barRest(s.days),
    barMin: group && tierOf(4) ? ui.barMinGroup(pr(tierOf(4)!.price)) : ui.barMin,
  };
}
