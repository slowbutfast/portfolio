import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  ALL_TAGS,
  archivedProjects,
  catalog,
  getVisibleTags,
  projects,
} from './projects';
import { PLANAR_NODE_SEEDS } from './graphSeeds';
import { deriveEdges } from '../utils/graphTopology';
import { serializeCatalog, validateCatalog } from './catalogSchema';
import { countSeedCrossings } from '../utils/graphPlanarity';
import { resolveCommand } from '../utils/terminalCommandResolver';
import type { Preview } from '../types/portfolio';
import { BLOB_MEDIA_ORIGIN, isBlobMediaUrl } from '../utils/blobMedia';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));

function assetExists(src: string): boolean {
  const clean = src.replace(/^\/+/, '');
  return existsSync(resolve(repoRoot, clean));
}

describe('catalog serialization', () => {
  it('commits projects.catalog.json in canonical serializeCatalog form', () => {
    const raw = readFileSync(resolve(repoRoot, 'src/data/projects.catalog.json'), 'utf8');
    expect(raw).toBe(serializeCatalog(catalog));
  });
});

describe('video preview sources', () => {
  const BLOB_URL = `${BLOB_MEDIA_ORIGIN}/media/demo-v1.mp4`;
  const assetKeys = new Set(['clip.mp4', 'posters/demo.jpg']);

  function catalogWithVideo(video: Record<string, unknown>) {
    const copy = structuredClone(catalog) as unknown as {
      projects: Array<{ id: string; previews: unknown[] }>;
    };
    copy.projects.find((project) => project.id === 'open-dungeon')!.previews = [
      { kind: 'video', caption: 'Demo', ...video },
    ];
    return copy;
  }

  function errorsFor(video: Record<string, unknown>): string[] {
    return validateCatalog(catalogWithVideo(video), { assetKeys }).filter((error) =>
      error.startsWith('projects[open-dungeon].previews[0]'),
    );
  }

  it('accepts a bundled assetKey or a Blob url', () => {
    expect(errorsFor({ assetKey: 'clip.mp4' })).toEqual([]);
    expect(errorsFor({ url: BLOB_URL, poster: 'posters/demo.jpg' })).toEqual([]);
  });

  it('rejects a video with both or neither source', () => {
    expect(errorsFor({ assetKey: 'clip.mp4', url: BLOB_URL })).toEqual([
      'projects[open-dungeon].previews[0] must set exactly one of assetKey or url, not both',
    ]);
    expect(errorsFor({})).toEqual([
      'projects[open-dungeon].previews[0].assetKey or url is required',
    ]);
  });

  it('rejects urls that are not media on our exact Blob store', () => {
    for (const url of [
      'https://otherstore.public.blob.vercel-storage.com/media/demo-v1.mp4',
      `${BLOB_MEDIA_ORIGIN}.evil.example/media/demo-v1.mp4`,
      BLOB_URL.replace('https:', 'http:'),
      `${BLOB_MEDIA_ORIGIN}/other/demo-v1.mp4`,
      `${BLOB_MEDIA_ORIGIN}/media/demo-v1.mp4?download=1`,
      `${BLOB_MEDIA_ORIGIN}/media/../secret.mp4`,
      `${BLOB_MEDIA_ORIGIN}/media/notes.txt`,
      '/media/demo-v1.mp4',
    ]) {
      expect(errorsFor({ url }), url).toHaveLength(1);
    }
  });

  it('rejects a poster that is not a bundled asset', () => {
    expect(errorsFor({ url: BLOB_URL, poster: 'posters/missing.jpg' })).toEqual([
      'projects[open-dungeon].previews[0].poster "posters/missing.jpg" is not a bundled asset',
    ]);
  });

  it('keeps screenshots bundled: a Blob url is not a screenshot source', () => {
    const copy = structuredClone(catalog) as unknown as {
      projects: Array<{ id: string; previews: unknown[] }>;
    };
    copy.projects.find((project) => project.id === 'open-dungeon')!.previews = [
      { kind: 'screenshot', url: `${BLOB_MEDIA_ORIGIN}/media/demo-v1.png`, caption: 'Shot' },
    ];
    expect(
      validateCatalog(copy, { assetKeys }).filter((error) =>
        error.startsWith('projects[open-dungeon].previews[0]'),
      ),
    ).toEqual(['projects[open-dungeon].previews[0].assetKey is required']);
  });

  it('serializes Blob videos as kind, url, poster, caption', () => {
    const withVideo = catalogWithVideo({ poster: 'posters/demo.jpg', url: BLOB_URL });
    const parsed = JSON.parse(serializeCatalog(withVideo as never)) as {
      projects: Array<{ id: string; previews: Record<string, unknown>[] }>;
    };
    const [video] = parsed.projects.find((project) => project.id === 'open-dungeon')!.previews;
    expect(Object.keys(video)).toEqual(['kind', 'url', 'poster', 'caption']);
  });
});

describe('project catalog contract', () => {
  it('validates the real catalog against the canonical schema', () => {
    expect(validateCatalog(catalog)).toEqual([]);
  });

  it('contains unique kebab-case ids', () => {
    const ids = projects.map((project) => project.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('declares a non-empty classification and short title on every project', () => {
    for (const project of projects) {
      expect(project.classification.trim().length, `${project.id} classification`).toBeGreaterThan(0);
      expect(project.shortTitle.trim().length, `${project.id} shortTitle`).toBeGreaterThan(0);
      expect(project.shortTitle.length, `${project.id} shortTitle too long`).toBeLessThanOrEqual(18);
    }
  });

  it('keys seeds by exactly the project ids', () => {
    expect(Object.keys(PLANAR_NODE_SEEDS).sort()).toEqual(
      projects.map((project) => project.id).sort(),
    );
  });

  it('derives a crossing-free edge set from the real catalog', () => {
    const edges = deriveEdges(projects);
    expect(edges.length).toBeGreaterThan(0);
    const positions = Object.fromEntries(
      Object.entries(PLANAR_NODE_SEEDS).map(([id, seed]) => [id, [seed.x, seed.y] as [number, number]]),
    );
    expect(countSeedCrossings(positions, edges, projects.map((project) => project.id))).toBe(0);
  });

  it('defines archived kintsugi and active ivy with their required metadata', () => {
    expect(projects.find((project) => project.id === 'kintsugi-fracture')).toBeUndefined();
    expect(PLANAR_NODE_SEEDS['kintsugi-fracture']).toBeUndefined();

    const kintsugi = archivedProjects.find((project) => project.id === 'kintsugi-fracture');
    const ivy = projects.find((project) => project.id === 'ivy-film-festival-2026');
    expect(kintsugi?.archived).toBe(true);
    expect(kintsugi?.shortTitle).toBe('Kintsugi Fracture');
    expect(kintsugi?.classification).toBe('PROCEDURAL MESH GENERATION // WEBGL');
    expect(kintsugi?.tags).toEqual(['Graphics', 'art']);
    expect(kintsugi?.repo).toBe('https://github.com/slowbutfast/kintsugi-fracture');
    expect(kintsugi?.liveUrl).toBe('https://kintsugi-fracture.vercel.app/');

    expect(ivy?.shortTitle).toBe('Ivy Film\nFestival');
    expect(ivy?.classification).toBe('STUDENT FILM FESTIVAL // BRAND & WEB');
    expect(ivy?.tags).toEqual(['Design']);
    expect(ivy?.repo).toBeUndefined();
    expect(ivy?.liveUrl).toBe('https://www.ivyfilmfestival.org/');
  });

  it('rejects archiving the reserved art-wip project in validateCatalog', () => {
    const invalid = {
      ...catalog,
      projects: catalog.projects.map((project) =>
        project.id === 'art-wip' ? { ...project, archived: true } : project,
      ),
    };
    expect(validateCatalog(invalid)).toContain('reserved project "art-wip" cannot be archived');
  });

  it('declares live demo URLs for transcribe-plus and sandwave-sim', () => {
    expect(projects.find((project) => project.id === 'transcribe-plus')?.liveUrl).toBe(
      'https://transcribe-plus-frontend.vercel.app/',
    );
    expect(projects.find((project) => project.id === 'sandwave-sim')?.liveUrl).toBe(
      'https://sandwave-sim.vercel.app/',
    );
  });

  it('treats repo as optional while engineering projects declare a GitHub URL', () => {
    for (const project of projects) {
      if (project.id === 'ivy-film-festival-2026' || project.id === 'art-wip') {
        expect(project.repo).toBeUndefined();
        continue;
      }
      expect(project.repo, `${project.id} repo`).toMatch(/^https:\/\/github\.com\//);
    }
  });

  it('configures art-wip with art/WIP metadata, /art/ liveUrl, and review flags', () => {
    const art = projects.find((project) => project.id === 'art-wip');
    expect(art?.title).toBe('art');
    expect(art?.shortTitle).toBe('art');
    expect(art?.summary).toBe('WIP');
    expect(art?.tags).toEqual(['art']);
    expect(getVisibleTags(art?.tags ?? [])).toEqual([]);
    expect(art?.liveUrl).toBe('/art/');
    expect(art?.rainbowOnInteract).toBe(true);
    expect(art?.omitIndex).toBe(true);
    expect(art?.hideOverview).toBe(true);
    expect(art?.revealLabelOnInspect).toBe(true);
    expect(art?.previews).toEqual([]);
  });

  it('keeps sandwave-sim at the acoustic tags plus implicit art tag', () => {
    expect(projects.find((project) => project.id === 'sandwave-sim')?.tags).toEqual([
      'Vanilla JS',
      'Audio',
      'art',
    ]);
  });

  it('consolidates AI tag and removes Geospatial, LLM, and Agent Tooling', () => {
    expect(ALL_TAGS).toContain('AI');
    expect(ALL_TAGS).not.toContain('Geospatial');
    expect(ALL_TAGS).not.toContain('LLM');
    expect(ALL_TAGS).not.toContain('Agent Tooling');
    for (const id of ['open-dungeon', 'agentic-resume-builder', 'pict-climate-risk-viz-chatbot']) {
      expect(projects.find((project) => project.id === id)?.tags, id).toContain('AI');
    }
    expect(projects.find((project) => project.id === 'transcribe-plus')?.tags).not.toContain('AI');
  });

  it('includes carving-simulation and photo-wall with expected metadata', () => {
    const carving = projects.find((project) => project.id === 'carving-simulation');
    const photoWall = projects.find((project) => project.id === 'photo-wall');

    expect(carving?.title).toBe('Carving Simulation');
    expect(carving?.shortTitle).toBe('Carving Sim');
    expect(carving?.classification).toBe('4-DOF CNC DIGITAL SIMULATION // TOOLPATH GENERATOR');
    expect(carving?.tags).toEqual(['Graphics', 'art']);
    expect(carving?.repo).toBe('https://github.com/slowbutfast/carving-simulation');
    expect(carving?.liveUrl).toBeUndefined();

    expect(photoWall?.title).toBe('Photo Wall');
    expect(photoWall?.shortTitle).toBe('Photo Wall');
    expect(photoWall?.tags).toEqual(['Graphics', 'Design', 'art']);
    expect(photoWall?.repo).toBe('https://github.com/slowbutfast/photo-wall');
    expect(photoWall?.liveUrl).toBe('/photos');
  });

  it('omits terminalDemo and terminal previews on projects where terminal was removed', () => {
    for (const id of ['open-dungeon', 'transcribe-plus', 'sandwave-sim', 'attention-max']) {
      const project = projects.find((entry) => entry.id === id);
      expect(project?.terminalDemo, `${id} terminalDemo`).toBeUndefined();
      expect(
        project?.previews.some((preview) => preview.kind === 'terminal'),
        `${id} terminal preview`,
      ).toBe(false);
    }
    expect(
      projects.find((entry) => entry.id === 'agentic-resume-builder')?.terminalDemo,
    ).toBeDefined();
  });

  it('declares a discriminated preview union on every project with media', () => {
    for (const project of projects) {
      if (project.id === 'art-wip') {
        expect(project.previews).toEqual([]);
        continue;
      }
      expect(project.previews.length).toBeGreaterThan(0);
      for (const preview of project.previews) {
        expect(['terminal', 'video', 'screenshot', 'linkout', 'wip']).toContain(preview.kind);
        if (preview.kind === 'video' || preview.kind === 'screenshot') {
          expect((preview as Extract<Preview, { kind: 'video' | 'screenshot' }>).src).toBeTruthy();
        }
      }
    }
  });

  it('points every video/screenshot src at a bundled asset or the Blob media store', () => {
    for (const project of projects) {
      for (const preview of project.previews) {
        if (preview.kind === 'video' || preview.kind === 'screenshot') {
          const { src } = preview as Extract<Preview, { kind: 'video' | 'screenshot' }>;
          if (preview.kind === 'video' && src.startsWith('https:')) {
            expect(isBlobMediaUrl(src), `${project.id} video off the Blob store: ${src}`).toBe(true);
          } else {
            expect(assetExists(src), `${project.id} missing asset: ${src}`).toBe(true);
          }
        }
        if (preview.kind === 'video' && preview.poster) {
          expect(assetExists(preview.poster), `${project.id} missing poster`).toBe(true);
        }
      }
    }
  });

  it('serves Blob-hosted walkthroughs with bundled posters for the demo projects', () => {
    for (const id of [
      'carving-simulation',
      'ivy-film-festival-2026',
      'open-dungeon',
      'photo-wall',
      'sandwave-sim',
      'transcribe-plus',
    ]) {
      const project = projects.find((entry) => entry.id === id);
      const first = project?.previews[0];
      expect(first?.kind, `${id} should lead with its video`).toBe('video');
      const video = first as Extract<Preview, { kind: 'video' }>;
      // Any published version: re-cuts bump -vN rather than overwriting.
      expect(video.src.startsWith(`${BLOB_MEDIA_ORIGIN}/media/${id}-v`), video.src).toBe(true);
      expect(video.src).toMatch(/-v\d+\.mp4$/);
      expect(video.poster).toBeTruthy();
    }
  });

  it('resolves every terminal command chip to a valid captured entry', () => {
    for (const project of projects) {
      if (!project.terminalDemo) continue;
      expect(project.terminalDemo.commands.length).toBeGreaterThan(0);
      for (const chip of project.terminalDemo.commands) {
        const resolved = resolveCommand(project.terminalDemo.commands, chip.command);
        expect(typeof resolved.exitCode, `${project.id}: ${chip.command}`).toBe('number');
        expect(resolved.output.length, `${project.id}: ${chip.command}`).toBeGreaterThan(0);
      }
    }
  });

  it('keeps art-wip disconnected from permanent edges', () => {
    const edges = deriveEdges(projects);
    expect(edges.some((edge) => edge.source === 'art-wip' || edge.target === 'art-wip')).toBe(
      false,
    );
  });
});
