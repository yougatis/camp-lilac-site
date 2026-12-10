// English words of the four standard safari pages (/safaris/<slug>), which use the same layout as the luxury safari page
// (src/components/LuxuryLanding.astro). Built 10 Dec 2026 so these safaris can be advertised too (Gatis).
// Every package fact comes from src/data/safaris.ts: itinerary, included, not included, prices. Nothing is promised here
// that the package data does not say. Differences from the luxury package, on purpose: no set-table lunch in the park,
// no alcohol included, no Land Rover picture, no "free cancellation" or deposit percentage (not agreed for these safaris).
import type { LpText } from './luxury-landing';
import { enLanding } from './luxury-landing-en';
import { LX_FLIGHT_USD, LX_PRICE } from './luxury-safari';
import { safaris, travelOptions, type Safari } from './safaris';

const W = '/images/wild/';
const R = '/images/rooms/';

// First-screen photo, day photos and short heading for each safari.
const look: Record<string, { key: string; pos?: string; posTall?: string; h1: [string, string]; pills: string[]; fine: string; drives: string[]; days: { img: string; w: number; h: number; alt: string }[] }> = {
  '1-day-mikumi-safari': {
    key: 'pkg-1', pos: '50% 60%',
    h1: ['1-Day Mikumi Safari', 'from Morogoro or Dar es Salaam'],
    pills: ['Private jeep', 'Our own guide', 'Park fees included', 'Hot lunch'],
    fine: 'A room is not included: add a night at the camp if you like.',
    drives: ['Morning game drive on the Mkata floodplain', 'Afternoon game drive to the hippo pools and the waterholes, until about 16:30'],
    days: [{ img: `${W}elephants-walk`, w: 1600, h: 900, alt: 'A family of elephants walking in a line' }],
  },
  '2-day-mikumi-safari': {
    key: 'pkg-2', pos: '50% 45%',
    h1: ['2-Day Mikumi Safari', 'from Dar es Salaam or Zanzibar'],
    pills: ['Private jeep', 'Our own guide', 'Park fees included', '1 night at the camp'],
    fine: 'SGR train tickets are not included. We organise them for you.',
    drives: ['Day 1: late-morning game drive, running into the afternoon', 'Day 1: afternoon-to-evening game drive', 'Day 2: early-morning game drive, into the early afternoon'],
    days: [
      { img: `${W}safari-hero`, w: 1536, h: 1024, alt: 'A Camp Lilac safari jeep with guests among zebras' },
      { img: `${W}lions-tree`, w: 1300, h: 866, alt: 'Lions sleeping under a tree in Mikumi' },
    ],
  },
  '3-day-mikumi-safari': {
    key: 'pkg-3-lions', pos: '50% 55%',
    h1: ['3-Day Mikumi Safari', 'from Dar es Salaam or Zanzibar'],
    pills: ['Private jeep', 'Our own guide', 'Park fees included', '2 nights at the camp'],
    fine: 'SGR train tickets are not included. We organise them for you.',
    drives: ['Day 1: game drive across the plains to the hippo pools, until sunset', 'Day 2: full-day game drive on the Mkata floodplain, until sunset', 'Day 3: one more drive through the park on the way out', 'A Maasai boma or village visit on day 2 instead of part of the drive, if you would like one'],
    days: [
      { img: `${W}jeep-giraffes`, w: 1600, h: 1060, alt: 'A safari jeep with giraffes and impala' },
      { img: `${W}elephants-storm`, w: 1600, h: 900, alt: 'Elephants in green grass under storm clouds in Mikumi' },
      { img: `${W}own-giraffes`, w: 1200, h: 1600, alt: 'Giraffes under a blue sky, seen on a Camp Lilac safari' },
    ],
  },
  '4-day-mikumi-udzungwa-safari': {
    key: 'pkg-4', pos: '50% 50%',
    h1: ['4-Day Mikumi & Udzungwa', 'Waterfalls Safari'],
    pills: ['Private jeep', 'Our own guide', 'Park fees included', '3 nights at the camp'],
    fine: 'SGR train tickets are not included. We organise them for you.',
    drives: ['Day 1: a visit to a Maasai boma near the park', 'Day 2: full-day game drive in Mikumi, from 06:30 until sunset', 'Day 3: Udzungwa Mountains National Park entry', 'Day 3: ranger-guided hike to Sanje Waterfall', 'Day 4: a morning drive back through Mikumi National Park'],
    days: [
      { img: `${W}road-sunset`, w: 1280, h: 853, alt: 'Sunset over the road through Mikumi National Park' },
      { img: `${W}lions-tree`, w: 1300, h: 866, alt: 'Lions sleeping under a tree in Mikumi' },
      { img: `${W}sanje-waterfall`, w: 1600, h: 1000, alt: 'Sanje Waterfall falling down the cliffs of the Udzungwa Mountains' },
      { img: `${W}own-giraffe`, w: 1200, h: 1600, alt: 'A giraffe on the green plains, seen on a Camp Lilac safari' },
    ],
  },
};

const dayWords = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
const nightWords = (n: number) => (n === 1 ? 'One night' : n === 2 ? 'Two nights' : 'Three nights');
/** "Day 1 — Dar es Salaam to Mikumi National Park" -> "Dar es Salaam to Mikumi National Park" */
const afterDash = (t: string) => t.replace(/^[^—]*—\s*/, '');
const beforeDash = (t: string) => t.split('—')[0].trim();
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function safariLanding(s: Safari): LpText {
  const L = look[s.slug];
  const P = s.price ?? 0;
  const M = `US$${P}`;
  const solo = s.tiers?.find((t) => /^1 /.test(t.people))?.price;
  const nights = s.days - 1;
  // Group prices: when the package has a price for each group size (not just "1" and "2 or more").
  const group = (s.tiers?.length ?? 0) > 2;
  const tier = (n: number) => s.tiers?.find((t) => t.people.startsWith(`${n} `))?.price;
  const groupLine = group ? [3, 4, 5, 6].filter((n) => tier(n)).map((n) => `${n}${n === 6 && s.tiers!.some((t) => /^6 or more/.test(t.people)) ? ' or more' : ''} guests US$${tier(n)} each`).join(', ') : '';
  const path = `/safaris/${s.slug}`;
  // Shared strings (form labels, reviews, animals) come from the English luxury page; everything about the package is replaced below.
  const base = enLanding({ variant: 'main', path, cur: 'US$', currency: 'USD', price: P, flight: LX_FLIGHT_USD });
  const getting = [travelOptions[0], travelOptions[2], travelOptions[3], travelOptions[4]];
  const gettingTag = ['Recommended', 'From Zanzibar', 'From Zanzibar', 'By road'];

  const days: LpText['days'] = s.days === 1
    ? [{
        title: 'A full day in Mikumi National Park',
        alt: L.days[0].alt,
        moments: [
          ...s.itinerary.map((d) => ({ t: beforeDash(d.title), d: d.text })),
          ...(s.itinerary[0].meals ? [{ t: 'Meals', d: s.itinerary[0].meals }] : []),
        ],
      }]
    : s.itinerary.map((d, i) => ({
        title: afterDash(d.title),
        alt: L.days[i].alt,
        moments: [
          { t: 'The day', d: d.text },
          ...(d.meals ? [{ t: 'Meals', d: d.meals }] : []),
          ...(d.stay ? [{ t: 'Night', d: d.stay.replace(' — ', ': ') }] : []),
        ],
      }));

  const others = safaris.filter((o) => o.slug !== s.slug);

  // The full "included" list, spread out by theme. Every line restates a fact from the package data (included list,
  // itinerary, meals per day); the camp lines are general camp facts also used on the luxury page.
  const drinks = s.days === 4 ? 'Drinking water with every meal' : 'Water and soft drinks with every meal';
  const mealLines = s.days === 1
    ? ['A hot lunch in the bush', drinks]
    : [...s.itinerary.filter((d) => d.meals).map((d, i) => `Day ${i + 1}: ${d.meals!.split(', water')[0].toLowerCase()}`), drinks];
  const inclGroups: LpText['inclGroups'] = [
    {
      h: 'Getting here',
      items: s.days === 1
        ? ['Pickup from your hotel in Morogoro, the SGR station or the camp', 'The drive to the Mikumi main gate, about 2 hours from Morogoro', 'The drive back to Morogoro, your hotel or the camp in the evening']
        : [
            ...(s.included.some((i) => /^Transfers in Dar/.test(i)) ? ['Transfers in Dar es Salaam to and from the SGR station'] : []),
            'Your driver-guide waiting on the platform at Morogoro SGR station',
            'Private transfer from Morogoro to Mikumi, about 2 hours',
            'Private transfer from Mikumi back to Morogoro on your last day',
          ],
    },
    {
      h: 'On safari',
      items: ['A private open-roof 4×4 safari jeep, for your group only', 'A professional English-speaking driver-guide, one of our own', ...L.drives, 'Mikumi National Park entry fees (non-residents)'],
    },
    ...(nights > 0 ? [{
      h: 'At the camp',
      items: [`${nightWords(nights)} at Camp Lilac in a luxury tent or cabin`, 'The camp is just outside the park, near the main gate', 'Reception staffed day and night', 'Wi-Fi in the restaurant'],
    }] : []),
    { h: 'Food and taxes', items: [...mealLines, 'All taxes and VAT'] },
  ];

  return {
    ...base,
    path,
    title: s.metaTitle ?? `${s.name} | Camp Lilac, Mikumi`,
    description: s.metaDescription ?? s.summary,
    index: true,
    name: s.name,
    crumbs: [{ name: 'Safaris', href: '/safaris' }, { name: s.name, href: path }],
    unitText: group ? 'per person for two guests, park fees included' : 'per person, park fees included',
    touristType: 'Wildlife safari, families, couples',
    waText: `Hello Camp Lilac, I am interested in the ${s.name} from ${M} per person ({ad}). Our dates: `,
    adPrefix: `S${s.days}`,
    hooks: { a: 'Mikumi National Park · Tanzania', b: 'Mikumi National Park · Tanzania', c: 'Mikumi National Park · Tanzania', d: 'Mikumi National Park · Tanzania' },
    heroAlt: { a: s.imageAlt, c: s.imageAlt, d: s.imageAlt },
    hero: { tall: `${W}${L.key}-tall.webp`, wide: `${W}${L.key}-1600.webp`, wide2x: `${W}${L.key}-3200.webp`, pos: L.pos, posTall: L.posTall },
    ogImage: s.image,
    h1: L.h1,
    pills: L.pills,
    priceLabel: group ? 'For two guests' : 'For two or more guests',
    per: 'per person',
    heroFine: `${group && tier(4) ? `Four guests: US$${tier(4)} each. ` : ''}${solo ? `One guest travelling alone: US$${solo}. ` : ''}${L.fine}`,
    tiers: group ? {
      h: 'Price per person, by group size',
      rows: s.tiers!.map((t) => ({ people: /more$/.test(t.people) ? `${t.people} guests` : t.people.replace('person', 'guest').replace('people', 'guests'), price: `US$${t.price}` })),
      note: `The jeep and the guide are private for your group at every size.${s.tiers!.some((t) => /more$/.test(t.people)) ? '' : ' Seven or more guests: ask us for the price.'}`,
    } : undefined,
    promises: ['Nothing to pay to ask', 'A deposit holds your dates', 'Reply within 4 hours'],

    inclKicker: 'One price',
    inclH2: `What ${M} <em>includes</em>`,
    inclPromise: nights > 0
      ? 'A private jeep, your own guide, park fees, meals and your nights at the camp, in one price.'
      : 'A private jeep, your own guide, park fees and a hot lunch, in one price.',
    incl: [
      { t: 'A private 4×4 and guide', d: 'An open-roof safari jeep and a professional English-speaking driver-guide, for your group only.' },
      ...(nights > 0 ? [{ t: `${nightWords(nights)} at Camp Lilac`, d: 'In a luxury tent or a cabin, just outside the park.' }] : []),
      { t: 'Park fees', d: s.days === 4 ? 'Mikumi National Park entry fees, plus the Udzungwa Mountains park entry and the ranger-guided hike.' : 'Mikumi National Park entry fees for non-residents.' },
      { t: 'Meals on safari', d: s.days === 4 ? 'All meals as listed day by day, with water.' : 'All meals as listed day by day, with water and soft drinks.' },
      { t: 'Transport', d: s.days === 1 ? 'Pickup in Morogoro or at the camp, the drive to the park and the drive back.' : 'Private transfer from Morogoro SGR station to Mikumi, and back to Morogoro on your last day.' },
      { t: 'Taxes', d: 'All taxes and VAT.' },
    ],
    photos: nights > 0 ? [
      { img: `${R}jungle-tent-1`, w: 1200, h: 1600, alt: 'King-size bed with mosquito net in a Luxury Jungle Tent at Camp Lilac, hardwood floor and deck beyond', cap: 'Luxury Jungle Tent' },
      { img: `${R}jungle-tent-4`, w: 1200, h: 1600, alt: 'A Luxury Jungle Tent at Camp Lilac with its canvas front open to the deck and the bush', cap: 'The tent, open to its deck' },
      { img: `${R}jungle-cabin-1`, w: 1200, h: 1600, alt: 'King-size bed in the Jungle Cabin at Camp Lilac, with doors open to the wraparound deck and the trees', cap: 'Jungle Cabin' },
      { img: `${R}jungle-cabin-4`, w: 1200, h: 1600, alt: 'The wraparound deck of the Jungle Cabin under its thatched roof, looking into the bush', cap: 'The cabin deck' },
      { img: `${R}restaurant-dusk`, w: 1200, h: 819, alt: 'The open restaurant at Camp Lilac at dusk, with a pink sky over the Mikumi Mountains', cap: 'Dinner faces the Mikumi Mountains' },
    ] : [],
    inclAll: (n) => `See all ${n} things included`,
    inclAllHint: 'Tap to open the full list',
    inclGroups,
    exclH: 'Not included',
    excl: s.excluded.filter((i) => !/November 2026/.test(i)),

    cmpRows: [], // the "why it costs more" table belongs to the luxury safari only

    vgKicker: 'Your vehicle and your guide',
    vgH2: 'Our own 4×4s, <em>and our own guides</em>',
    vehicle: {
      k: 'The vehicle',
      h: 'A private open-roof 4×4',
      p: ['A safari jeep with an open roof, for your group only. Nobody else joins, so the day runs on your schedule.'],
    },
    guide: {
      k: 'The guide',
      h: 'One of our own guides',
      p: [
        'We don’t hand you to an outside operator. Camp Lilac has its own English-speaking driver-guides, and one of them is with you on every game drive.',
        'We adjust timings to your train or flight and to the season.',
      ],
    },
    vehAlt: '',
    vehCap: '', // no vehicle picture on these pages

    daysKicker: s.days === 1 ? 'Your day' : `Your ${s.days === 2 ? 'two' : s.days === 3 ? 'three' : 'four'} days`,
    daysH2: 'The plan, <em>day by day</em>',
    daysLede: 'We adjust timings to your train or flight and to the season. Dates are flexible: tell us when you want to come.',
    days,
    dayPhotos: L.days.map(({ img, w, h }) => ({ img, w, h })),

    lunchAlt: '',
    lunchLine: '', // the set lunch table in the park is part of the luxury safari only
    lunchCap: '',

    zanKicker: 'Getting here',
    zanH2: 'From Dar es Salaam or Zanzibar <em>to Mikumi</em>',
    routes: getting.map((g, i) => ({ k: gettingTag[i], t: g.title, d: g.text })),
    zanNote: 'We organise the whole journey: tickets, pickups, ferries and flights. Just tell us how you want to travel.',

    bookKicker: 'How booking works',
    bookH2: 'Easy to book, <em>nothing to pay to ask</em>',
    steps: [
      { t: 'Send your dates', d: 'With the form below or on WhatsApp. Nothing to pay to ask.' },
      { t: 'We reply within 4 hours', d: 'During the day, East Africa time, with availability and one total price.' },
      { t: 'A deposit holds your dates', d: 'Paid online by card, through a secure payment link we send you. Cash and cards are accepted at the camp.' },
      { t: 'We organise the journey', d: 'Train tickets, pickups, ferries and flights: tell us how you want to travel and we arrange it.' },
    ],

    fRoute: 'How will you get here?',
    routeOpts: [
      { v: 'train', l: 'Train from Dar es Salaam' },
      { v: 'ferry', l: 'Ferry from Zanzibar' },
      { v: 'fly', l: 'Fly from Zanzibar (extra)' },
      { v: 'road', l: 'Already on the road' },
      { v: 'unsure', l: 'Not sure yet' },
    ],
    guestOpts: ['1', '2', '3', '4', '5+'],
    nights,
    team: {
      ...base.team,
      safari: group ? `${s.name} — ${M} per person for 2 guests (${groupLine}; 1 guest US$${solo})` : `${s.name} — from ${M} per person (2 or more guests)`,
      room: nights > 0 ? 'Luxury tent or cabin (part of the safari)' : 'No room (day safari)',
      routes: {
        train: 'From Dar es Salaam by SGR train',
        ferry: 'From Zanzibar by ferry',
        fly: 'From Zanzibar by plane (flight extra)',
        road: 'Already on the road (Morogoro, Iringa, self-drive)',
        unsure: 'Not sure how yet',
      },
      from: group ? `Sent from the ${s.name} page (prices shown: ${M} per person for 2 guests; ${groupLine}; 1 guest US$${solo}).` : `Sent from the ${s.name} page (price shown: ${M} per person for 2 or more).`,
      noCountry: 'Not given (safari page)',
      waIntro: `Booking request from camp-lilac.com (${s.name})`,
    },

    faqs: [
      { q: 'What does the price include?', a: `${M} per person${group ? ' for two guests (less per person for bigger groups)' : ', for two or more guests travelling together,'} covers: ${s.included.join('; ')}.` },
      { q: 'What is not included?', a: `${s.excluded.filter((i) => !/November 2026/.test(i)).join('; ')}.` },
      ...(group
        ? [{ q: 'How much is it per person for our group?', a: `Two guests pay ${M} each. Bigger groups pay less per person: ${groupLine}. One guest travelling alone pays US$${solo}. The vehicle and guide are private for your group at every size.` }]
        : solo ? [{ q: 'How much is it for one guest?', a: `US$${solo} for one guest travelling alone, and ${M} per person when two or more travel together. The vehicle and guide are private for your group either way.` }] : []),
      ...(s.variants ? [{ q: 'Are there different ways to do this safari?', a: s.variants.map((v) => `${v.name}${v.price ? ` (${v.price})` : ''}: ${v.text}`).join(' ') }] : []),
      { q: 'How do we get to Mikumi?', a: 'Every safari can start in Dar es Salaam or Zanzibar. The quickest comfortable way is the SGR train from Dar es Salaam to Morogoro (about 1.5 hours) and our 2-hour transfer to the camp. From Zanzibar you add the morning ferry or a short flight to Dar es Salaam. We organise the whole journey.' },
      ...(nights > 0 ? [{ q: 'Where do we sleep?', a: 'At Camp Lilac, in a luxury tent or a cabin, just outside the park.' }] : []),
      { q: 'Can children come?', a: 'Yes. Children under 2 cannot join game drives. Tell us the ages when you ask and we send you the price.' },
      { q: 'Is the camp inside the park?', a: 'Just outside it: two kilometres off the highway, near the main gate of Mikumi National Park, and wonderfully quiet at night.' },
      { q: 'What will we see?', a: 'Mikumi is known for elephants, giraffes, zebras, buffalo, hippos and lions, with impala and wildebeest on the open plains. Leopards and wild dogs live here too, but they are rare, so we never promise them.' },
      { q: 'How does booking work?', a: 'There is nothing to pay to ask. We reply within 4 hours during the day with availability and one total price. A deposit, paid by a secure online card link, then secures your booking.' },
      { q: 'Is there a more luxurious version?', a: `Yes: the 3-Day Mikumi Luxury Safari, at US$${LX_PRICE} per person for two or more guests, with everything included. You find it on the safaris page.` },
    ],
    links: {
      h: 'More:',
      items: [
        { href: '/luxury-safari', label: '3-Day Mikumi Luxury Safari' },
        ...others.map((o) => ({ href: `/safaris/${o.slug}`, label: o.name })),
        { href: '/safari-from-dar-es-salaam', label: 'Safari from Dar es Salaam' },
        { href: '/safari-from-zanzibar', label: 'Safari from Zanzibar' },
        { href: '/blog/dar-es-salaam-to-mikumi-by-sgr-train', label: 'SGR train guide' },
        { href: '/getting-here', label: 'All the ways to get here' },
      ],
    },

    endKicker: 'Your dates',
    endH2: `${cap(dayWords(s.days))} in Mikumi. <em>Your own jeep and guide.</em>`,
    endText: 'Send us your dates and we reply within 4 hours. Nothing to pay to ask.',
    barPer: 'per person',
    barRest: `${dayWords(s.days)} · private jeep`,
    barMin: group && tier(4) ? `US$${tier(4)} each for four` : '2 or more guests',
  };
}
