/**
 * The single Vercel Blob store that serves demo videos (store `video-previews`).
 * The catalog may only reference media on this exact origin, and the CSP
 * `media-src` allowlists exactly this host: never a `*.vercel-storage.com`
 * wildcard, which would admit any other tenant's public store.
 */
export const BLOB_MEDIA_ORIGIN = 'https://dagopdfs9h1alifp.public.blob.vercel-storage.com';

/** Uploads live under `media/` (see scripts/upload-media.mjs). */
const BLOB_MEDIA_PATH = /^\/media\/[A-Za-z0-9._-]+\.(mp4|webm)$/;

export function isBlobMediaUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  return (
    url.origin === BLOB_MEDIA_ORIGIN &&
    url.username === '' &&
    url.password === '' &&
    url.search === '' &&
    url.hash === '' &&
    BLOB_MEDIA_PATH.test(url.pathname)
  );
}
