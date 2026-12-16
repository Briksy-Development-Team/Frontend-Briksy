import { useEffect } from 'react';

type SeoOptions = {
  title: string;
  description?: string;
  image?: string | null;
  type?: string;
  jsonLd?: Record<string, unknown> | null;
};

const setMeta = (attribute: 'name' | 'property', key: string, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

export const useSeoMeta = ({ title, description, image, type = 'website', jsonLd }: SeoOptions) => {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = title;
    if (description) setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    if (description) setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    if (image) setMeta('property', 'og:image', image);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.href.split('#')[0];

    let structured = document.head.querySelector<HTMLScriptElement>('script[data-briksy-jsonld="true"]');
    if (jsonLd) {
      if (!structured) {
        structured = document.createElement('script');
        structured.type = 'application/ld+json';
        structured.dataset.briksyJsonld = 'true';
        document.head.appendChild(structured);
      }
      structured.textContent = JSON.stringify(jsonLd);
    } else if (structured) {
      structured.remove();
    }
  }, [description, image, jsonLd, title, type]);
};
