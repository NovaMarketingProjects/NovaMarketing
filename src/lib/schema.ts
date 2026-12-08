/**
 * lib/schema.ts
 * Generadores de JSON-LD Schema markup
 * Se usa en SchemaOrg.astro de cada página
 */

import type { GlobalSettings, BlogPost, Service, CaseStudy, AuthorSettings, StrapiImage } from './strapi';
import { getStrapiImageUrl } from './strapi';

const SITE_URL = import.meta.env.SITE_URL || 'https://novamarketing.es';

// ── Organización + Local Business ─────────────────────────
export function organizationSchema(settings: GlobalSettings) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Nova Marketing',
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: getStrapiImageUrl(settings.logo as StrapiImage) || `${SITE_URL}/og-default.jpg`,
        },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: settings.phone,
          contactType: 'customer service',
          availableLanguage: ['Spanish', 'Catalan'],
        },
        sameAs: [
          settings.socialLinks?.linkedin,
          settings.socialLinks?.instagram,
          settings.socialLinks?.twitter,
          settings.socialLinks?.facebook,
        ].filter(Boolean),
      },
      {
        '@type': 'LocalBusiness',
        '@id': `${SITE_URL}/#localbusiness`,
        name: 'Nova Marketing',
        description: settings.defaultMetaDescription || 'Agencia de marketing digital para pymes',
        url: SITE_URL,
        telephone: settings.phone,
        email: settings.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: settings.address,
          addressLocality: settings.city || 'Sabadell',
          postalCode: settings.postalCode,
          addressCountry: 'ES',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 41.543, // Sabadell
          longitude: 2.109,
        },
        areaServed: ['ES', 'Sabadell', 'Barcelona', 'Cataluña'],
        priceRange: '€€',
        openingHours: 'Mo-Fr 09:00-18:00',
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'Nova Marketing',
        inLanguage: ['es-ES', 'ca-ES'],
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
      },
    ],
  };
}

// ── Landing local de agencia (grafo completo interconectado) ──
/**
 * Servicio principal de una página de servicio, con sus tarifas.
 * Cada oferta es un precio cerrado (price) o un "desde" (minPrice); monthly marca las cuotas mensuales.
 * Los precios se publican sin IVA, como en la página.
 */
export interface MainService {
  name: string;
  serviceType: string;
  description: string;
  offers: { name: string; price: number; from?: boolean; monthly?: boolean; description?: string }[];
}

function mainServiceNode(svc: MainService, pageUrl: string, providerId: string, areaServed: string[]) {
  return {
    '@type': 'Service',
    '@id': `${pageUrl}#servicio-principal`,
    name: svc.name,
    serviceType: svc.serviceType,
    description: svc.description,
    url: pageUrl,
    provider: { '@id': providerId },
    areaServed: areaServed.map((name) => ({ '@type': 'Place', name })),
    offers: svc.offers.map((o) => ({
      '@type': 'Offer',
      name: o.name,
      ...(o.description ? { description: o.description } : {}),
      url: pageUrl,
      priceCurrency: 'EUR',
      ...(o.from ? {} : { price: o.price }),
      priceSpecification: {
        '@type': o.monthly ? 'UnitPriceSpecification' : 'PriceSpecification',
        ...(o.from ? { minPrice: o.price } : { price: o.price }),
        priceCurrency: 'EUR',
        valueAddedTaxIncluded: false,
        ...(o.monthly ? { unitCode: 'MON', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' } } : {}),
      },
    })),
  };
}

// ── Negocio local: una sede (Sabadell) y una oficina (Barcelona) ──
// Son las dos fichas de Google Business Profile. Cada página referencia la misma
// entidad con el mismo @id; lo que cambia entre páginas es el Service y su areaServed.
// El nombre debe coincidir exactamente con el de cada ficha de Google.
const LB_MAIN_ID = `${SITE_URL}/#localbusiness`;
const LB_BCN_ID = `${SITE_URL}/#localbusiness-barcelona`;

interface LocalBusinessData {
  id: string;
  name: string;
  url: { es: string; ca: string };
  street: string;
  postalCode: string;
  city: string;
  geo: { lat: number; lng: number };
  hasMap: string;
  rating: { ratingValue: string; reviewCount: string };
  areaServed: { es: string; ca: string; type: 'City' | 'AdministrativeArea' | 'Country' }[];
  department?: string;
}

const LOCAL_BUSINESSES: LocalBusinessData[] = [
  {
    id: LB_MAIN_ID,
    name: 'Nova Marketing | Agencia de marketing digital en Sabadell',
    url: { es: `${SITE_URL}/`, ca: `${SITE_URL}/ca/` },
    street: 'Carrer de Bilbao, 1',
    postalCode: '08202',
    city: 'Sabadell',
    geo: { lat: 41.5491548, lng: 2.1150707 },
    hasMap: 'https://maps.app.goo.gl/ETtzpajqEucNf22D7',
    rating: { ratingValue: '5.0', reviewCount: '16' },
    areaServed: [
      { es: 'Sabadell', ca: 'Sabadell', type: 'City' },
      { es: 'Terrassa', ca: 'Terrassa', type: 'City' },
      { es: 'Sant Cugat del Vallès', ca: 'Sant Cugat del Vallès', type: 'City' },
      { es: 'Barcelona', ca: 'Barcelona', type: 'City' },
      { es: 'Vallès Occidental', ca: 'Vallès Occidental', type: 'AdministrativeArea' },
      { es: 'Cataluña', ca: 'Catalunya', type: 'AdministrativeArea' },
      { es: 'España', ca: 'Espanya', type: 'Country' },
    ],
    department: LB_BCN_ID,
  },
  {
    id: LB_BCN_ID,
    name: 'Nova Marketing | Agencia de marketing digital en Barcelona',
    url: { es: `${SITE_URL}/agencia-de-marketing-digital-en-barcelona/`, ca: `${SITE_URL}/ca/agencia-de-marketing-digital-a-barcelona/` },
    street: 'Carrer del General Mendoza, 10',
    postalCode: '08035',
    city: 'Barcelona',
    geo: { lat: 41.4212924, lng: 2.1415525 },
    hasMap: 'https://maps.app.goo.gl/9fbB12UcK32bgjj89',
    rating: { ratingValue: '5.0', reviewCount: '12' },
    areaServed: [
      { es: 'Barcelona', ca: 'Barcelona', type: 'City' },
      { es: 'Cataluña', ca: 'Catalunya', type: 'AdministrativeArea' },
    ],
  },
];

function localBusinessNode(b: LocalBusinessData, lang: 'es' | 'ca', orgId: string, personId: string, logoId: string, sameAs: string[]) {
  const ca = lang === 'ca';
  return {
    '@type': ['LocalBusiness', 'ProfessionalService'],
    '@id': b.id,
    name: b.name,
    description: ca
      ? 'Agència de màrqueting digital per a pimes: SEO, Google Ads, Meta Ads, GEO, email màrqueting i disseny web, amb un consultor al capdavant de cada compte.'
      : 'Agencia de marketing digital para pymes: SEO, Google Ads, Meta Ads, GEO, email marketing y diseño web, con un consultor al frente de cada cuenta.',
    url: ca ? b.url.ca : b.url.es,
    image: { '@id': logoId },
    logo: { '@id': logoId },
    telephone: '+34644738270',
    email: 'sgarcia@novamarketing.es',
    priceRange: '€€',
    currenciesAccepted: 'EUR',
    paymentAccepted: ca ? 'Transferència bancària, Targeta de crèdit' : 'Transferencia bancaria, Tarjeta de crédito',
    parentOrganization: { '@id': orgId },
    founder: { '@id': personId },
    employee: { '@id': personId },
    ...(b.department ? { department: { '@id': b.department } } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.street,
      addressLocality: b.city,
      addressRegion: 'Barcelona',
      postalCode: b.postalCode,
      addressCountry: 'ES',
    },
    geo: { '@type': 'GeoCoordinates', latitude: b.geo.lat, longitude: b.geo.lng },
    hasMap: b.hasMap,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: b.rating.ratingValue,
      reviewCount: b.rating.reviewCount,
      bestRating: '5',
      worstRating: '1',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '20:00',
      },
    ],
    areaServed: b.areaServed.map(p => ({ '@type': p.type, name: ca ? p.ca : p.es })),
    knowsLanguage: ['es', 'ca', 'en'],
    sameAs,
  };
}

// Un único @graph con Organization, Person, WebSite, WebPage,
// LocalBusiness/ProfessionalService, Service[], BreadcrumbList y FAQPage.
export function localAgencySchema(opts: {
  pageUrl: string;               // URL absoluta con barra final
  lang: 'es' | 'ca';
  cityName: string;              // p.ej. "Sabadell"
  postalCode: string;            // p.ej. "08201"
  geo: { lat: number; lng: number };
  areaServed: string[];          // ciudades/comarcas servidas
  title: string;                 // <title> de la página
  description: string;           // meta description
  datePublished: string;         // ISO yyyy-mm-dd
  dateModified: string;          // ISO yyyy-mm-dd
  faqs: { question: string; answer: string }[];
  streetAddress?: string;        // dirección de la ficha de GBP
  hasMap?: string;               // URL de la ficha de Google Business Profile
  aggregateRating?: { ratingValue: string; reviewCount: string }; // datos reales de GBP
  reviews?: { author: string; date: string; body: string }[];     // reseñas literales de GBP (todas 5★)
  breadcrumbName?: string;       // nombre del segundo nivel del breadcrumb (por defecto "Agencia de marketing digital en {city}")
  mainService?: MainService;     // servicio principal de la página (páginas de servicio): Service con sus tarifas
}) {
  // streetAddress, postalCode, geo, hasMap y aggregateRating siguen llegando desde cada página,
  // pero ya no se usan: el negocio local es uno solo (ver LOCAL_BUSINESSES) y no cambia de una página a otra.
  const { pageUrl, lang, cityName, areaServed, title, description, datePublished, dateModified, faqs, breadcrumbName, mainService } = opts;
  const orgId = `${SITE_URL}/#organization`;
  const personId = `${SITE_URL}/#sergio-garcia`;
  const logoId = `${SITE_URL}/#logo`;
  const websiteId = `${SITE_URL}/#website`;
  const isHome = pageUrl === `${SITE_URL}/` || pageUrl === `${SITE_URL}/ca/`;
  // Página de ciudad: su URL termina en la ciudad (/…/sabadell/, /agencia-de-marketing-digital-en-barcelona/).
  // El resto (home, pilares, sectores) es de ámbito nacional aunque pase una ciudad por defecto.
  const cityPage = /(^|[-/])(barcelona|sabadell|sant-cugat|terrassa)\/$/.test(pageUrl);
  // Las páginas de Barcelona hablan de la oficina de Barcelona; el resto, de la sede de Sabadell.
  const lbId = cityPage && cityName === 'Barcelona' ? LB_BCN_ID : LB_MAIN_ID;
  const inLang = lang === 'ca' ? 'ca-ES' : 'es-ES';
  const t = (es: string, ca: string) => (lang === 'ca' ? ca : es);
  // Solo las páginas de ciudad llevan la ciudad en el nombre de sus servicios.
  const en = cityPage ? ` en ${cityName}` : '';
  const a = cityPage ? ` a ${cityName}` : '';

  const services = [
    { id: 'servicio-seo', type: 'Posicionamiento SEO', es: `Posicionamiento SEO${en}`, ca: `Posicionament SEO${a}` },
    { id: 'servicio-sem', type: 'SEM / Google Ads', es: `Campañas de Google Ads${en}`, ca: `Campanyes de Google Ads${a}` },
    { id: 'servicio-web', type: 'Diseño web', es: `Diseño web${en}`, ca: `Disseny web${a}` },
    { id: 'servicio-social', type: 'Redes sociales', es: `Gestión de redes sociales${en}`, ca: `Gestió de xarxes socials${a}` },
    { id: 'servicio-email', type: 'Email marketing', es: `Email marketing${en}`, ca: `Email marketing${a}` },
    { id: 'servicio-geo', type: 'GEO / AEO', es: `Visibilidad en buscadores con IA (GEO/AEO)${en}`, ca: `Visibilitat en cercadors amb IA (GEO/AEO)${a}` },
  ];

  const sameAs = [
    'https://www.linkedin.com/company/nova-marketing-pymes/',
    'https://www.instagram.com/nova_marketing_pymes/',
  ];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: 'Nova Marketing',
        url: `${SITE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          '@id': logoId,
          url: `${SITE_URL}/agencia-marketing-pymes-nova-marketing-logo.png`,
          width: 500,
          height: 500,
          caption: 'Nova Marketing',
        },
        image: { '@id': logoId },
        email: 'sgarcia@novamarketing.es',
        telephone: '+34644738270',
        foundingDate: '2023',
        founder: { '@id': personId },
        location: [{ '@id': LB_MAIN_ID }, { '@id': LB_BCN_ID }],
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+34644738270',
          email: 'sgarcia@novamarketing.es',
          contactType: 'sales',
          areaServed: 'ES',
          availableLanguage: ['es', 'ca', 'en'],
        },
        sameAs,
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: 'Sergio García López',
        alternateName: ['Sergio Galos', "Sergio Galo's"],
        url: `${SITE_URL}${lang === 'ca' ? '/ca' : ''}/sobre-mi/`,
        jobTitle: t('Consultor de Marketing Digital', 'Consultor de Marketing Digital'),
        worksFor: { '@id': orgId },
        knowsAbout: [
          'SEO técnico',
          'SEO local',
          'Google Ads',
          'Estrategia de contenidos',
          'GEO y AEO',
          'Marketing digital para PYMEs',
        ],
        sameAs: ['https://www.linkedin.com/in/sergiogarcialopez/', 'https://sergiogalos.es/'],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: `${SITE_URL}/`,
        name: 'Nova Marketing',
        inLanguage: ['es-ES', 'ca-ES'],
        publisher: { '@id': orgId },
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: title,
        description,
        inLanguage: inLang,
        datePublished,
        dateModified,
        isPartOf: { '@id': websiteId },
        about: { '@id': isHome ? orgId : lbId },
        ...(mainService ? { mainEntity: { '@id': `${pageUrl}#servicio-principal` } } : {}),
        breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
      },
      ...LOCAL_BUSINESSES.map(b => localBusinessNode(b, lang, orgId, personId, logoId, sameAs)),
      ...(mainService ? [mainServiceNode(mainService, pageUrl, lbId, areaServed)] : []),
      ...services.map(s => ({
        '@type': 'Service',
        '@id': `${pageUrl}#${s.id}`,
        name: t(s.es, s.ca),
        serviceType: s.type,
        provider: { '@id': isHome ? orgId : lbId },
        areaServed: areaServed.map(name => ({ '@type': 'Place', name })),
      })),
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: t('Inicio', 'Inici'),
            item: lang === 'ca' ? `${SITE_URL}/ca/` : `${SITE_URL}/`,
          },
          // En la home el breadcrumb solo tiene un nivel
          ...(pageUrl === `${SITE_URL}/` || pageUrl === `${SITE_URL}/ca/` ? [] : [{
            '@type': 'ListItem',
            position: 2,
            name: breadcrumbName || t(`Agencia de marketing digital en ${cityName}`, `Agència de marketing digital a ${cityName}`),
            item: pageUrl,
          }]),
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: faqs.map(faq => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
    ],
  };
}

// ── Artículo del blog (BlogPosting + BreadcrumbList) ──────
// El autor es siempre la misma entidad Person del resto de la web (@id #sergio-garcia),
// con su página /sobre-mi/, para que Google y los asistentes de IA la reconozcan.
export function blogPostingSchema(o: {
  url: string;                // URL absoluta con barra final
  lang: 'es' | 'ca';
  title: string;
  description: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  section?: string;           // categoría principal
}) {
  const ca = o.lang === 'ca';
  const home = ca ? `${SITE_URL}/ca/` : `${SITE_URL}/`;
  const blog = ca ? `${SITE_URL}/ca/blog/` : `${SITE_URL}/blog/`;
  const iso = (d?: string) => (d ? new Date(d).toISOString() : undefined);
  const published = iso(o.datePublished);
  const modified = iso(o.dateModified);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${o.url}#article`,
        headline: o.title.slice(0, 110),
        description: o.description,
        ...(o.image ? { image: o.image } : {}),
        url: o.url,
        mainEntityOfPage: { '@id': `${o.url}#webpage` },
        inLanguage: ca ? 'ca-ES' : 'es-ES',
        ...(published ? { datePublished: published } : {}),
        ...((modified && published && modified > published) ? { dateModified: modified } : published ? { dateModified: published } : {}),
        ...(o.section ? { articleSection: o.section } : {}),
        author: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#sergio-garcia`,
          name: 'Sergio García López',
          alternateName: ['Sergio Galos', "Sergio Galo's"],
          url: `${SITE_URL}${ca ? '/ca' : ''}/sobre-mi/`,
        },
        publisher: {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: 'Nova Marketing',
          logo: { '@type': 'ImageObject', url: `${SITE_URL}/agencia-marketing-pymes-nova-marketing-logo.png`, width: 500, height: 500 },
        },
        breadcrumb: { '@id': `${o.url}#breadcrumb` },
      },
      {
        '@type': 'WebPage',
        '@id': `${o.url}#webpage`,
        url: o.url,
        name: o.title,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        inLanguage: ca ? 'ca-ES' : 'es-ES',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${o.url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: ca ? 'Inici' : 'Inicio', item: home },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: blog },
          { '@type': 'ListItem', position: 3, name: o.title, item: o.url },
        ],
      },
    ],
  };
}

// ── Caso de éxito (Article sobre la empresa cliente + BreadcrumbList) ──
export function caseStudyPageSchema(o: {
  url: string;                // URL absoluta con barra final
  lang: 'es' | 'ca';
  title: string;
  description: string;
  image?: string;
  company: string;
  website?: string;           // web del cliente, si se conoce
}) {
  const ca = o.lang === 'ca';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${o.url}#article`,
        headline: o.title.slice(0, 110),
        description: o.description,
        ...(o.image ? { image: o.image } : {}),
        url: o.url,
        articleSection: ca ? "Cas d'èxit" : 'Caso de éxito',
        inLanguage: ca ? 'ca-ES' : 'es-ES',
        mainEntityOfPage: { '@id': `${o.url}#webpage` },
        about: { '@type': 'Organization', name: o.company, ...(o.website ? { url: o.website } : {}) },
        author: { '@type': 'Person', '@id': `${SITE_URL}/#sergio-garcia`, name: 'Sergio García López', alternateName: ['Sergio Galos', "Sergio Galo's"], url: `${SITE_URL}${ca ? '/ca' : ''}/sobre-mi/` },
        publisher: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Nova Marketing' },
        breadcrumb: { '@id': `${o.url}#breadcrumb` },
      },
      {
        '@type': 'WebPage',
        '@id': `${o.url}#webpage`,
        url: o.url,
        name: o.title,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        inLanguage: ca ? 'ca-ES' : 'es-ES',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${o.url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: ca ? 'Inici' : 'Inicio', item: `${SITE_URL}${ca ? '/ca/' : '/'}` },
          { '@type': 'ListItem', position: 2, name: ca ? "Casos d'èxit" : 'Casos de éxito', item: `${SITE_URL}${ca ? '/ca/casos-exit/' : '/casos-exito/'}` },
          { '@type': 'ListItem', position: 3, name: o.title, item: o.url },
        ],
      },
    ],
  };
}

// ── Artículo de Blog (antiguo, sin uso) ───────────────────
export function articleSchema(post: BlogPost, author: AuthorSettings, canonicalUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': canonicalUrl,
    headline: post.title,
    description: post.excerpt,
    image: getStrapiImageUrl(post.featuredImage),
    url: canonicalUrl,
    datePublished: post.publishedDate,
    dateModified: post.updatedAt || post.publishedDate,
    author: {
      '@type': 'Person',
      name: author.name,
      jobTitle: author.jobTitle,
      image: getStrapiImageUrl(author.photo),
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Nova Marketing',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    inLanguage: canonicalUrl.includes('/ca/') ? 'ca-ES' : 'es-ES',
  };
}

// ── Servicio ──────────────────────────────────────────────
export function serviceSchema(service: Service, canonicalUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.excerpt,
    url: canonicalUrl,
    provider: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Nova Marketing',
    },
    areaServed: 'ES',
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: canonicalUrl,
    },
  };
}

// ── Caso de éxito ─────────────────────────────────────────
export function caseStudySchema(caseStudy: CaseStudy, canonicalUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    articleSection: 'Case Study',
    name: caseStudy.title,
    description: caseStudy.excerpt,
    url: canonicalUrl,
    author: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Nova Marketing',
    },
  };
}

// ── Breadcrumb ────────────────────────────────────────────
export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// ── FAQ ───────────────────────────────────────────────────
export function faqSchema(faqs: { question: string; answer: string }[]) {
  if (!faqs?.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
