import { site } from '../config';

export const canonicalUrl = (path: string) =>
  new URL(path.split(/[?#]/)[0].replace(/\/$/, '') || '/', site.url).href;

export const previewImage = (path: string) =>
  /^\/(projects|writing)\/[a-z0-9-]+\/?$/.test(path)
    ? `/previews${path.replace(/\/$/, '')}.png`
    : '/previews/home.png';

export function pageMetadata(path: string, title?: string, description = site.description) {
  return {
    title: title ? `${title} · ${site.name}` : `${site.name} · ${site.owner}`,
    description,
    url: canonicalUrl(path),
    image: new URL(previewImage(path), site.url).href,
    type: path.startsWith('/writing/') ? 'article' : 'website',
  };
}
