// English words of the four standard safari pages (/safaris/<slug>). Builder and rules: src/data/safari-landing.ts.
import type { LpText } from './luxury-landing';
import { enLanding } from './luxury-landing-en';
import { LX_FLIGHT_GBP, LX_FLIGHT_USD, LX_PRICE, LX_PRICE_GBP } from './luxury-safari';
import { safaris, travelOptions, type Safari } from './safaris';
import { buildSafariLanding, type SafariUi } from './safari-landing';

const num = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
const dayWords = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

export const safariUiEn: SafariUi = {
  hook: 'Mikumi National Park · Tanzania',
  h1: {
    '1-day-mikumi-safari': ['1-Day Mikumi Safari', 'from Morogoro or Dar es Salaam'],
    '2-day-mikumi-safari': ['2-Day Mikumi Safari', 'from Dar es Salaam or Zanzibar'],
    '3-day-mikumi-safari': ['3-Day Mikumi Safari', 'from Dar es Salaam or Zanzibar'],
    '4-day-mikumi-udzungwa-safari': ['4-Day Mikumi & Udzungwa', 'Waterfalls Safari'],
  },
  pills: { jeep: 'Private jeep', guide: 'Our own guide', fees: 'Park fees included', lunch: 'Hot lunch', nights: (n) => `${n} ${n === 1 ? 'night' : 'nights'} at the camp` },
  pills3: ['All meals on safari & park fees included', '2 nights at a luxury tented camp'],
  fineRoom: 'A room is not included: add a night at the camp if you like.',
  fineTickets: 'SGR train tickets from Dar es Salaam and back are included.',
  solo: (p) => `One guest travelling alone: ${p}.`,
  four: (p) => `Four guests: ${p} each.`,
  priceLabelTwo: 'For two guests',
  priceLabelTwoPlus: 'For two or more guests',
  promises: ['Nothing to pay to ask', 'A deposit holds your dates'],
  inclKicker: 'One price',
  inclPromiseStay: 'A private jeep, your own guide, park fees, meals and your nights at the camp, in one price.',
  inclPromiseDay: 'A private jeep, your own guide, park fees and a hot lunch, in one price.',
  incl: {
    carT: 'A private 4×4 and guide', carD: 'An open-roof safari jeep and a professional English-speaking driver-guide, for your group only.',
    nightsT: (n) => `${num[n]} ${n === 1 ? 'night' : 'nights'} at Camp Lilac`, nightsD: 'In a luxury tent or a cabin, just outside the park.',
    feesT: 'Park fees', feesD: 'Mikumi National Park entry fees for non-residents.', feesD4: 'Mikumi National Park entry fees, plus the Udzungwa Mountains park entry and the ranger-guided hike.',
    mealsT: 'Meals on safari', mealsD: 'All meals as listed day by day, with water and soft drinks.', mealsD4: 'All meals as listed day by day, with water.',
    transT: 'Transport', transD: 'SGR train tickets between Dar es Salaam and Morogoro, both ways. Private transfer from Morogoro SGR station to Mikumi, and back to Morogoro on your last day.', transD1: 'Pickup in Morogoro or at the camp, the drive to the park and the drive back.',
    taxT: 'Taxes', taxD: 'All taxes and VAT.',
  },
  roomPhotos: [
    { alt: 'Freestanding bathtub in the Mountain View Cabin at Camp Lilac, with the Mikumi mountain ridge through the window', cap: 'Mountain View Cabin' },
    { alt: 'The wide private deck of the Mountain View Cabin looking out over the bush towards the Mikumi Mountains', cap: 'The cabin deck, facing the Mikumi Mountains' },
    { alt: 'Luxury Mountain View Tent at Camp Lilac with the bed looking straight out through the open front to the Mikumi Mountains', cap: 'Luxury Mountain View Tent' },
    { alt: 'A Luxury Mountain View Tent on its raised wooden platform in the Mikumi bush at dusk', cap: 'The tent on its raised deck' },
    { alt: 'King-size bed in the Jungle Cabin at Camp Lilac, with doors open to the wraparound deck and the trees', cap: 'Jungle Cabin' },
    { alt: 'The wraparound deck of the Jungle Cabin under its thatched roof, looking into the bush', cap: 'The cabin deck' },
    { alt: 'King-size bed with mosquito net in a Luxury Jungle Tent at Camp Lilac, hardwood floor and deck beyond', cap: 'Luxury Jungle Tent' },
    { alt: 'A Luxury Jungle Tent at Camp Lilac with its canvas front open to the deck and the bush', cap: 'The tent, open to its deck' },
    { alt: 'A Luxury Family Tent with the canvas front open, showing the beds and the private deck', cap: 'Luxury Family Tent' },
    { alt: 'A Luxury Family Tent on its raised deck under a blue sky in the Mikumi bush', cap: 'The family tent from outside' },
    { alt: 'The open restaurant at Camp Lilac at dusk, with a pink sky over the Mikumi Mountains', cap: 'Dinner faces the Mikumi Mountains' },
  ],
  groups: { getting: 'Getting here', safari: 'On safari', camp: 'At the camp', food: 'Food and taxes' },
  items: {
    pickup1: 'Pickup from your hotel in Morogoro, the SGR station or the camp',
    driveTo1: 'The drive to the Mikumi main gate, about 2 hours from Morogoro',
    driveBack1: 'The drive back to Morogoro, your hotel or the camp in the evening',
    darTransfers: 'Transfers in Dar es Salaam to and from the SGR station',
    driverPlatform: 'Your driver-guide waiting on the platform at Morogoro SGR station',
    toMikumi: 'Private transfer from Morogoro to Mikumi, about 2 hours',
    backMorogoro: 'Private transfer from Mikumi back to Morogoro on your last day',
    jeep: 'A private open-roof 4×4 safari jeep, for your group only',
    guide: 'A professional English-speaking driver-guide, one of our own',
    fees: 'Mikumi National Park entry fees (non-residents)',
    nights: (n) => `${num[n]} ${n === 1 ? 'night' : 'nights'} at Camp Lilac in a luxury tent or cabin`,
    campOutside: 'The camp is just outside the park, near the main gate',
    reception: 'Reception staffed day and night',
    wifi: 'Wi-Fi in the restaurant',
    dayMeals: (d, m) => `Day ${d}: ${m.charAt(0).toLowerCase()}${m.slice(1)}`,
    taxes: 'All taxes and VAT',
  },
  drives: {
    '1-day-mikumi-safari': ['Morning game drive on the Mkata floodplain', 'Afternoon game drive to the hippo pools and the waterholes, until about 16:30'],
    '2-day-mikumi-safari': ['Day 1: late-morning game drive, running into the afternoon', 'Day 1: afternoon-to-evening game drive', 'Day 2: early-morning game drive, into the early afternoon'],
    '3-day-mikumi-safari': ['Day 1: game drive across the plains to the hippo pools, until sunset', 'Day 2: full-day game drive on the Mkata floodplain, until sunset', 'Day 3: one more drive through the park on the way out', 'A Maasai boma or village visit on day 2 instead of part of the drive, if you would like one'],
    '4-day-mikumi-udzungwa-safari': ['Day 1: a visit to a Maasai boma near the park', 'Day 2: full-day game drive in Mikumi, from 06:30 until sunset', 'Day 3: Udzungwa Mountains National Park entry', 'Day 3: ranger-guided hike to Sanje Waterfall', 'Day 4: a morning drive back through Mikumi National Park'],
  },
  dayAlts: {
    'elephants-walk': 'A family of elephants walking in a line',
    'safari-hero': 'A Camp Lilac safari jeep with guests among zebras',
    'lions-tree': 'Lions sleeping under a tree in Mikumi',
    'jeep-giraffes': 'A safari jeep with giraffes and impala',
    'elephants-storm': 'Elephants in green grass under storm clouds in Mikumi',
    'own-giraffes': 'Giraffes under a blue sky, seen on a Camp Lilac safari',
    'road-sunset': 'Sunset over the road through Mikumi National Park',
    'sanje-waterfall': 'Sanje Waterfall falling down the cliffs of the Udzungwa Mountains',
    'own-giraffe': 'A giraffe on the green plains, seen on a Camp Lilac safari',
  },
  vg: {
    h2: 'Our own 4×4s, <em>and our own guides</em>',
    vh: 'A private open-roof 4×4',
    vp: 'A safari jeep with an open roof, for your group only. Nobody else joins, so the day runs on your schedule.',
    gh: 'One of our own guides',
    gp1: 'We don’t hand you to an outside operator. Camp Lilac has its own English-speaking driver-guides, and one of them is with you on every game drive.',
    gp2: 'We adjust timings to your train or flight and to the season.',
  },
  daysKicker: (n) => (n === 1 ? 'Your day' : `Your ${num[n].toLowerCase()} days`),
  daysH2: 'The plan, <em>day by day</em>',
  daysLede: 'We adjust timings to your train or flight and to the season. Dates are flexible: tell us when you want to come.',
  fullDayTitle: 'A full day in Mikumi National Park',
  mDay: 'The day',
  mMeals: 'Meals',
  mNight: 'Night',
  getKicker: 'Getting here',
  getH2: 'From Dar es Salaam or Zanzibar <em>to Mikumi</em>',
  getTags: ['Recommended', 'From Zanzibar', 'From Zanzibar', 'By road'],
  getNote: 'We organise the whole journey: tickets, pickups, ferries and flights. Just tell us how you want to travel.',
  bookH2: 'Easy to book, <em>nothing to pay to ask</em>',
  step3: { t: 'A deposit holds your dates', d: 'Paid online by card, through a secure payment link we send you. Cash and cards are accepted at the camp.' },
  step4: { t: 'We organise the journey', d: 'Train tickets, pickups, ferries and flights: tell us how you want to travel and we arrange it.' },
  routeOpts: ['Train from Dar es Salaam', 'Ferry from Zanzibar', 'Fly from Zanzibar (extra)', 'Already on the road', 'Not sure yet'],
  tiersH: 'Price per person, by group size',
  tiersNote: 'The jeep and the guide are private for your group at every size.',
  tiersNote7: 'Seven or more guests: ask us for the price.',
  starts: {
    h: 'Price by where you start',
    cols: ['How you come', 'What this price covers', 'Per person, 2 guests'],
    train: 'From Dar es Salaam: SGR train to Morogoro, then our transfer car to Mikumi',
    train1: 'From Dar es Salaam by SGR train, or from Morogoro',
    car: 'From Dar es Salaam: private car all the way to Mikumi',
    ferry: 'From Zanzibar: ferry to Dar es Salaam, SGR train to Morogoro, then our transfer car to Mikumi',
    fly: 'From Zanzibar: flight straight to Mikumi',
    included: 'Train tickets and the transfer to the camp, both ways',
    plusFlights: '+ flights',
    mixH: 'Mix and match, we arrange it all',
    mix: 'Fly in and leave by train, or come by train and fly out to Zanzibar: any combination works, and we organise every leg for you. Our tip: put your safari at the start of your trip, right after you land in Dar es Salaam, or at the very end. We collect you on arrival, bring you to Mikumi, and after the safari take you on to Zanzibar or to your flight home. It saves you an extra trip back to the mainland.',
    carAdd: 'A private car from your hotel or the airport to the camp and back, instead of the train',
    ferryAdd: 'Ferry tickets both ways, the taxi to the train station, the train and the transfer',
    flyAdd: 'Flights are extra: about {lo}–{hi} per person each way, depending on the day and the time of the flight',
    note: (tzs, usd, max, one) => `The train tickets and the transfer between Morogoro station and the camp are always included. ${one ? 'On the 1-day safari, guests from Zanzibar fly in and out; there is no time to come by ferry or by car.' : `One car takes up to ${max} guests; bigger groups pay less per person.`} Flight prices are confirmed when you book.`,
  },
  guests: (n, more) => (n === 1 ? '1 guest' : `${n}${more ? ' or more' : ''} guests`),
  each: (n, more, p) => `${n}${more ? ' or more' : ''} guests ${p} each`,
  faq: {
    inclQ: 'What does the price include?',
    inclA: (M, group, list) => `${M} per person${group ? ' for two guests (less per person for bigger groups)' : ', for two or more guests travelling together,'} covers: ${list}.`,
    exclQ: 'What is not included?',
    groupQ: 'How much is it per person for our group?',
    groupA: (M, line, solo) => `Two guests pay ${M} each. For bigger groups, per person: ${line}. One guest travelling alone pays ${solo}. The vehicle and guide are private for your group at every size.`,
    soloQ: 'How much is it for one guest?',
    soloA: (solo, M) => `${solo} for one guest travelling alone, and ${M} per person when two or more travel together. The vehicle and guide are private for your group either way.`,
    waysQ: 'Are there different ways to do this safari?',
    getQ: 'How do we get to Mikumi?',
    getA: 'Every safari can start in Dar es Salaam or Zanzibar. The quickest comfortable way is the SGR train from Dar es Salaam to Morogoro (about 1.5 hours) and our 2-hour transfer to the camp. From Zanzibar you add the morning ferry or a short flight to Dar es Salaam. We organise the whole journey.',
    sleepQ: 'Where do we sleep?',
    sleepA: 'At Camp Lilac, in a luxury tent or a cabin, just outside the park.',
    kidsQ: 'Can children come?',
    kidsA: 'Yes. Children under 2 cannot join game drives. Tell us the ages when you ask and we send you the price.',
    bookQ: 'How does booking work?',
    bookA: 'There is nothing to pay to ask. We reply within 4 hours during the day with availability and one total price. A deposit, paid by a secure online card link, then secures your booking.',
    luxQ: 'Is there a more luxurious version?',
    luxA: 'Yes: the 3-Day Mikumi Luxury Safari, at {price} per person for two or more guests, with everything included. You find it on the safaris page.',
  },
  links: { h: 'More:', lux: '3-Day Mikumi Luxury Safari', dar: 'Safari from Dar es Salaam', zan: 'Safari from Zanzibar', train: 'SGR train guide', getting: 'All the ways to get here' },
  endH2: (n) => `${dayWords(n).charAt(0).toUpperCase()}${dayWords(n).slice(1)} in Mikumi. <em>Your own jeep and guide.</em>`,
  barRest: (n) => `${dayWords(n)} · private jeep`,
  barMin: '2 or more guests',
  barMinGroup: (p) => `${p} each for four`,
  unit: 'per person, park fees included',
  unitGroup: 'per person for two guests, park fees included',
  touristType: 'Wildlife safari, families, couples',
  waText: (name, M) => `Hello Camp Lilac, I am interested in the ${name} from ${M} per person ({ad}). Our dates: `,
};

export function safariLanding(s: Safari): LpText {
  const path = `/safaris/${s.slug}`;
  return buildSafariLanding({
    s,
    w: s,
    ui: safariUiEn,
    base: enLanding({ variant: 'main', path, cur: 'US$', currency: 'USD', price: s.price ?? 0, flight: LX_FLIGHT_USD }),
    path,
    href: (p) => p,
    nameOf: (o) => o.name,
    travel: [travelOptions[0], travelOptions[2], travelOptions[3], travelOptions[4]],
    luxPrice: `US$${LX_PRICE}`,
  });
}

// UK ad landing page for the 3-day safari (/3-day-safari-uk), in pounds. Built 10 Dec 2026 for the UK Meta video ads
// A, B and C (utm_content a / b / c), which show "£385 per person, two guests" and "£319 per person, four guests".
// £385 and £319 are Gatis's prices. The other pound prices are the dollar prices converted at the same rate
// (about 0.77) and rounded: NOT yet confirmed by Gatis.
export const S3_GBP: Record<number, number> = { 850: 655, 495: 385, 460: 355, 415: 319, 395: 305 };

export function safariLandingUk(): LpText {
  const s = safaris.find((x) => x.slug === '3-day-mikumi-safari')!;
  const path = '/3-day-safari-uk';
  const gbp = (t: string) => t
    .replace('about US$150–270 per person each way', 'about £115–£210 per person each way')
    .replace('US$35 per person each way', 'about £27 per person each way')
    .replace('about US$20 per car', 'about £15 per car')
    .replace('(about US$20) per car each way', '(about £15) per car each way')
    .replace('guideline US$10 per person per day', 'guideline about £8 per person per day');
  const page = buildSafariLanding({
    s,
    w: { ...s, excluded: s.excluded.map(gbp) },
    ui: safariUiEn,
    base: enLanding({ variant: 'main', path, cur: '£', currency: 'GBP', price: S3_GBP[s.price!], flight: LX_FLIGHT_GBP }),
    path,
    href: (p) => p,
    nameOf: (o) => o.name,
    travel: [travelOptions[0], travelOptions[2], travelOptions[3], travelOptions[4]].map((o) => ({ ...o, text: gbp(o.text) })),
    luxPrice: `£${LX_PRICE_GBP}`,
    market: {
      cur: '£',
      currency: 'GBP',
      prices: S3_GBP,
      tag: 'UK',
      hooks: { a: 'Going to Zanzibar?', b: 'All the way to Africa, and no safari?', c: 'What does £385 buy on safari?', d: 'Going to Zanzibar?' },
      h1: ['3-Day Private Safari', 'from Zanzibar or Dar es Salaam'],
      title: '3-Day Private Safari in Tanzania, £385 per person | Camp Lilac',
      description: 'Three private days in Mikumi National Park from Zanzibar or Dar es Salaam: your own jeep and guide, park fees, meals and two nights in a luxury tent or cabin. £385 per person for two guests, £319 each for four.',
      waText: 'Hello Camp Lilac, I saw your 3-day private safari for £385 per person ({ad}). Our dates: ',
    },
  });
  return { ...page, phonePrefill: '+44 ', fPhonePh: '+44 7700 900123' };
}
