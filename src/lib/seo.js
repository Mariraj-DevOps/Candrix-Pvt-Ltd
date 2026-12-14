import { useEffect } from 'react';

const SITE = 'https://www.candrix.org';
const DEFAULT = {
  title: document.title,
  description: document.querySelector('meta[name="description"]')?.content || '',
};

function setMeta(selector, attr, value) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

/** Per-page title, description and canonical URL (Google reads these after rendering). */
export function usePageMeta({ title, description, path = '/', image = '/brand/candrix-share.png' } = {}) {
  useEffect(() => {
    const t = title || DEFAULT.title;
    const d = description || DEFAULT.description;
    const url = SITE + path;
    document.title = t;
    setMeta('meta[name="description"]', 'content', d);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:title"]', 'content', t);
    setMeta('meta[property="og:description"]', 'content', d);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[name="twitter:title"]', 'content', t);
    setMeta('meta[name="twitter:description"]', 'content', d);
    setMeta('meta[property="og:image"]', 'content', SITE + image);
    setMeta('meta[name="twitter:image"]', 'content', SITE + image);
  }, [title, description, path, image]);
}
