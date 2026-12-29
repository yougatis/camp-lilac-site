// Languages of the website and the URL of every translated page.
// The layout (Base.astro) uses this for the language switcher, the hreflang tags and the translated nav/footer.
// English-only pages (untranslated blog posts, the payment pages…) have no entry: switching language there goes to that language's home page.

export const langs = ['en', 'it', 'fr', 'de', 'es', 'ru'] as const;
export type Lang = (typeof langs)[number];

export const langNames: Record<Lang, string> = { en: 'English', it: 'Italiano', fr: 'Français', de: 'Deutsch', es: 'Español', ru: 'Русский' };

// One row per page: the English path, then the path of each translation.
const pages: Record<Lang, string>[] = [
  { en: '/', it: '/it', fr: '/fr', de: '/de', es: '/es', ru: '/ru' },
  { en: '/rooms', it: '/it/tende-e-cabin', fr: '/fr/tentes-et-cabines', de: '/de/zelte-und-cabins', es: '/es/tiendas-y-cabanas', ru: '/ru/palatki-i-domiki' },
  { en: '/safaris', it: '/it/safari-mikumi', fr: '/fr/safaris-mikumi', de: '/de/mikumi-safaris', es: '/es/safaris-mikumi', ru: '/ru/safari-mikumi' },
  { en: '/rates', it: '/it/prezzi', fr: '/fr/tarifs', de: '/de/preise', es: '/es/precios', ru: '/ru/ceny' },
  { en: '/getting-here', it: '/it/come-arrivare', fr: '/fr/comment-venir', de: '/de/anreise', es: '/es/como-llegar', ru: '/ru/kak-dobratsya' },
  { en: '/contact', it: '/it/contatti', fr: '/fr/contact', de: '/de/kontakt', es: '/es/contacto', ru: '/ru/kontakty' },
  { en: '/faq', it: '/it/domande', fr: '/fr/questions', de: '/de/fragen', es: '/es/preguntas', ru: '/ru/voprosy' },
  { en: '/book', it: '/it/prenota', fr: '/fr/reserver', de: '/de/buchen', es: '/es/reservar', ru: '/ru/bronirovanie' },
  { en: '/thank-you', it: '/it/grazie', fr: '/fr/merci', de: '/de/danke', es: '/es/gracias', ru: '/ru/spasibo' },
  { en: '/restaurant', it: '/it/ristorante', fr: '/fr/restaurant', de: '/de/restaurant', es: '/es/restaurante', ru: '/ru/restoran' },
  { en: '/about', it: '/it/chi-siamo', fr: '/fr/a-propos', de: '/de/ueber-uns', es: '/es/sobre-nosotros', ru: '/ru/o-nas' },
  { en: '/safari-from-zanzibar', it: '/it/safari-da-zanzibar', fr: '/fr/safari-depuis-zanzibar', de: '/de/safari-ab-sansibar', es: '/es/safari-desde-zanzibar', ru: '/ru/safari-s-zanzibara' },
  { en: '/safari-from-dar-es-salaam', it: '/it/safari-da-dar-es-salaam', fr: '/fr/safari-depuis-dar-es-salaam', de: '/de/safari-ab-dar-es-salaam', es: '/es/safari-desde-dar-es-salaam', ru: '/ru/safari-iz-dar-es-salama' },
  { en: '/luxury-safari', it: '/it/safari-di-lusso', fr: '/fr/safari-de-luxe', de: '/de/luxus-safari', es: '/es/safari-de-lujo', ru: '/ru/safari-lyuks' },
  { en: '/mikumi-national-park', it: '/it/parco-nazionale-mikumi', fr: '/fr/parc-national-mikumi', de: '/de/mikumi-nationalpark', es: '/es/parque-nacional-mikumi', ru: '/ru/nacionalnyj-park-mikumi' },
  { en: '/where-to-stay-in-mikumi', it: '/it/dove-dormire-a-mikumi', fr: '/fr/ou-dormir-a-mikumi', de: '/de/unterkuenfte-in-mikumi', es: '/es/donde-dormir-en-mikumi', ru: '/ru/gde-ostanovitsya-v-mikumi' },
  // The deals page: dated safari deals while they run, the "book direct" benefits otherwise (src/components/OffersPage.astro).
  { en: '/offers', it: '/it/offerte', fr: '/fr/offres', de: '/de/angebote', es: '/es/ofertas', ru: '/ru/predlozheniya' },
  { en: '/privacy', it: '/it/privacy', fr: '/fr/confidentialite', de: '/de/datenschutz', es: '/es/privacidad', ru: '/ru/konfidencialnost' },
  // Blog: the list and every translated post (src/content/blog/<lang>/<slug>.md). An English post without a row stays English-only.
  { en: '/blog', it: '/it/blog', fr: '/fr/blog', de: '/de/blog', es: '/es/blog', ru: '/ru/blog' },
  { en: '/blog/best-time-to-visit-mikumi', it: '/it/blog/periodo-migliore-per-visitare-mikumi', fr: '/fr/blog/meilleure-periode-pour-visiter-mikumi', de: '/de/blog/beste-reisezeit-fuer-mikumi', es: '/es/blog/mejor-epoca-para-visitar-mikumi', ru: '/ru/blog/luchshee-vremya-dlya-poezdki-v-mikumi' },
  { en: '/blog/dar-es-salaam-to-mikumi-by-sgr-train', it: '/it/blog/da-dar-es-salaam-a-mikumi-in-treno-sgr', fr: '/fr/blog/de-dar-es-salaam-a-mikumi-en-train-sgr', de: '/de/blog/mit-dem-sgr-zug-von-dar-es-salaam-nach-mikumi', es: '/es/blog/de-dar-es-salaam-a-mikumi-en-tren-sgr', ru: '/ru/blog/iz-dar-es-salama-v-mikumi-na-poezde-sgr' },
  { en: '/blog/mikumi-safari-cost', it: '/it/blog/quanto-costa-un-safari-a-mikumi', fr: '/fr/blog/combien-coute-un-safari-a-mikumi', de: '/de/blog/was-kostet-eine-mikumi-safari', es: '/es/blog/cuanto-cuesta-un-safari-en-mikumi', ru: '/ru/blog/skolko-stoit-safari-v-mikumi' },
  { en: '/blog/mikumi-vs-selous-nyerere', it: '/it/blog/mikumi-o-selous-nyerere', fr: '/fr/blog/mikumi-ou-selous-nyerere', de: '/de/blog/mikumi-oder-selous-nyerere', es: '/es/blog/mikumi-o-selous-nyerere', ru: '/ru/blog/mikumi-ili-selous-nyerere' },
  { en: '/blog/southern-tanzania-safari-circuit', it: '/it/blog/safari-nel-sud-della-tanzania', fr: '/fr/blog/safari-dans-le-sud-de-la-tanzanie', de: '/de/blog/safari-im-sueden-tansanias', es: '/es/blog/safari-en-el-sur-de-tanzania', ru: '/ru/blog/safari-na-yuge-tanzanii' },
  { en: '/blog/a-day-on-safari-at-camp-lilac', it: '/it/blog/una-giornata-di-safari-a-camp-lilac', fr: '/fr/blog/une-journee-de-safari-au-camp-lilac', de: '/de/blog/ein-safaritag-im-camp-lilac', es: '/es/blog/un-dia-de-safari-en-camp-lilac', ru: '/ru/blog/den-na-safari-v-camp-lilac' },
  { en: '/blog/safari-on-a-dar-es-salaam-stopover', it: '/it/blog/safari-durante-uno-scalo-a-dar-es-salaam', fr: '/fr/blog/safari-pendant-une-escale-a-dar-es-salaam', de: '/de/blog/safari-bei-einem-stopover-in-daressalam', es: '/es/blog/safari-en-una-escala-en-dar-es-salaam', ru: '/ru/blog/safari-vo-vremya-ostanovki-v-dar-es-salame' },
  { en: '/blog/driving-from-dar-es-salaam-to-mikumi', it: '/it/blog/in-auto-da-dar-es-salaam-a-mikumi', fr: '/fr/blog/en-voiture-de-dar-es-salaam-a-mikumi', de: '/de/blog/mit-dem-auto-von-dar-es-salaam-nach-mikumi', es: '/es/blog/en-coche-de-dar-es-salaam-a-mikumi', ru: '/ru/blog/na-mashine-iz-dar-es-salama-v-mikumi' },
  { en: '/blog/lodge-or-tented-camp-inside-or-outside-mikumi', it: '/it/blog/lodge-o-campo-tendato-dentro-o-fuori-dal-parco', fr: '/fr/blog/lodge-ou-camp-de-tentes-dans-ou-hors-du-parc', de: '/de/blog/lodge-oder-zeltcamp-im-oder-ausserhalb-des-parks', es: '/es/blog/lodge-o-campamento-de-tiendas-dentro-o-fuera-del-parque', ru: '/ru/blog/lodzh-ili-palatochnyj-lager-v-parke-ili-ryadom' },
  { en: '/blog/things-to-do-in-mikumi', it: '/it/blog/cosa-fare-a-mikumi', fr: '/fr/blog/que-faire-a-mikumi', de: '/de/blog/aktivitaeten-in-mikumi', es: '/es/blog/que-hacer-en-mikumi', ru: '/ru/blog/chem-zanyatsya-v-mikumi' },
  { en: '/blog/is-mikumi-safe', it: '/it/blog/mikumi-e-sicuro', fr: '/fr/blog/mikumi-est-il-sur', de: '/de/blog/ist-mikumi-sicher', es: '/es/blog/es-seguro-mikumi', ru: '/ru/blog/bezopasno-li-v-mikumi' },
  { en: '/blog/what-to-pack-for-a-mikumi-safari', it: '/it/blog/cosa-mettere-in-valigia-per-un-safari-a-mikumi', fr: '/fr/blog/que-mettre-dans-sa-valise-pour-un-safari-a-mikumi', de: '/de/blog/packliste-fuer-eine-mikumi-safari', es: '/es/blog/que-llevar-a-un-safari-en-mikumi', ru: '/ru/blog/chto-vzyat-na-safari-v-mikumi' },
  { en: '/blog/honeymoon-safari-and-zanzibar', it: '/it/blog/luna-di-miele-safari-e-zanzibar', fr: '/fr/blog/lune-de-miel-safari-et-zanzibar', de: '/de/blog/flitterwochen-safari-und-sansibar', es: '/es/blog/luna-de-miel-safari-y-zanzibar', ru: '/ru/blog/medovyj-mesyac-safari-i-zanzibar' },
  { en: '/blog/safari-with-children-mikumi', it: '/it/blog/safari-con-bambini-mikumi', fr: '/fr/blog/safari-avec-enfants-mikumi', de: '/de/blog/safari-mit-kindern-mikumi', es: '/es/blog/safari-con-ninos-mikumi', ru: '/ru/blog/safari-s-detmi-mikumi' },
  { en: '/blog/safari-from-zanzibar-which-park', it: '/it/blog/safari-da-zanzibar-quale-parco', fr: '/fr/blog/safari-depuis-zanzibar-quel-parc', de: '/de/blog/safari-ab-sansibar-welcher-park', es: '/es/blog/safari-desde-zanzibar-que-parque', ru: '/ru/blog/safari-s-zanzibara-kakoj-park-vybrat' },
  { en: '/blog/zanzibar-and-safari-7-and-10-day-plans', it: '/it/blog/zanzibar-e-safari-7-e-10-giorni', fr: '/fr/blog/zanzibar-et-safari-7-et-10-jours', de: '/de/blog/sansibar-und-safari-7-und-10-tage', es: '/es/blog/zanzibar-y-safari-7-y-10-dias', ru: '/ru/blog/zanzibar-i-safari-7-i-10-dnej' },
  { en: '/blog/mikumi-green-season', it: '/it/blog/mikumi-nella-stagione-verde', fr: '/fr/blog/mikumi-en-saison-verte', de: '/de/blog/mikumi-in-der-gruenen-saison', es: '/es/blog/mikumi-en-temporada-verde', ru: '/ru/blog/mikumi-v-zelenyj-sezon' },
  { en: '/blog/sgr-train-tanzania-guide', it: '/it/blog/treno-sgr-tanzania', fr: '/fr/blog/train-sgr-tanzanie', de: '/de/blog/sgr-zug-tansania', es: '/es/blog/tren-sgr-tanzania', ru: '/ru/blog/poezd-sgr-tanzaniya' },
  { en: '/blog/udzungwa-sanje-waterfall-hike', it: '/it/blog/monti-udzungwa-e-cascata-di-sanje', fr: '/fr/blog/monts-udzungwa-et-cascade-de-sanje', de: '/de/blog/udzungwa-berge-und-sanje-wasserfall', es: '/es/blog/montes-udzungwa-y-cascada-de-sanje', ru: '/ru/blog/gory-udzungva-i-vodopad-sanzhe' },
  { en: '/blog/how-many-days-in-mikumi', it: '/it/blog/quanti-giorni-servono-a-mikumi', fr: '/fr/blog/combien-de-jours-a-mikumi', de: '/de/blog/wie-viele-tage-fuer-mikumi', es: '/es/blog/cuantos-dias-en-mikumi', ru: '/ru/blog/skolko-dnej-nuzhno-na-mikumi' },
  { en: '/blog/mikumi-safari-animals', it: '/it/blog/animali-del-parco-nazionale-di-mikumi', fr: '/fr/blog/animaux-du-parc-national-de-mikumi', de: '/de/blog/tiere-im-mikumi-nationalpark', es: '/es/blog/animales-del-parque-nacional-de-mikumi', ru: '/ru/blog/zhivotnye-nacionalnogo-parka-mikumi' },
  { en: '/blog/safari-from-dar-es-salaam-weekend-parks', it: '/it/blog/safari-da-dar-es-salaam-parchi-per-un-weekend', fr: '/fr/blog/safari-depuis-dar-es-salaam-parcs-pour-un-week-end', de: '/de/blog/safari-ab-dar-es-salaam-parks-fuers-wochenende', es: '/es/blog/safari-desde-dar-es-salaam-parques-para-un-fin-de-semana', ru: '/ru/blog/safari-iz-dar-es-salama-parki-na-vyhodnye' },
  { en: '/blog/mikumi-vs-serengeti', it: '/it/blog/mikumi-o-serengeti', fr: '/fr/blog/mikumi-ou-serengeti', de: '/de/blog/mikumi-oder-serengeti', es: '/es/blog/mikumi-o-serengeti', ru: '/ru/blog/mikumi-ili-serengeti' },
  { en: '/blog/safari-from-zanzibar-1-2-or-3-days', it: '/it/blog/safari-da-zanzibar-1-2-o-3-giorni', fr: '/fr/blog/safari-depuis-zanzibar-1-2-ou-3-jours', de: '/de/blog/safari-ab-sansibar-1-2-oder-3-tage', es: '/es/blog/safari-desde-zanzibar-1-2-o-3-dias', ru: '/ru/blog/safari-s-zanzibara-na-1-2-ili-3-dnya' },
  { en: '/blog/zanzibar-to-mikumi', it: '/it/blog/da-zanzibar-a-mikumi', fr: '/fr/blog/de-zanzibar-a-mikumi', de: '/de/blog/von-sansibar-nach-mikumi', es: '/es/blog/de-zanzibar-a-mikumi', ru: '/ru/blog/s-zanzibara-v-mikumi' },
  { en: '/blog/is-mikumi-national-park-worth-visiting', it: '/it/blog/vale-la-pena-visitare-il-parco-nazionale-di-mikumi', fr: '/fr/blog/le-parc-national-de-mikumi-vaut-il-le-detour', de: '/de/blog/lohnt-sich-der-mikumi-nationalpark', es: '/es/blog/merece-la-pena-visitar-el-parque-nacional-de-mikumi', ru: '/ru/blog/stoit-li-ehat-v-nacionalnyj-park-mikumi' },
  { en: '/blog/mikumi-national-park-entrance-fees', it: '/it/blog/tariffe-ingresso-parco-nazionale-mikumi', fr: '/fr/blog/tarifs-entree-parc-national-mikumi', de: '/de/blog/eintrittspreise-mikumi-nationalpark', es: '/es/blog/precios-entrada-parque-nacional-mikumi', ru: '/ru/blog/stoimost-vhoda-v-nacionalnyj-park-mikumi' },
];

// Room and safari detail pages keep the English slug under the translated section path,
// e.g. /rooms/mountain-view-cabin -> /fr/tentes-et-cabines/mountain-view-cabin.
const sections: { en: string; key: string }[] = [
  { en: '/rooms/', key: '/rooms' },
  { en: '/safaris/', key: '/safaris' },
];

const rowOf = (path: string): Record<Lang, string> | undefined => pages.find((r) => langs.some((l) => r[l] === path));

/** The language a clean path belongs to. */
export function langOf(path: string): Lang {
  const m = path.match(/^\/(it|fr|de|es|ru)(\/|$)/);
  return (m ? m[1] : 'en') as Lang;
}

/** Every language version of a clean path, or null if the page exists only in English. */
export function versionsOf(path: string): Record<Lang, string> | null {
  const row = rowOf(path);
  if (row) return row;
  for (const s of sections) {
    const base = pages.find((r) => r.en === s.key)!;
    for (const l of langs) {
      const prefix = (l === 'en' ? s.en : base[l] + '/');
      if (path.startsWith(prefix) && path.length > prefix.length) {
        const slug = path.slice(prefix.length);
        if (slug.includes('/')) return null;
        return Object.fromEntries(langs.map((x) => [x, x === 'en' ? s.en + slug : base[x] + '/' + slug])) as Record<Lang, string>;
      }
    }
  }
  return null;
}

/** The URL of an English path in another language; falls back to the English page when it isn't translated. */
export function localize(enPath: string, lang: Lang): string {
  if (lang === 'en') return enPath;
  const v = versionsOf(enPath);
  return v ? v[lang] : enPath;
}

/** Marker after a link to a page that exists only in English, per language. */
export const enMark: Record<Lang, string> = { en: '', it: ' (in inglese)', fr: ' (en anglais)', de: ' (auf Englisch)', es: ' (en inglés)', ru: ' (на английском)' };

/** The "(in English)" marker for a link to an English path from a `lang` page: empty once that page is translated. */
export function enTag(enPath: string, lang: Lang): string {
  const p = enPath.replace(/[?#].*$/, '') || '/';
  return lang !== 'en' && localize(p, lang) === p ? enMark[lang] : '';
}

// Text of the shared header and footer.
export const ui: Record<Lang, {
  nav: { stay: string; safaris: string; rates: string; mikumi: string; gettingHere: string; contact: string };
  cta: string; reviews: string; skip: string; menu: string; whatsappAria: string; language: string;
  footerTagline: string; footerStay: string; footerMikumi: string; footerContact: string; footerReviews: string; footerLangs: string;
  links: { rooms: string; rates: string; restaurant: string; about: string; book: string; faq: string; safaris: string; fromDar: string; fromZanzibar: string; park: string; whereToStay: string; gettingHere: string; blog: string; offers: string; direct: string };
  checkIn: string; checkOut: string; englishOnly: string;
}> = {
  en: {
    nav: { stay: 'Stay', safaris: 'Safaris', rates: 'Rates', mikumi: 'Mikumi', gettingHere: 'Getting here', contact: 'Contact' },
    cta: 'Plan my stay', reviews: 'reviews', skip: 'Skip to content', menu: 'Menu', whatsappAria: 'WhatsApp us', language: 'Language',
    footerTagline: 'Luxury tented safari camp just outside Mikumi National Park, Morogoro Region, Tanzania.',
    footerStay: 'Stay', footerMikumi: 'Mikumi', footerContact: 'Contact', footerReviews: 'Reviews', footerLangs: 'Languages',
    links: { rooms: 'Tents & cabins', rates: 'Rates', restaurant: 'Restaurant & bar', about: 'About the camp', book: 'Check availability', faq: 'Questions', safaris: 'Safari packages', fromDar: 'Safari from Dar es Salaam', fromZanzibar: 'Safari from Zanzibar', park: 'Mikumi National Park guide', whereToStay: 'Where to stay in Mikumi', gettingHere: 'Getting here', blog: 'Blog', offers: 'Safari deals', direct: 'Book direct benefits' },
    checkIn: 'Check-in', checkOut: 'Check-out', englishOnly: '',
  },
  it: {
    nav: { stay: 'Soggiorno', safaris: 'Safari', rates: 'Prezzi', mikumi: 'Mikumi', gettingHere: 'Come arrivare', contact: 'Contatti' },
    cta: 'Prenota', reviews: 'recensioni', skip: 'Vai al contenuto', menu: 'Menu', whatsappAria: 'Scriveteci su WhatsApp', language: 'Lingua',
    footerTagline: 'Campo tendato di lusso appena fuori dal Parco Nazionale di Mikumi, regione di Morogoro, Tanzania.',
    footerStay: 'Soggiorno', footerMikumi: 'Mikumi', footerContact: 'Contatti', footerReviews: 'Recensioni', footerLangs: 'Lingue',
    links: { rooms: 'Tende di lusso e cabin', rates: 'Prezzi', restaurant: 'Ristorante e bar', about: 'Chi siamo', book: 'Verifica disponibilità', faq: 'Domande frequenti', safaris: 'Pacchetti safari', fromDar: 'Safari da Dar es Salaam', fromZanzibar: 'Safari da Zanzibar', park: 'Guida al parco', whereToStay: 'Dove dormire a Mikumi', gettingHere: 'Come arrivare', blog: 'Blog', offers: 'Offerte safari', direct: 'Vantaggi della prenotazione diretta' },
    checkIn: 'Check-in', checkOut: 'Check-out', englishOnly: 'Questa pagina è disponibile solo in inglese.',
  },
  fr: {
    nav: { stay: 'Séjourner', safaris: 'Safaris', rates: 'Tarifs', mikumi: 'Mikumi', gettingHere: 'Venir', contact: 'Contact' },
    cta: 'Réserver', reviews: 'avis', skip: 'Aller au contenu', menu: 'Menu', whatsappAria: 'Écrivez-nous sur WhatsApp', language: 'Langue',
    footerTagline: 'Camp de tentes de luxe juste à l’extérieur du parc national de Mikumi, région de Morogoro, Tanzanie.',
    footerStay: 'Séjourner', footerMikumi: 'Mikumi', footerContact: 'Contact', footerReviews: 'Avis', footerLangs: 'Langues',
    links: { rooms: 'Tentes de luxe et cabines', rates: 'Tarifs', restaurant: 'Restaurant et bar', about: 'Le camp', book: 'Disponibilités', faq: 'Questions fréquentes', safaris: 'Formules safari', fromDar: 'Safari depuis Dar es Salaam', fromZanzibar: 'Safari depuis Zanzibar', park: 'Guide du parc', whereToStay: 'Où dormir à Mikumi', gettingHere: 'Comment venir', blog: 'Blog', offers: 'Offres safari', direct: 'Avantages de la réservation directe' },
    checkIn: 'Arrivée', checkOut: 'Départ', englishOnly: 'Cette page n’existe qu’en anglais.',
  },
  de: {
    nav: { stay: 'Unterkunft', safaris: 'Safaris', rates: 'Preise', mikumi: 'Mikumi', gettingHere: 'Anreise', contact: 'Kontakt' },
    cta: 'Anfragen', reviews: 'Bewertungen', skip: 'Zum Inhalt', menu: 'Menü', whatsappAria: 'Schreiben Sie uns auf WhatsApp', language: 'Sprache',
    footerTagline: 'Luxus-Zeltcamp knapp außerhalb des Mikumi-Nationalparks, Region Morogoro, Tansania.',
    footerStay: 'Unterkunft', footerMikumi: 'Mikumi', footerContact: 'Kontakt', footerReviews: 'Bewertungen', footerLangs: 'Sprachen',
    links: { rooms: 'Luxuszelte und Cabins', rates: 'Preise', restaurant: 'Restaurant und Bar', about: 'Über uns', book: 'Verfügbarkeit anfragen', faq: 'Häufige Fragen', safaris: 'Safari-Pakete', fromDar: 'Safari ab Dar es Salaam', fromZanzibar: 'Safari von Sansibar', park: 'Parkführer', whereToStay: 'Unterkünfte in Mikumi', gettingHere: 'Anreise', blog: 'Blog', offers: 'Safari-Angebote', direct: 'Vorteile der Direktbuchung' },
    checkIn: 'Check-in', checkOut: 'Check-out', englishOnly: 'Diese Seite gibt es nur auf Englisch.',
  },
  es: {
    nav: { stay: 'Estancia', safaris: 'Safaris', rates: 'Precios', mikumi: 'Mikumi', gettingHere: 'Cómo llegar', contact: 'Contacto' },
    cta: 'Reservar', reviews: 'opiniones', skip: 'Ir al contenido', menu: 'Menú', whatsappAria: 'Escríbanos por WhatsApp', language: 'Idioma',
    footerTagline: 'Campamento de tiendas de lujo justo fuera del Parque Nacional de Mikumi, región de Morogoro, Tanzania.',
    footerStay: 'Alojamiento', footerMikumi: 'Mikumi', footerContact: 'Contacto', footerReviews: 'Opiniones', footerLangs: 'Idiomas',
    links: { rooms: 'Tiendas de lujo y cabañas', rates: 'Precios', restaurant: 'Restaurante y bar', about: 'Sobre nosotros', book: 'Consultar disponibilidad', faq: 'Preguntas frecuentes', safaris: 'Paquetes de safari', fromDar: 'Safari desde Dar es Salaam', fromZanzibar: 'Safari desde Zanzíbar', park: 'Guía del parque', whereToStay: 'Dónde dormir en Mikumi', gettingHere: 'Cómo llegar', blog: 'Blog', offers: 'Ofertas de safari', direct: 'Ventajas de reservar directamente' },
    checkIn: 'Entrada', checkOut: 'Salida', englishOnly: 'Esta página solo está disponible en inglés.',
  },
  ru: {
    nav: { stay: 'Проживание', safaris: 'Сафари', rates: 'Цены', mikumi: 'Микуми', gettingHere: 'Как добраться', contact: 'Контакты' },
    cta: 'Забронировать', reviews: 'отзыва', skip: 'Перейти к содержанию', menu: 'Меню', whatsappAria: 'Написать нам в WhatsApp', language: 'Язык',
    footerTagline: 'Палаточный сафари-лагерь класса люкс у границы национального парка Микуми, регион Морогоро, Танзания.',
    footerStay: 'Проживание', footerMikumi: 'Микуми', footerContact: 'Контакты', footerReviews: 'Отзывы', footerLangs: 'Языки',
    links: { rooms: 'Палатки люкс и домики', rates: 'Цены', restaurant: 'Ресторан и бар', about: 'О лагере', book: 'Узнать о наличии мест', faq: 'Вопросы и ответы', safaris: 'Сафари-программы', fromDar: 'Сафари из Дар-эс-Салама', fromZanzibar: 'Сафари с Занзибара', park: 'Путеводитель по парку', whereToStay: 'Где остановиться в Микуми', gettingHere: 'Как добраться', blog: 'Блог', offers: 'Предложения на сафари', direct: 'Преимущества прямого бронирования' },
    checkIn: 'Заезд', checkOut: 'Выезд', englishOnly: 'Эта страница доступна только на английском языке.',
  },
};
