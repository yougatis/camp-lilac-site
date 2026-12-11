// French words of the four standard safari pages (/fr/safaris-mikumi/<slug>). Builder and rules: src/data/safari-landing.ts.
// Translation by Claude (10 Dec 2026); not yet read by a native speaker.
import type { LpText } from './luxury-landing';
import { frLanding } from './luxury-landing-fr';
import { LX_PRICE_EUR } from './luxury-safari';
import type { Safari } from './safaris';
import { lf, frSafari } from './i18n-fr';
import { buildSafariLanding, type SafariUi } from './safari-landing';

const num = ['', 'Une', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six'];
const jours = (n: number) => (n === 1 ? '1 jour' : `${n} jours`);
const nuits = (n: number) => `${num[n]} ${n === 1 ? 'nuit' : 'nuits'}`;

export const safariUiFr: SafariUi = {
  hook: 'Parc national de Mikumi · Tanzanie',
  h1: {
    '1-day-mikumi-safari': ['Safari à Mikumi, 1 jour', 'depuis Morogoro ou Dar es Salaam'],
    '2-day-mikumi-safari': ['Safari à Mikumi, 2 jours', 'depuis Dar es Salaam ou Zanzibar'],
    '3-day-mikumi-safari': ['Safari à Mikumi, 3 jours', 'depuis Dar es Salaam ou Zanzibar'],
    '4-day-mikumi-udzungwa-safari': ['4 jours à Mikumi et Udzungwa', 'safari et cascades'],
  },
  pills: { jeep: '4×4 privé', guide: 'Un de nos guides', fees: 'Droits d’entrée compris', lunch: 'Déjeuner chaud', nights: (n) => `${n} ${n === 1 ? 'nuit' : 'nuits'} au camp` },
  pills3: ['Tous les repas du safari et droits d’entrée compris', '2 nuits dans un camp de tentes de luxe'],
  fineRoom: 'L’hébergement n’est pas compris : ajoutez une nuit au camp si vous le souhaitez.',
  fineTickets: 'Les billets de train SGR depuis Dar es Salaam, aller et retour, sont compris.',
  solo: (p) => `Une personne seule : ${p}.`,
  four: (p) => `À quatre : ${p} par personne.`,
  priceLabelTwo: 'Pour deux personnes',
  priceLabelTwoPlus: 'À partir de deux personnes',
  promises: ['Demander ne coûte rien', 'Un acompte réserve vos dates'],
  inclKicker: 'Un seul prix',
  inclPromiseStay: 'Un 4×4 privé, votre guide, les droits d’entrée, les repas et vos nuits au camp, en un seul prix.',
  inclPromiseDay: 'Un 4×4 privé, votre guide, les droits d’entrée et un déjeuner chaud, en un seul prix.',
  incl: {
    carT: 'Un 4×4 privé et un guide', carD: 'Un 4×4 de safari à toit ouvrant et un chauffeur-guide professionnel anglophone, rien que pour votre groupe.',
    nightsT: (n) => `${nuits(n)} à Camp Lilac`, nightsD: 'En tente de luxe ou en cabine, juste à l’extérieur du parc.',
    feesT: 'Droits d’entrée', feesD: 'Droits d’entrée au parc national de Mikumi pour non-résidents.', feesD4: 'Droits d’entrée au parc national de Mikumi, plus l’entrée au parc des monts Udzungwa et la randonnée guidée par un ranger.',
    mealsT: 'Repas pendant le safari', mealsD: 'Tous les repas indiqués jour par jour, avec eau et boissons fraîches.', mealsD4: 'Tous les repas indiqués jour par jour, avec de l’eau.',
    transT: 'Transport', transD: 'Billets de train SGR entre Dar es Salaam et Morogoro, aller et retour. Transfert privé de la gare SGR de Morogoro à Mikumi, et retour à Morogoro le dernier jour.', transD1: 'Prise en charge à Morogoro ou au camp, le trajet jusqu’au parc et le retour.',
    taxT: 'Taxes', taxD: 'Toutes les taxes et la TVA.',
  },
  roomPhotos: [
    { alt: 'Lit king-size avec moustiquaire dans une Luxury Jungle Tent à Camp Lilac, parquet et terrasse au fond', cap: 'Luxury Jungle Tent' },
    { alt: 'Une Luxury Jungle Tent à Camp Lilac, la toile ouverte sur la terrasse et la brousse', cap: 'La tente, ouverte sur sa terrasse' },
    { alt: 'Lit king-size dans la Jungle Cabin à Camp Lilac, portes ouvertes sur la terrasse et les arbres', cap: 'Jungle Cabin' },
    { alt: 'La terrasse de la Jungle Cabin sous son toit de chaume, face à la brousse', cap: 'La terrasse de la cabine' },
    { alt: 'Le restaurant ouvert de Camp Lilac au crépuscule, ciel rose au-dessus des monts Mikumi', cap: 'On dîne face aux monts Mikumi' },
  ],
  groups: { getting: 'Pour venir', safari: 'En safari', camp: 'Au camp', food: 'Repas et taxes' },
  items: {
    pickup1: 'Prise en charge à votre hôtel à Morogoro, à la gare SGR ou au camp',
    driveTo1: 'Le trajet jusqu’à l’entrée principale de Mikumi, environ 2 heures depuis Morogoro',
    driveBack1: 'Le retour à Morogoro, à votre hôtel ou au camp en soirée',
    darTransfers: 'Transferts à Dar es Salaam vers et depuis la gare SGR',
    driverPlatform: 'Votre chauffeur-guide qui vous attend sur le quai de la gare SGR de Morogoro',
    toMikumi: 'Transfert privé de Morogoro à Mikumi, environ 2 heures',
    backMorogoro: 'Transfert privé de Mikumi à Morogoro le dernier jour',
    jeep: 'Un 4×4 de safari privé à toit ouvrant, rien que pour votre groupe',
    guide: 'Un chauffeur-guide professionnel anglophone, l’un des nôtres',
    fees: 'Droits d’entrée au parc national de Mikumi (non-résidents)',
    nights: (n) => `${nuits(n)} à Camp Lilac en tente de luxe ou en cabine`,
    campOutside: 'Le camp est juste à l’extérieur du parc, près de l’entrée principale',
    reception: 'Réception ouverte jour et nuit',
    wifi: 'Wi-Fi au restaurant',
    dayMeals: (d, m) => `Jour ${d} : ${m.charAt(0).toLowerCase()}${m.slice(1)}`,
    taxes: 'Toutes les taxes et la TVA',
  },
  drives: {
    '1-day-mikumi-safari': ['Game drive du matin sur la plaine de Mkata', 'Game drive de l’après-midi vers les mares aux hippopotames et les points d’eau, jusqu’à 16 h 30 environ'],
    '2-day-mikumi-safari': ['Jour 1 : game drive en fin de matinée, jusque dans l’après-midi', 'Jour 1 : game drive de l’après-midi au soir', 'Jour 2 : game drive tôt le matin, jusqu’en début d’après-midi'],
    '3-day-mikumi-safari': ['Jour 1 : game drive à travers la plaine jusqu’aux mares aux hippopotames, jusqu’au coucher du soleil', 'Jour 2 : journée entière de game drive sur la plaine de Mkata, jusqu’au coucher du soleil', 'Jour 3 : une dernière traversée du parc sur le chemin du retour', 'Une visite d’un boma massaï ou d’un village le jour 2 à la place d’une partie du game drive, si vous le souhaitez'],
    '4-day-mikumi-udzungwa-safari': ['Jour 1 : visite d’un boma massaï près du parc', 'Jour 2 : journée entière de game drive à Mikumi, de 6 h 30 au coucher du soleil', 'Jour 3 : entrée au parc national des monts Udzungwa', 'Jour 3 : randonnée guidée par un ranger jusqu’à la cascade de Sanje', 'Jour 4 : le matin, retour à travers le parc national de Mikumi'],
  },
  dayAlts: {
    'elephants-walk': 'Une famille d’éléphants marchant en file',
    'safari-hero': 'Un 4×4 de safari de Camp Lilac avec des voyageurs au milieu des zèbres',
    'lions-tree': 'Des lions endormis sous un arbre à Mikumi',
    'jeep-giraffes': 'Un 4×4 de safari avec des girafes et des impalas',
    'elephants-storm': 'Des éléphants dans l’herbe verte sous un ciel d’orage à Mikumi',
    'own-giraffes': 'Des girafes sous un ciel bleu, vues lors d’un safari de Camp Lilac',
    'road-sunset': 'Coucher de soleil sur la route qui traverse le parc national de Mikumi',
    'sanje-waterfall': 'La cascade de Sanje dévalant les falaises des monts Udzungwa',
    'own-giraffe': 'Une girafe sur la plaine verte, vue lors d’un safari de Camp Lilac',
  },
  vg: {
    h2: 'Nos propres 4×4, <em>et nos propres guides</em>',
    vh: 'Un 4×4 privé à toit ouvrant',
    vp: 'Un 4×4 de safari à toit ouvrant, rien que pour votre groupe. Personne d’autre ne monte à bord : la journée suit votre rythme.',
    gh: 'L’un de nos guides',
    gp1: 'Nous ne vous confions pas à un prestataire extérieur. Camp Lilac a ses propres chauffeurs-guides anglophones, et l’un d’eux vous accompagne à chaque game drive.',
    gp2: 'Nous adaptons les horaires à votre train ou à votre vol, et à la saison.',
  },
  daysKicker: (n) => (n === 1 ? 'Votre journée' : `Vos ${num[n].toLowerCase()} jours`),
  daysH2: 'Le programme, <em>jour par jour</em>',
  daysLede: 'Nous adaptons les horaires à votre train ou à votre vol, et à la saison. Les dates sont libres : dites-nous quand vous voulez venir.',
  fullDayTitle: 'Une journée entière dans le parc national de Mikumi',
  mDay: 'La journée',
  mMeals: 'Repas',
  mNight: 'Nuit',
  getKicker: 'Comment venir',
  getH2: 'De Dar es Salaam ou de Zanzibar <em>à Mikumi</em>',
  getTags: ['Recommandé', 'Depuis Zanzibar', 'Depuis Zanzibar', 'Par la route'],
  getNote: 'Nous organisons tout le trajet : billets, prises en charge, ferries et vols. Dites-nous simplement comment vous souhaitez voyager.',
  bookH2: 'Réserver est simple, <em>demander ne coûte rien</em>',
  step3: { t: 'Un acompte réserve vos dates', d: 'Il se règle en ligne par carte, via un lien de paiement sécurisé que nous vous envoyons. Au camp, nous acceptons les espèces et les cartes.' },
  step4: { t: 'Nous organisons le trajet', d: 'Billets de train, prises en charge, ferries et vols : dites-nous comment vous voulez voyager et nous nous en occupons.' },
  routeOpts: ['En train depuis Dar es Salaam', 'En ferry depuis Zanzibar', 'En avion depuis Zanzibar (en sus)', 'Nous sommes déjà sur la route', 'Je ne sais pas encore'],
  tiersH: 'Prix par personne, selon la taille du groupe',
  tiersNote: 'Le 4×4 et le guide sont privés pour votre groupe, quelle que soit sa taille.',
  tiersNote7: 'Sept personnes ou plus : demandez-nous le prix.',
  guests: (n, more) => (n === 1 ? '1 personne' : `${n} personnes${more ? ' ou plus' : ''}`),
  each: (n, more, p) => `${n} personnes${more ? ' ou plus' : ''} : ${p} par personne`,
  faq: {
    inclQ: 'Que comprend le prix ?',
    inclA: (M, group, list) => `${M} par personne${group ? ' pour deux personnes (moins par personne pour les groupes plus grands)' : ', à partir de deux personnes voyageant ensemble,'} comprennent : ${list}.`,
    exclQ: 'Qu’est-ce qui n’est pas compris ?',
    groupQ: 'Combien cela coûte-t-il par personne pour notre groupe ?',
    groupA: (M, line, solo) => `À deux, c’est ${M} par personne. Pour les groupes plus grands : ${line}. Une personne voyageant seule paie ${solo}. Le véhicule et le guide sont privés pour votre groupe, quelle que soit sa taille.`,
    soloQ: 'Combien cela coûte-t-il pour une personne seule ?',
    soloA: (solo, M) => `${solo} pour une personne voyageant seule, et ${M} par personne à partir de deux personnes. Le véhicule et le guide sont privés pour votre groupe dans les deux cas.`,
    waysQ: 'Y a-t-il plusieurs façons de faire ce safari ?',
    getQ: 'Comment se rend-on à Mikumi ?',
    getA: 'Chaque safari peut commencer à Dar es Salaam ou à Zanzibar. Le moyen confortable le plus rapide est le train SGR de Dar es Salaam à Morogoro (environ 1,5 heure), puis notre transfert de 2 heures jusqu’au camp. Depuis Zanzibar, on ajoute le ferry du matin ou un court vol vers Dar es Salaam. Nous organisons tout le trajet.',
    sleepQ: 'Où dort-on ?',
    sleepA: 'À Camp Lilac, en tente de luxe ou en cabine, juste à l’extérieur du parc.',
    kidsQ: 'Les enfants peuvent-ils venir ?',
    kidsA: 'Oui. Les enfants de moins de 2 ans ne peuvent pas participer aux game drives. Indiquez-nous les âges dans votre demande et nous vous envoyons le prix.',
    bookQ: 'Comment se passe la réservation ?',
    bookA: 'Demander ne coûte rien. Nous répondons sous 4 heures dans la journée, en anglais, avec les disponibilités et un seul prix total. Un acompte, réglé par un lien de paiement sécurisé, confirme ensuite votre réservation.',
    luxQ: 'Existe-t-il une version plus luxueuse ?',
    luxA: 'Oui : le Safari de luxe à Mikumi, 3 jours, à {price} par personne à partir de deux personnes, tout compris. Vous le trouverez sur la page des safaris.',
  },
  links: { h: 'À voir aussi :', lux: 'Safari de luxe à Mikumi, 3 jours', dar: 'Safari depuis Dar es Salaam', zan: 'Safari depuis Zanzibar', train: 'Guide du train SGR', getting: 'Toutes les façons de venir' },
  endH2: (n) => `${jours(n).charAt(0).toUpperCase()}${jours(n).slice(1)} à Mikumi. <em>Un 4×4 et un guide rien que pour vous.</em>`,
  barRest: (n) => `${jours(n)} · 4×4 privé`,
  barMin: '2 personnes ou plus',
  barMinGroup: (p) => `${p} par personne à quatre`,
  unit: 'par personne, droits d’entrée compris',
  unitGroup: 'par personne pour deux personnes, droits d’entrée compris',
  touristType: 'Safari animalier, familles, couples',
  waText: (name, M) => `Bonjour Camp Lilac, je suis intéressé(e) par le ${name} à partir de ${M} par personne ({ad}). Nos dates : `,
};

// French has no shared list of travel options, so the four used here are written out (same facts as travelOptions in safaris.ts).
const travelFr = [
  { title: 'Depuis Dar es Salaam en train SGR', text: 'Train du matin pour Morogoro (1,5 heure). Notre chauffeur vous attend sur le quai et vous conduit en 2 heures à Mikumi : environ 3,5 heures en tout.' },
  { title: 'Depuis Zanzibar en ferry', text: 'Ferry rapide de Stone Town à Dar es Salaam (environ 2 heures). Nous vous accueillons au terminal des ferries et vous emmenons ensuite en train ou en voiture.' },
  { title: 'Depuis Zanzibar en avion', text: 'Un court vol vers Dar es Salaam, puis le train ou la voiture avec nous, ou un petit avion directement jusqu’à la piste de Mikumi. Les vols coûtent US$160–200 par personne et par trajet, selon le jour et la compagnie. Non compris ; nous les réservons pour vous.' },
  { title: 'Déjà sur la route', text: 'Vous arrivez de Morogoro, d’Iringa, de Ruaha ou en bus ? Nous venons vous chercher à votre hôtel, à la gare de Morogoro ou à Mikumi-ville. Les voyageurs en voiture sont aussi les bienvenus.' },
];

export function safariLandingFr(s: Safari): LpText {
  const path = lf(`/safaris/${s.slug}`);
  return buildSafariLanding({
    s,
    w: frSafari(s),
    ui: safariUiFr,
    base: frLanding(),
    path,
    href: lf,
    nameOf: (o) => frSafari(o).name,
    travel: travelFr,
    luxPrice: `${LX_PRICE_EUR} €`,
  });
}
