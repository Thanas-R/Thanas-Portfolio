import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  path?: string;
  type?: string;
  /** Optional image URL for OG/Twitter cards. Defaults to /profile.png */
  image?: string;
  /** Extra JSON-LD blocks to inject (e.g. CreativeWork for a project page) */
  extraJsonLd?: Record<string, unknown>[];
}

const SITE_URL = 'https://thanas.dev';
const PROFILE_IMG = `${SITE_URL}/profile.png`;
const POSTCARD_IMG = `${SITE_URL}/postcard.webp`;
const SAME_AS = [
        "https://www.linkedin.com/in/thanasr/",
        "https://github.com/Thanas-R",
        "https://thanas.medium.com/",
        "https://huggingface.co/Thanas-R",
        "https://in.pinterest.com/thanas007/",
        "https://www.instagram.com/thanas007/",
        "https://www.reddit.com/user/DarkSpacePirate007/",
        "https://x.com/thanas007"
];
const JSONLD_ID_PREFIX = 'seo-jsonld-';

const buildJsonLd = (title: string, description: string, url: string, type: string) => {
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Thanas R',
    "alternateName": ["Thanas", "Thanas Ramesh", "DarkSpacePirate", "thanas.dev", "Thanas-r", "dark-vecto", "thanas007", "Thanas-Ramesh","DSP","thanasr"],
    url: SITE_URL,
    image: PROFILE_IMG,
    jobTitle: 'Software Developer, ML Engineer, Freelancer, Open Source Contributor, Data Analyst, Full Stack Developer',
    description: 'Software developer & PES University student going deep into open source, while learning ML engineering and freelancing.',
    knowsAbout: [
      'Open Source',
      'Open Source Contribution',
      'Software Development',
      'Machine Learning Engineering',
      'Machine Learning',
      'Full Stack Development',
      'Frontend Development',
      'Web Development',
      'Data Analysis',
      'Freelancing',
      'UI/UX Design',
      'AI/ML'
    ],
    alumniOf: { '@type': 'EducationalOrganization', name: 'PES University' },
    sameAs: SAME_AS
  };
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Thanas R',
    "alternateName": ["Thanas", "Thanas Ramesh", "DarkSpacePirate", "thanas.dev", "Thanas-r", "dark-vecto", "thanas007", "Thanas-Ramesh","DSP","thanasr"],
    url: SITE_URL,
    logo: PROFILE_IMG,
    image: PROFILE_IMG,
    founder: { '@type': 'Person', name: 'Thanas R' },
    sameAs: SAME_AS
  };
  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Thanas R',
    "alternateName": ["Thanas", "Thanas Ramesh", "DarkSpacePirate", "thanas.dev", "Thanas-r", "dark-vecto", "thanas007", "Thanas-Ramesh","DSP","thanasr"],
    url: SITE_URL,
    description: 'Portfolio of Thanas R - software developer, ML engineer & open source contributor.',
    publisher: { '@type': 'Person', name: 'Thanas R', url: SITE_URL, image: PROFILE_IMG, sameAs: SAME_AS }
  };
  const webpage = {
    '@context': 'https://schema.org',
    '@type': type === 'profile' ? 'ProfilePage' : 'WebPage',
    name: title,
    description,
    url,
    isPartOf: { '@type': 'WebSite', name: 'Thanas R', url: SITE_URL },
    about: { '@type': 'Person', name: 'Thanas R' },
    inLanguage: 'en'
  };
  return [person, organization, website, webpage];
};

/**
 * Sets document.title and updates meta tags dynamically per page.
 * Google uses these for search result titles & descriptions.
 */
const SEOHead = ({ title, description, path = '/', type = 'website', image, extraJsonLd = [] }: SEOHeadProps) => {
  useEffect(() => {
    // Title
    document.title = title;

    // Meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);

    // OG tags
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    const url = `${SITE_URL}${path}`;

    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:url"]', url);
    setMeta('meta[property="og:type"]', type);
    setMeta('meta[property="og:image"]', image ?? POSTCARD_IMG);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
    setMeta('meta[name="twitter:image"]', image ?? POSTCARD_IMG);

    // Canonical
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (canonical) {
      canonical.href = url;
    } else {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = url;
      document.head.appendChild(canonical);
    }

    // Inject per-page JSON-LD: Person, Organization, WebSite, WebPage + extras
    const blocks = [...buildJsonLd(title, description, url, type), ...extraJsonLd];
    const injected: HTMLScriptElement[] = [];
    blocks.forEach((data, i) => {
      const id = `${JSONLD_ID_PREFIX}${i}`;
      document.getElementById(id)?.remove();
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = id;
      script.text = JSON.stringify(data);
      document.head.appendChild(script);
      injected.push(script);
    });

    return () => {
      // Reset to defaults on unmount
      document.title = 'Thanas R';
      injected.forEach((s) => s.remove());
    };
  }, [title, description, path, type, image, extraJsonLd]);

  return null;
};

export default SEOHead;
