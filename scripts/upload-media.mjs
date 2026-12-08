#!/usr/bin/env node
/**
 * Upload encoded demo media (see scripts/encode-media.sh) to Vercel Blob.
 *
 *   node --env-file=.env.blob.local scripts/upload-media.mjs media/blob/*.mp4
 *
 * Paths are stable (`media/<file>`, no random suffix) and served with a 1-year
 * cache, so a published name must never change content. Re-cut clips get a new
 * version suffix (`foo-v2.mp4`) instead; this script refuses to overwrite.
 */
import { BlobNotFoundError, head, put } from '@vercel/blob';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const CONTENT_TYPES = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

// Store `video-previews`. Projects connected via `vercel blob store add` get OIDC
// (VERCEL_OIDC_TOKEN from `vercel env pull`) instead of a static read-write token;
// the SDK needs the store id to use it.
process.env.BLOB_STORE_ID ??= 'store_dagOpdfS9h1AlIfp';

const env = process.env;
if (!env.BLOB_READ_WRITE_TOKEN && !env.VERCEL_OIDC_TOKEN) {
  console.error(
    'No Blob credentials: run `vercel env pull .env.local` (OIDC) or set BLOB_READ_WRITE_TOKEN,\n' +
      'then: node --env-file=.env.blob.local scripts/upload-media.mjs <file>...',
  );
  process.exit(1);
}

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('usage: node --env-file=.env.blob.local scripts/upload-media.mjs <file>...');
  process.exit(1);
}

async function exists(pathname) {
  try {
    return await head(pathname);
  } catch (error) {
    // The SDK's error classes don't set `.name`, so match by class, not name.
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

let failed = false;
for (const file of files) {
  const name = path.basename(file);
  const pathname = `media/${name}`;
  const contentType = CONTENT_TYPES[path.extname(name).toLowerCase()];
  if (!contentType) {
    console.error(`✗ ${name}: unsupported extension`);
    failed = true;
    continue;
  }

  const existing = await exists(pathname);
  if (existing) {
    console.log(`= ${name} already published → ${existing.url} (bump the version to replace it)`);
    continue;
  }

  const { url } = await put(pathname, await readFile(file), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: false,
    contentType,
    cacheControlMaxAge: 31536000,
  });
  console.log(`✓ ${name} → ${url}`);
}

process.exit(failed ? 1 : 0);
