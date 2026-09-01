import { useEffect } from 'react';

const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '');
const SOCIAL_IMAGE = `${SITE_URL}/images/ahmed-lms-social-preview.webp`;
const SITE_NAMES = {
  en: 'Ahmed LMS',
  ar: 'أكاديمية أحمد للبرمجة',
};

function setMeta(selector, attribute, value, content) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, value);
    document.head.appendChild(element);
  }
  element.content = content;
}

export default function CourseStructuredData({ course, title, description, language }) {
  useEffect(() => {
    if (!course) return undefined;
    const canonical = `${SITE_URL}/courses/${encodeURIComponent(course.id)}`;
    const siteName = SITE_NAMES[language === 'ar' ? 'ar' : 'en'];
    const fullTitle = `${title} | ${siteName}`;
    const json = {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: title,
      description,
      url: canonical,
      image: SOCIAL_IMAGE,
      inLanguage: language === 'ar' ? 'ar' : 'en',
      educationalLevel: course.level || undefined,
      provider: { '@type': 'Organization', name: siteName, sameAs: SITE_URL },
      offers: {
        '@type': 'Offer',
        category: course.isFree ? 'Free' : 'Paid',
        price: course.isFree ? 0 : Number(course.price || 0),
        priceCurrency: 'EGP',
        availability: 'https://schema.org/InStock',
        url: canonical,
      },
    };
    if (Number(course.rating) > 0 && Number(course.enrolled) > 0) {
      json.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: Number(course.rating),
        ratingCount: Number(course.enrolled),
        bestRating: 5,
      };
    }
    let script = document.head.querySelector('script[data-course-structured-data]');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.courseStructuredData = '';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(json);
    document.title = fullTitle;
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
    return () => script.remove();
  }, [course, description, language, title]);

  return null;
}
