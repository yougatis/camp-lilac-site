// Labels of the translated blog pages (list and post), by language. English uses src/pages/blog/*.astro.
// Translated posts are src/content/blog/<lang>/<slug>.md; each one is registered against its English post in src/data/i18n.ts.
import type { Lang } from './i18n';

export interface BlogUi {
  locale: string;
  home: string;
  blog: string;
  published: string;
  updated: string;
  by: string;
  authorName: string;
  owner: string;
  jobTitle: string;
  related: string;
  stayH: string;
  stayP: string;
  lRooms: string;
  lSafaris: string;
  lZanzibar: string;
  lPark: string;
  cta: string;
  read: string;
  indexTitle: string;
  indexDescription: string;
  indexH1: string;
  indexLead: string;
}

export const blogUi: Record<Exclude<Lang, 'en'>, BlogUi> = {
  it: {
    locale: 'it-IT', home: 'Home', blog: 'Blog', published: 'Pubblicato il', updated: 'aggiornato il', by: 'di',
    authorName: 'Gatis Melbārdis', owner: 'proprietario di Camp Lilac', jobTitle: 'Proprietario, Camp Lilac Mikumi',
    related: 'Da leggere anche', stayH: 'Soggiornare a Camp Lilac',
    stayP: 'Tende di lusso e cabin appena fuori dal Parco Nazionale di Mikumi, a pochi minuti dall’ingresso, con le nostre guide.',
    lRooms: 'Tende di lusso e cabin', lSafaris: 'Pacchetti safari', lZanzibar: 'Safari da Zanzibar', lPark: 'Guida a Mikumi',
    cta: 'Verifica disponibilità', read: 'Leggi l’articolo',
    indexTitle: 'Blog su Mikumi: organizzare il safari, fauna e consigli | Camp Lilac',
    indexDescription: 'Articoli pratici sul Parco Nazionale di Mikumi scritti dal team di Camp Lilac: treno SGR, periodo migliore, costi, fauna, viaggi da Dar es Salaam e Zanzibar.',
    indexH1: 'Il blog di Mikumi',
    indexLead: 'Scritto dal campo. Guide pratiche e tutto quello che vorremmo che ogni ospite sapesse prima di arrivare.',
  },
  fr: {
    locale: 'fr-FR', home: 'Accueil', blog: 'Blog', published: 'Publié le', updated: 'mis à jour le', by: 'par',
    authorName: 'Gatis Melbārdis', owner: 'propriétaire de Camp Lilac', jobTitle: 'Propriétaire, Camp Lilac Mikumi',
    related: 'À lire aussi', stayH: 'Séjourner à Camp Lilac',
    stayP: 'Des tentes de luxe et des cabines juste à l’extérieur du parc national de Mikumi, à quelques minutes de l’entrée, avec nos propres guides.',
    lRooms: 'Tentes de luxe et cabines', lSafaris: 'Formules safari', lZanzibar: 'Safari depuis Zanzibar', lPark: 'Guide de Mikumi',
    cta: 'Disponibilités', read: 'Lire l’article',
    indexTitle: 'Blog sur Mikumi : préparer son safari, faune et conseils | Camp Lilac',
    indexDescription: 'Des articles pratiques sur le parc national de Mikumi par l’équipe de Camp Lilac : train SGR, meilleure période, budget, faune, depuis Dar es Salaam et Zanzibar.',
    indexH1: 'Le blog de Mikumi',
    indexLead: 'Écrit depuis le camp. Des guides pratiques et tout ce que nous aimerions que chaque voyageur sache avant d’arriver.',
  },
  de: {
    locale: 'de-DE', home: 'Startseite', blog: 'Blog', published: 'Veröffentlicht am', updated: 'aktualisiert am', by: 'von',
    authorName: 'Gatis Melbārdis', owner: 'Inhaber von Camp Lilac', jobTitle: 'Inhaber, Camp Lilac Mikumi',
    related: 'Weiterlesen', stayH: 'Übernachten im Camp Lilac',
    stayP: 'Luxuszelte und Cabins knapp außerhalb des Mikumi-Nationalparks, wenige Minuten vom Tor, mit eigenen Guides.',
    lRooms: 'Luxuszelte und Cabins', lSafaris: 'Safari-Pakete', lZanzibar: 'Safari von Sansibar', lPark: 'Mikumi-Führer',
    cta: 'Verfügbarkeit anfragen', read: 'Artikel lesen',
    indexTitle: 'Mikumi-Blog: Safari planen, Tiere und Tipps | Camp Lilac',
    indexDescription: 'Praktische Artikel über den Mikumi-Nationalpark vom Team von Camp Lilac: SGR-Zug, beste Reisezeit, Kosten, Tiere, Reisen ab Dar es Salaam und Sansibar.',
    indexH1: 'Der Mikumi-Blog',
    indexLead: 'Aus dem Camp geschrieben. Praktische Reiseführer und alles, was jeder Gast vor der Ankunft wissen sollte.',
  },
  es: {
    locale: 'es-ES', home: 'Inicio', blog: 'Blog', published: 'Publicado el', updated: 'actualizado el', by: 'por',
    authorName: 'Gatis Melbārdis', owner: 'propietario de Camp Lilac', jobTitle: 'Propietario, Camp Lilac Mikumi',
    related: 'Más artículos', stayH: 'Alójese en Camp Lilac',
    stayP: 'Tiendas de lujo y cabañas justo fuera del Parque Nacional de Mikumi, a pocos minutos de la entrada, con nuestros propios guías.',
    lRooms: 'Tiendas de lujo y cabañas', lSafaris: 'Paquetes de safari', lZanzibar: 'Safari desde Zanzíbar', lPark: 'Guía de Mikumi',
    cta: 'Consultar disponibilidad', read: 'Leer el artículo',
    indexTitle: 'Blog de Mikumi: preparar el safari, fauna y consejos | Camp Lilac',
    indexDescription: 'Artículos prácticos sobre el Parque Nacional de Mikumi del equipo de Camp Lilac: tren SGR, mejor época, costes, fauna y viajes desde Dar es Salaam y Zanzíbar.',
    indexH1: 'El blog de Mikumi',
    indexLead: 'Escrito desde el campamento. Guías prácticas y todo lo que nos gustaría que cada huésped supiera antes de llegar.',
  },
  ru: {
    locale: 'ru-RU', home: 'Главная', blog: 'Блог', published: 'Опубликовано', updated: 'обновлено', by: 'автор:',
    authorName: 'Гатис Мелбардис', owner: 'владелец Camp Lilac', jobTitle: 'Владелец Camp Lilac Mikumi',
    related: 'Читайте также', stayH: 'Остановитесь в Camp Lilac',
    stayP: 'Палатки класса люкс и домики сразу за границей национального парка Микуми, в нескольких минутах от ворот, со своими гидами.',
    lRooms: 'Палатки люкс и домики', lSafaris: 'Сафари-программы', lZanzibar: 'Сафари с Занзибара', lPark: 'Путеводитель по Микуми',
    cta: 'Узнать о наличии мест', read: 'Читать статью',
    indexTitle: 'Блог о Микуми: как спланировать сафари, животные и советы | Camp Lilac',
    indexDescription: 'Практические статьи о национальном парке Микуми от команды Camp Lilac: поезд SGR, лучшее время, цены, животные, поездки из Дар-эс-Салама и с Занзибара.',
    indexH1: 'Блог о Микуми',
    indexLead: 'Пишем прямо из лагеря. Практические советы и всё, что, по-нашему, стоит знать каждому гостю до приезда.',
  },
};
