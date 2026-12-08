import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import type {
  ModularScene,
  ModularVoxSpec,
  SfxPlanJson,
  ShortBeatsJson,
  ShortHookOption,
  ShortJobState,
  ShortOutputVideo,
  ShortProjectDetail,
  ShortProjectMode,
  ShortProjectStage,
  ShortProjectSummary,
  ShortProjectTrack,
  ShortQaImage,
} from '@/types/shorts';

interface StudioMetaSidecar {
  mode?: ShortProjectMode;
  youtubeUrl?: string;
  musicBed?: string;
  hookOptions?: ShortHookOption[];
}

interface ProjectLocation {
  track: ShortProjectTrack;
  dirName: 'vox-shorts' | 'shorts' | 'ai-shorts';
  projDir: string;
}

const JOBS_DIR = path.join(process.cwd(), 'public', 'downloads', '.jobs');

const globalForShortsJobs = globalThis as unknown as {
  shortsJobs?: Map<string, ShortJobState>;
};

const jobsMap = globalForShortsJobs.shortsJobs || new Map<string, ShortJobState>();
if (!globalForShortsJobs.shortsJobs) {
  globalForShortsJobs.shortsJobs = jobsMap;
}

export function getRepoRoot(): string {
  return process.cwd();
}

export function getContentDir(): string {
  return path.join(process.cwd(), 'content');
}

export function getPipelineDir(): string {
  return path.join(process.cwd(), 'pipeline');
}

export function getBrandDir(): string {
  return path.join(process.cwd(), 'brand');
}

export function getInstagramDir(): string {
  return path.join(os.homedir(), '.claude', 'instagram');
}

export function getGeminiApiKey(): string | undefined {
  const fromEnv =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY;
  if (fromEnv && fromEnv !== 'tu_gemini_api_key_aqui' && fromEnv !== 'tu_api_key_aqui') {
    return fromEnv.trim();
  }
  return undefined;
}

export function resolveSafeAssetPath(relPath: string): string | null {
  const cleaned = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('..')) return null;

  const baseName = path.basename(cleaned).toLowerCase();
  if (baseName.startsWith('.env')) return null;

  const allowedExt = new Set(['.png', '.jpg', '.jpeg', '.webp', '.mp4', '.mp3', '.wav', '.json']);
  if (!allowedExt.has(path.extname(cleaned).toLowerCase())) return null;

  const contentRoot = getContentDir();
  const repoRoot = getRepoRoot();

  // Prefer files inside content/, also allow public/downloads/ or legacy remotion/out/ if referenced
  const candidates = [
    { base: contentRoot, target: path.resolve(/*turbopackIgnore: true*/ contentRoot, cleaned) },
    { base: repoRoot, target: path.resolve(/*turbopackIgnore: true*/ repoRoot, cleaned) },
  ];

  for (const { base, target } of candidates) {
    if (!target.startsWith(base + path.sep)) continue;
    if (fs.existsSync(target) && fs.statSync(target).isFile()) {
      return target;
    }
  }
  return null;
}

function assetUrlFor(relPath: string): string {
  return `/api/shorts/asset?path=${encodeURIComponent(relPath.replace(/\\/g, '/'))}`;
}

function toShotFolder(slug: string): string {
  const voxMatch = slug.match(/^(vox-\d+)/i);
  if (voxMatch) return voxMatch[1].toLowerCase();
  const shortMatch = slug.match(/^(short-\d+)/i);
  if (shortMatch) return shortMatch[1].toLowerCase();
  if (slug === 'blue-man') return 'ai-1';
  return slug;
}

function toPascalCase(text: string): string {
  return text
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('');
}

export function slugToCompositionId(slug: string): string {
  const parts = slug.split('-').filter(Boolean);
  if (parts.length >= 2 && (parts[0].toLowerCase() === 'vox' || parts[0].toLowerCase() === 'short') && /^\d+$/.test(parts[1])) {
    const prefix = parts[0].charAt(0).toUpperCase() + parts[0].slice(1).toLowerCase();
    const rest = toPascalCase(parts.slice(2).join(' ')) || 'Short';
    return `${prefix}${parts[1]}${rest}`;
  }
  return toPascalCase(slug) || 'VoxShort';
}

function readJsonSafe<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return null;
  }
}

function findProjectLocation(slug: string): ProjectLocation | null {
  const content = getContentDir();
  const tracks: Array<{ track: ShortProjectTrack; dirName: ProjectLocation['dirName'] }> = [
    { track: 'vox', dirName: 'vox-shorts' },
    { track: 'tsx', dirName: 'shorts' },
    { track: 'ai', dirName: 'ai-shorts' },
  ];
  for (const t of tracks) {
    const candidate = path.join(content, t.dirName, slug);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return { track: t.track, dirName: t.dirName, projDir: candidate };
    }
  }
  return null;
}

function countWordsInBeats(beats: ShortBeatsJson | null, scriptMd: string): number {
  if (beats?.vo && beats.vo.length > 0) {
    return beats.vo
      .map((line) => line.text.trim())
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;
  }
  if (!scriptMd) return 0;
  return scriptMd
    .replace(/^#.*$/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function parseTitleArtistFromScript(scriptMd: string, fallbackSlug: string): { title: string; artist: string } {
  const heading = scriptMd.match(/^#\s+(.+)$/m)?.[1]?.trim() || fallbackSlug;
  const parts = heading.split(/\s+[—–-]\s+/);
  if (parts.length >= 2) {
    return { artist: parts[0].trim(), title: parts.slice(1).join(' — ').trim() };
  }
  return { artist: 'Stardust', title: heading };
}

function listQaImagesForComp(compId: string): ShortQaImage[] {
  const qaDir = path.join(getContentDir(), 'media', 'qa');
  if (!fs.existsSync(qaDir)) return [];
  const prefix = `${compId}-f`;
  return fs
    .readdirSync(qaDir)
    .filter((f) => f.startsWith(prefix) && f.toLowerCase().endsWith('.png'))
    .sort()
    .map((f) => {
      const m = f.match(/-f(\d+)\.png$/i);
      return {
        name: f,
        frame: m ? Number(m[1]) : 0,
        assetUrl: assetUrlFor(`media/qa/${f}`),
      };
    });
}

function listOutputVideosForProject(
  dirName: ProjectLocation['dirName'],
  slug: string,
  compId: string
): ShortOutputVideo[] {
  const videos: ShortOutputVideo[] = [];
  const projOutDir = path.join(getContentDir(), dirName, slug, 'output');
  if (fs.existsSync(projOutDir)) {
    for (const f of fs.readdirSync(projOutDir).filter((x) => x.toLowerCase().endsWith('.mp4')).sort()) {
      const lower = f.toLowerCase();
      const kind: ShortOutputVideo['kind'] = lower.includes('final')
        ? 'final'
        : lower.includes('sfx')
        ? 'sfx'
        : lower.includes('voiced')
        ? 'voiced'
        : lower.includes('preview')
        ? 'preview'
        : 'raw';
      videos.push({
        name: f,
        kind,
        assetUrl: assetUrlFor(`${dirName}/${slug}/output/${f}`),
      });
    }
  }

  const publicOutDir = path.join(getRepoRoot(), 'public', 'downloads', 'videos');
  if (fs.existsSync(publicOutDir)) {
    for (const f of fs
      .readdirSync(publicOutDir)
      .filter((x) => x.startsWith(compId) && x.toLowerCase().endsWith('.mp4'))
      .sort()) {
      const kind: ShortOutputVideo['kind'] = f.includes('-voiced') ? 'voiced' : 'raw';
      videos.push({
        name: f,
        kind,
        assetUrl: assetUrlFor(`public/downloads/videos/${f}`),
      });
    }
  }

  const rank: Record<ShortOutputVideo['kind'], number> = {
    final: 0,
    voiced: 1,
    sfx: 2,
    preview: 3,
    raw: 4,
  };
  return videos.sort((a, b) => rank[a.kind] - rank[b.kind]);
}

function determineStage(params: {
  hasFinalVideo: boolean;
  hasVoGen: boolean;
  qaImages: ShortQaImage[];
  hasScriptOrScenes: boolean;
}): ShortProjectStage {
  if (params.hasFinalVideo) return 'rendered';
  if (params.hasVoGen) return 'qa_approved';
  if (params.qaImages.length > 0) return 'qa_ready';
  if (params.hasScriptOrScenes) return 'script_approved';
  return 'draft';
}

function buildArtisanBrief(slug: string, dirName: string, compId: string, title: string, artist: string): string {
  return [
    `Short ${slug} (${artist} — ${title})`,
    `Carpeta: content/${dirName}/${slug}/`,
    `Composición: ${compId}`,
    `1. Revisa content/${dirName}/${slug}/script.md y beats.json.`,
    `2. Convierte a Editor en Vivo (scenes.json) o edita en remotion/legacy-shots/.`,
  ].join('\n');
}

function findVoGenPath(dirName: ProjectLocation['dirName'], slug: string, shotFolder: string): string | null {
  const internal = path.join(getContentDir(), dirName, slug, 'voice', 'vo.gen.ts');
  if (fs.existsSync(internal)) return internal;
  const legacy = path.join(getRepoRoot(), 'remotion', 'legacy-shots', 'shots', shotFolder, 'vo.gen.ts');
  if (fs.existsSync(legacy)) return legacy;
  return null;
}

export function listShortProjects(): ShortProjectSummary[] {
  const content = getContentDir();
  if (!fs.existsSync(content)) return [];

  const trackConfigs: Array<{
    track: ShortProjectTrack;
    dirName: ProjectLocation['dirName'];
    matcher: (name: string) => boolean;
    trackRank: number;
  }> = [
    { track: 'vox', dirName: 'vox-shorts', matcher: (n) => /^vox-\d+/i.test(n), trackRank: 0 },
    { track: 'tsx', dirName: 'shorts', matcher: (n) => /^short-\d+/i.test(n), trackRank: 1 },
    { track: 'ai', dirName: 'ai-shorts', matcher: (n) => !n.startsWith('.'), trackRank: 2 },
  ];

  const items: Array<ShortProjectSummary & { _trackRank: number; _sortNum: number }> = [];

  for (const cfg of trackConfigs) {
    const trackDir = path.join(content, cfg.dirName);
    if (!fs.existsSync(trackDir)) continue;

    const dirs = fs
      .readdirSync(trackDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && cfg.matcher(d.name));

    for (const dir of dirs) {
      const slug = dir.name;
      const projDir = path.join(trackDir, slug);
      const shotFolder = toShotFolder(slug);

      const beats = readJsonSafe<ShortBeatsJson>(path.join(projDir, 'beats.json'));
      const scenes = readJsonSafe<ModularVoxSpec>(path.join(projDir, 'scenes.json'));
      const meta = readJsonSafe<StudioMetaSidecar>(path.join(projDir, 'studio-meta.json'));
      const scriptPath = path.join(projDir, 'script.md');
      const scriptMd = fs.existsSync(scriptPath) ? fs.readFileSync(scriptPath, 'utf8') : '';

      const compId = scenes?.compositionId || beats?.composition || slugToCompositionId(slug);
      const parsedFromMd = parseTitleArtistFromScript(scriptMd, slug);
      const parsedFromBeats = beats?.title ? parseTitleArtistFromScript(`# ${beats.title}`, slug) : null;

      const title = scenes?.title || parsedFromBeats?.title || parsedFromMd.title;
      const artist = scenes?.artist || parsedFromBeats?.artist || parsedFromMd.artist;

      const coverFile = scenes?.coverFile || 'cover.jpg';
      const coverDiskPath = path.join(content, 'media', 'projects', slug, 'layers', coverFile);
      const coverAssetUrl = fs.existsSync(coverDiskPath)
        ? assetUrlFor(`media/projects/${slug}/layers/${coverFile}`)
        : undefined;

      const qaImages = listQaImagesForComp(compId);
      const outputVideos = listOutputVideosForProject(cfg.dirName, slug, compId);
      const voGenPath = findVoGenPath(cfg.dirName, slug, shotFolder);
      const hasVoGen = Boolean(voGenPath && fs.readFileSync(voGenPath, 'utf8').includes('words:'));
      const hasFinalVideo = outputVideos.some((v) => v.kind === 'final' || v.kind === 'voiced');

      const mode: ShortProjectMode = meta?.mode || (scenes ? 'modular' : 'artisan');
      const stage = determineStage({
        hasFinalVideo,
        hasVoGen,
        qaImages,
        hasScriptOrScenes: Boolean(beats?.vo?.length || scenes?.scenes?.length || scriptMd.length > 0),
      });

      const stat = fs.statSync(projDir);
      const numMatch = slug.match(/^(?:vox|short)-(\d+)/i);
      const sortNum = numMatch ? Number(numMatch[1]) : 0;

      items.push({
        slug,
        track: cfg.track,
        compositionId: compId,
        shotFolder,
        title,
        artist,
        year: scenes?.year,
        mode,
        stage,
        durationSec: scenes?.durationSec || beats?.format?.durationSec || 50,
        wordCount: countWordsInBeats(beats, scriptMd),
        coverAssetUrl,
        qaImages,
        outputVideos,
        updatedAt: stat.mtime.toISOString(),
        _trackRank: cfg.trackRank,
        _sortNum: sortNum,
      });
    }
  }

  return items
    .sort((a, b) => (a._trackRank !== b._trackRank ? a._trackRank - b._trackRank : b._sortNum - a._sortNum))
    .map(({ _trackRank, _sortNum, ...rest }) => {
      void _trackRank;
      void _sortNum;
      return rest;
    });
}

export function getShortProject(slug: string): ShortProjectDetail | null {
  const loc = findProjectLocation(slug);
  if (!loc) return null;

  const summary = listShortProjects().find((p) => p.slug === slug);
  if (!summary) return null;

  const projDir = loc.projDir;
  const scriptPath = path.join(projDir, 'script.md');
  const scriptMd = fs.existsSync(scriptPath) ? fs.readFileSync(scriptPath, 'utf8') : '';
  const beats = readJsonSafe<ShortBeatsJson>(path.join(projDir, 'beats.json'));
  const scenes = readJsonSafe<ModularVoxSpec>(path.join(projDir, 'scenes.json'));
  const sfxPlan = readJsonSafe<SfxPlanJson>(path.join(projDir, 'sfx-plan.json'));
  const meta = readJsonSafe<StudioMetaSidecar>(path.join(projDir, 'studio-meta.json'));

  const layersDir = path.join(getContentDir(), 'media', 'projects', slug, 'layers');
  const generatedLayers = fs.existsSync(layersDir)
    ? fs
        .readdirSync(layersDir)
        .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
        .sort()
        .map((f) => ({
          name: f,
          assetUrl: assetUrlFor(`media/projects/${slug}/layers/${f}`),
        }))
    : [];

  const songPath = path.join(getContentDir(), 'media', 'projects', slug, 'song.mp3');
  const voiceWavPath = path.join(projDir, 'voice', 'voice.wav');
  const voiceAssetUrl = fs.existsSync(voiceWavPath)
    ? assetUrlFor(`${loc.dirName}/${slug}/voice/voice.wav`)
    : undefined;
  const voGenPath = findVoGenPath(loc.dirName, slug, summary.shotFolder);
  const hasVoGen = Boolean(voGenPath && fs.readFileSync(voGenPath, 'utf8').includes('words:'));

  return {
    ...summary,
    scriptMd,
    beats,
    scenes,
    sfxPlan,
    youtubeUrl: meta?.youtubeUrl,
    musicBed: meta?.musicBed || 'ambient-pad',
    hookOptions: meta?.hookOptions,
    hasSongMp3: fs.existsSync(songPath),
    hasVoGen,
    voiceAssetUrl,
    generatedLayers,
    artisanBrief: buildArtisanBrief(slug, loc.dirName, summary.compositionId, summary.title, summary.artist),
  };
}

function nextVoxNumber(): number {
  const voxRoot = path.join(getContentDir(), 'vox-shorts');
  if (!fs.existsSync(voxRoot)) return 14;
  let max = 0;
  for (const name of fs.readdirSync(voxRoot)) {
    const m = name.match(/^vox-(\d+)/i);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return max + 1;
}

function slugifyKebab(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export async function createShortProject(params: {
  title: string;
  artist: string;
  year?: number;
  youtubeUrl?: string;
  coverUrl?: string;
  mode?: ShortProjectMode;
}): Promise<ShortProjectDetail> {
  const content = getContentDir();
  const num = nextVoxNumber();
  const cleanTitleSlug = slugifyKebab(params.title) || 'song';
  const slug = `vox-${num}-${cleanTitleSlug}`;
  const shotFolder = `vox-${num}`;
  const compId = slugToCompositionId(slug);
  const mode: ShortProjectMode = params.mode || 'modular';

  const projDir = path.join(content, 'vox-shorts', slug);
  const layersDir = path.join(content, 'media', 'projects', slug, 'layers');
  fs.mkdirSync(projDir, { recursive: true });
  fs.mkdirSync(layersDir, { recursive: true });

  if (params.coverUrl) {
    try {
      const res = await fetch(params.coverUrl);
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(path.join(layersDir, 'cover.jpg'), buf);
      }
    } catch (err) {
      console.warn('[shortsBridge] No se pudo descargar coverUrl:', err);
    }
  }

  const initialBeats: ShortBeatsJson = {
    id: slug,
    title: `${params.artist} — ${params.title}`,
    composition: compId,
    format: { width: 1080, height: 1920, fps: 30, durationSec: 45 },
    voicePlan: 'elevenlabs:hpp4J3VqNfWAUOO0d1Us',
    vo: [
      {
        beat: 'hook',
        start: 0.25,
        end: 3.5,
        text: `La historia detrás de ${params.title} de ${params.artist}.`,
      },
    ],
  };

  const initialScenes: ModularVoxSpec = {
    projectId: slug,
    compositionId: compId,
    title: params.title,
    artist: params.artist,
    year: params.year,
    bpm: 96,
    durationSec: 45,
    coverFile: 'cover.jpg',
    style: {
      preset: 'nocturnal-archive',
      captionStyle: 'kinetic-pop',
      captionSize: 72,
      captionY: 1320,
      motionIntensity: 'dynamic',
      transition: 'whip-slide',
    },
    onScreenCards: [
      {
        fromSec: 0,
        durationSec: 3.2,
        variant: 'hook',
        kicker: `${params.artist.toUpperCase()}${params.year ? ` · ${params.year}` : ''}`,
        text: 'LA HISTORIA OCULTA',
      },
    ],
    scenes: [
      {
        id: 'intro',
        type: 'vinyl-intro',
        startSec: 0,
        endSec: 8,
        headline: params.title,
        subtitle: params.artist,
      },
      {
        id: 'closing',
        type: 'closing-loop',
        startSec: 8,
        endSec: 45,
        headline: params.title,
        subtitle: '@stardustletras',
      },
    ],
    voFallback: initialBeats.vo.map((v) => ({ text: v.text, start: v.start, end: v.end })),
  };

  const initialSfx: SfxPlanJson = {
    master: `vox-shorts/${slug}/output/${compId}-voiced.mp4`,
    master_fps: 30,
    catalog: 'media/library/sfx/catalog.json',
    render: {
      preview: `vox-shorts/${slug}/output/${compId}-voiced.mp4`,
      out: `vox-shorts/${slug}/output/${shotFolder}-sfx.mp4`,
      end_s: 45,
      duck: false,
    },
    events: [],
  };

  const initialScriptMd = `# ${params.artist} — ${params.title}\n\n## On-Screen Cards\n- 0.00s: LA HISTORIA OCULTA\n\n## Guion\nLa historia detrás de ${params.title} de ${params.artist}.\n`;

  fs.writeFileSync(path.join(projDir, 'beats.json'), JSON.stringify(initialBeats, null, 2), 'utf8');
  fs.writeFileSync(path.join(projDir, 'scenes.json'), JSON.stringify(initialScenes, null, 2), 'utf8');
  fs.writeFileSync(path.join(projDir, 'sfx-plan.json'), JSON.stringify(initialSfx, null, 2), 'utf8');
  fs.writeFileSync(path.join(projDir, 'script.md'), initialScriptMd, 'utf8');
  fs.writeFileSync(
    path.join(projDir, 'studio-meta.json'),
    JSON.stringify({ mode, youtubeUrl: params.youtubeUrl || '', musicBed: 'ambient-pad' }, null, 2),
    'utf8'
  );

  return getShortProject(slug)!;
}

export function saveShortProject(
  slug: string,
  updates: {
    scriptMd?: string;
    beats?: ShortBeatsJson | null;
    scenes?: ModularVoxSpec | null;
    sfxPlan?: SfxPlanJson | null;
    mode?: ShortProjectMode;
    youtubeUrl?: string;
    musicBed?: string;
    hookOptions?: ShortHookOption[];
  }
): ShortProjectDetail | null {
  const loc = findProjectLocation(slug);
  if (!loc) return null;
  const projDir = loc.projDir;

  const existingMeta = readJsonSafe<StudioMetaSidecar>(path.join(projDir, 'studio-meta.json')) || {};
  const nextMeta: StudioMetaSidecar = {
    mode: updates.mode ?? existingMeta.mode ?? 'modular',
    youtubeUrl: updates.youtubeUrl ?? existingMeta.youtubeUrl,
    musicBed: updates.musicBed ?? existingMeta.musicBed ?? 'ambient-pad',
    hookOptions: updates.hookOptions ?? existingMeta.hookOptions,
  };
  fs.writeFileSync(path.join(projDir, 'studio-meta.json'), JSON.stringify(nextMeta, null, 2), 'utf8');

  if (typeof updates.scriptMd === 'string') {
    fs.writeFileSync(path.join(projDir, 'script.md'), updates.scriptMd, 'utf8');
  }
  if (updates.beats) {
    fs.writeFileSync(path.join(projDir, 'beats.json'), JSON.stringify(updates.beats, null, 2), 'utf8');
  }
  if (updates.scenes) {
    const syncedScenes: ModularVoxSpec = {
      ...updates.scenes,
      voFallback: updates.beats?.vo?.map((v) => ({ text: v.text, start: v.start, end: v.end })) || updates.scenes.voFallback,
    };
    fs.writeFileSync(path.join(projDir, 'scenes.json'), JSON.stringify(syncedScenes, null, 2), 'utf8');
  }
  if (updates.sfxPlan) {
    fs.writeFileSync(path.join(projDir, 'sfx-plan.json'), JSON.stringify(updates.sfxPlan, null, 2), 'utf8');
  }

  return getShortProject(slug);
}

/**
 * Hydrates an editable scenes.json from an older artisanal project (beats.json + script.md + layers/).
 */
export function hydrateModularSpecFromLegacy(slug: string): ModularVoxSpec | null {
  const detail = getShortProject(slug);
  if (!detail) return null;
  if (detail.scenes) return detail.scenes;

  const durationSec = detail.beats?.format?.durationSec || detail.durationSec || 50;
  const vo = detail.beats?.vo || [];

  // Parse ## On-Screen Cards lines if present
  const cards: ModularVoxSpec['onScreenCards'] = [];
  const cardSection = detail.scriptMd.match(/##\s+On-Screen Cards([\s\S]*?)(?:\n##\s|$)/i)?.[1];
  if (cardSection) {
    for (const rawLine of cardSection.split('\n')) {
      const m = rawLine.match(/(\d+(?:\.\d+)?)s\s*(?:\[(hook|beat)\])?\s*:?\s*(.+)$/i);
      if (m) {
        const fromSec = Number(m[1]);
        const variant = m[2]?.toLowerCase() === 'beat' ? 'beat' : fromSec === 0 ? 'hook' : 'beat';
        const parts = m[3].split('|').map((s) => s.trim());
        cards.push({
          fromSec,
          durationSec: 3.0,
          variant,
          kicker: parts.length > 1 ? parts[0] : `${detail.artist.toUpperCase()}`,
          text: parts.length > 1 ? parts.slice(1).join(' ') : parts[0],
        });
      }
    }
  }
  if (cards.length === 0) {
    cards.push({
      fromSec: 0,
      durationSec: 3.2,
      variant: 'hook',
      kicker: detail.artist.toUpperCase(),
      text: detail.title.toUpperCase(),
    });
  }

  const layerImages = detail.generatedLayers
    .map((l) => l.name)
    .filter((name) => name !== 'cover.jpg' && !name.includes('_raw'));

  const scenes: ModularScene[] = [];
  const introEnd = Math.min(7.5, Math.max(4.5, durationSec * 0.16));
  scenes.push({
    id: 'intro',
    type: 'vinyl-intro',
    startSec: 0,
    endSec: Number(introEnd.toFixed(2)),
    headline: detail.title,
    subtitle: detail.artist,
  });

  const closingStart = Math.max(introEnd + 4, durationSec - 6.5);
  const middleSlots = Math.max(1, layerImages.length);
  const span = (closingStart - introEnd) / middleSlots;

  for (let i = 0; i < middleSlots; i++) {
    const startSec = Number((introEnd + i * span).toFixed(2));
    const endSec = Number((introEnd + (i + 1) * span).toFixed(2));
    const imgFile = layerImages[i];
    const matchingLine = vo.find((v) => v.start >= startSec - 1 && v.start <= endSec);
    scenes.push({
      id: `scene_${i + 1}`,
      type: 'photo-card',
      startSec,
      endSec,
      kicker: `${detail.artist.toUpperCase()}`,
      headline: matchingLine ? matchingLine.text.slice(0, 46) : detail.title,
      imageFile: imgFile || 'cover.jpg',
    });
  }

  scenes.push({
    id: 'closing',
    type: 'closing-loop',
    startSec: Number(closingStart.toFixed(2)),
    endSec: Number(durationSec.toFixed(2)),
    headline: detail.title,
    subtitle: '@stardustletras',
  });

  const spec: ModularVoxSpec = {
    projectId: detail.slug,
    compositionId: detail.compositionId,
    title: detail.title,
    artist: detail.artist,
    year: detail.year,
    bpm: 96,
    durationSec,
    coverFile: 'cover.jpg',
    onScreenCards: cards,
    scenes,
    voFallback: vo.map((v) => ({ text: v.text, start: v.start, end: v.end })),
  };

  saveShortProject(slug, { mode: 'modular', scenes: spec });
  return spec;
}

export function readBrandContext(): {
  voiceMd: string;
  brandMd: string;
  sfxCatalog: Array<{ id: string; category: string; tags: string[]; duration_s: number }>;
  musicCatalog: Array<{ id: string; category: string; tags: string[] }>;
} {
  const content = getContentDir();
  const voicePath = path.join(getInstagramDir(), 'voice.md');
  const brandPath = path.join(getBrandDir(), 'BRAND.md');
  const sfxPath = path.join(content, 'media', 'library', 'sfx', 'catalog.json');
  const musicPath = path.join(content, 'media', 'library', 'music', 'catalog.json');

  const voiceMd = fs.existsSync(voicePath) ? fs.readFileSync(voicePath, 'utf8') : '';
  const brandMd = fs.existsSync(brandPath) ? fs.readFileSync(brandPath, 'utf8') : '';

  const sfxRaw = readJsonSafe<{ clips?: Array<{ id: string; category: string; tags: string[]; duration_s: number }> }>(sfxPath);
  const musicRaw = readJsonSafe<{ clips?: Array<{ id: string; category: string; tags: string[] }> }>(musicPath);

  return {
    voiceMd,
    brandMd,
    sfxCatalog: (sfxRaw?.clips || []).map((c) => ({
      id: c.id,
      category: c.category,
      tags: c.tags || [],
      duration_s: c.duration_s || 0.6,
    })),
    musicCatalog: (musicRaw?.clips || []).map((c) => ({
      id: c.id,
      category: c.category,
      tags: c.tags || [],
    })),
  };
}

export function appendInstagramLog(entry: {
  slug: string;
  title: string;
  artist: string;
  hookFormula?: string;
  onScreenHook?: string;
}): { ok: boolean; logPath: string } {
  const igDir = getInstagramDir();
  fs.mkdirSync(igDir, { recursive: true });
  const logPath = path.join(igDir, 'log.md');
  const dateStr = new Date().toISOString().slice(0, 10);
  const line = `\n- **${dateStr}** | \`${entry.slug}\` | ${entry.artist} — ${entry.title} | Formula: ${entry.hookFormula || 'editorial'} | On-screen: "${entry.onScreenHook || ''}"`;

  if (!fs.existsSync(logPath)) {
    fs.writeFileSync(logPath, `# Instagram Publishing Log (@stardustletras)\n${line}\n`, 'utf8');
  } else {
    fs.appendFileSync(logPath, `${line}\n`, 'utf8');
  }
  return { ok: true, logPath };
}

function persistShortJob(job: ShortJobState): void {
  try {
    fs.mkdirSync(JOBS_DIR, { recursive: true });
    fs.writeFileSync(path.join(JOBS_DIR, `${job.id}.json`), JSON.stringify(job, null, 2), 'utf8');
  } catch (err) {
    console.warn('[shortsBridge] Error persistiendo job:', err);
  }
}

export function getShortJob(jobId: string): ShortJobState | null {
  const inMem = jobsMap.get(jobId);
  if (inMem) return inMem;
  const disk = readJsonSafe<ShortJobState>(path.join(JOBS_DIR, `${jobId}.json`));
  if (disk) {
    jobsMap.set(jobId, disk);
    return disk;
  }
  return null;
}

function getAvailablePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 3199;
      server.close(() => resolve(port));
    });
  });
}

function appendJobLog(job: ShortJobState, msg: string) {
  const lines = msg
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter(Boolean);
  if (lines.length === 0) return;
  job.logs = [...job.logs, ...lines].slice(-120);
  job.updatedAt = Date.now();
  persistShortJob(job);
}

function runSubprocess(
  command: string,
  args: string[],
  cwd: string,
  job: ShortJobState
): Promise<void> {
  return new Promise((resolve, reject) => {
    appendJobLog(job, `$ ${command} ${args.join(' ')}`);
    const isWinCmd = process.platform === 'win32' && (command === 'npm' || command === 'npx');
    const child = spawn(command, args, {
      cwd,
      shell: isWinCmd,
      windowsHide: true,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
    });

    child.stdout?.on('data', (chunk) => appendJobLog(job, chunk.toString()));
    child.stderr?.on('data', (chunk) => appendJobLog(job, chunk.toString()));
    child.on('error', (err) => reject(err));
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Proceso "${command} ${args[0] ?? ''}" terminó con código ${code}`));
    });
  });
}

function createJobRecord(slug: string, kind: ShortJobState['kind'], initialStage: string): ShortJobState {
  const job: ShortJobState = {
    id: `shorts-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    slug,
    kind,
    status: 'running',
    stage: initialStage,
    progress: 5,
    logs: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  jobsMap.set(job.id, job);
  persistShortJob(job);
  return job;
}

export function startGate1QaJob(
  slug: string,
  options: { youtubeUrl?: string; imageModel?: 'fast' | 'pro'; forceImages?: boolean }
): ShortJobState {
  const content = getContentDir();
  const pipeline = getPipelineDir();
  const detail = getShortProject(slug);
  if (!detail) {
    throw new Error(`Proyecto ${slug} no encontrado.`);
  }

  const job = createJobRecord(slug, 'gate1_qa', 'Preparando audio e imágenes (Gate 1)...');
  const imageModel = options.imageModel || 'fast';

  (async () => {
    try {
      const ytUrl = options.youtubeUrl?.trim() || detail.youtubeUrl?.trim();
      const songMp3 = path.join(content, 'media', 'projects', slug, 'song.mp3');

      if (ytUrl && !fs.existsSync(songMp3)) {
        job.stage = 'Descargando audio de canción (yt_download.py)...';
        job.progress = 20;
        persistShortJob(job);
        await runSubprocess(
          'python',
          [
            path.join(pipeline, 'yt_download.py'),
            ytUrl,
            '--mode',
            'audio',
            '--audio-format',
            'mp3',
            '--project',
            slug,
            '--name',
            'song',
          ],
          content,
          job
        );
      }

      if (detail.scenes?.scenes?.length) {
        const imageScenes = detail.scenes.scenes.filter((s) => s.imageFile && s.imagePrompt);
        let done = 0;
        for (const sc of imageScenes) {
          const outImg = path.join(content, 'media', 'projects', slug, 'layers', sc.imageFile!);
          if (!fs.existsSync(outImg) || options.forceImages) {
            job.stage = `Generando ilustración (${done + 1}/${imageScenes.length}): ${sc.id}`;
            job.progress = 30 + Math.round((done / Math.max(1, imageScenes.length)) * 60);
            persistShortJob(job);
            await runSubprocess(
              'python',
              [
                path.join(pipeline, 'gen_image.py'),
                '--prompt',
                sc.imagePrompt!,
                '--model',
                imageModel,
                '--aspect',
                '16:9',
                '--out',
                `media/projects/${slug}/layers/${sc.imageFile!}`,
              ],
              content,
              job
            );
          }
          done++;
        }
      }

      job.status = 'completed';
      job.progress = 100;
      job.stage = 'Audio y capas listos para previsualizar en vivo.';
      persistShortJob(job);
    } catch (err: unknown) {
      const e = err as Error;
      job.status = 'error';
      job.error = e.message || 'Error en Gate 1';
      job.stage = 'Error en Gate 1';
      appendJobLog(job, `ERROR: ${job.error}`);
    }
  })();

  return job;
}

export function startRerollImageJob(
  slug: string,
  options: { sceneId: string; prompt: string; model?: 'fast' | 'pro' }
): ShortJobState {
  const content = getContentDir();
  const pipeline = getPipelineDir();
  const detail = getShortProject(slug);
  if (!detail || !detail.scenes) {
    throw new Error(`Proyecto ${slug} o scenes.json no encontrado.`);
  }

  const sceneIdx = detail.scenes.scenes.findIndex((s) => s.id === options.sceneId);
  if (sceneIdx === -1) {
    throw new Error(`Escena ${options.sceneId} no encontrada.`);
  }

  const scene = detail.scenes.scenes[sceneIdx];
  const imageFile = scene.imageFile || `${scene.id}.png`;
  detail.scenes.scenes[sceneIdx] = { ...scene, imageFile, imagePrompt: options.prompt };
  saveShortProject(slug, { scenes: detail.scenes });

  const job = createJobRecord(slug, 'reroll_image', `Re-generando imagen de ${scene.id}...`);
  const model = options.model || 'fast';

  (async () => {
    try {
      await runSubprocess(
        'python',
        [
          path.join(pipeline, 'gen_image.py'),
          '--prompt',
          options.prompt,
          '--model',
          model,
          '--aspect',
          '16:9',
          '--out',
          `media/projects/${slug}/layers/${imageFile}`,
        ],
        content,
        job
      );

      job.status = 'completed';
      job.progress = 100;
      job.stage = `Imagen de ${scene.id} actualizada.`;
      persistShortJob(job);
    } catch (err: unknown) {
      const e = err as Error;
      job.status = 'error';
      job.error = e.message || 'Error re-generando imagen';
      job.stage = 'Error re-generando imagen';
      appendJobLog(job, `ERROR: ${job.error}`);
    }
  })();

  return job;
}

export function startRenderVideoJob(
  slug: string,
  options: { origin?: string }
): ShortJobState {
  const repoRoot = getRepoRoot();
  const content = getContentDir();
  const loc = findProjectLocation(slug);
  const detail = getShortProject(slug);
  if (!detail || !loc) {
    throw new Error(`Proyecto ${slug} no encontrado.`);
  }

  const job = createJobRecord(slug, 'render_video', 'Renderizando video 1080×1920 (sin voz)...');
  const baseOrigin = (options.origin || 'http://localhost:3000').replace(/\/$/, '');

  (async () => {
    try {
      const outDir = path.join(loc.projDir, 'output');
      fs.mkdirSync(outDir, { recursive: true });
      const previewMp4Rel = `${loc.dirName}/${slug}/output/${detail.compositionId}-preview.mp4`;
      const previewMp4Abs = path.join(content, previewMp4Rel);
      const propsPath = path.join(JOBS_DIR, `shorts-preview-props-${job.id}.json`);
      fs.mkdirSync(JOBS_DIR, { recursive: true });
      fs.writeFileSync(
        propsPath,
        JSON.stringify(
          {
            spec: detail.scenes || hydrateModularSpecFromLegacy(slug),
            vo: detail.beats?.vo || [],
            assetBaseUrl: `${baseOrigin}/api/shorts/asset?path=`,
            previewSafeZone: 'none',
          },
          null,
          2
        ),
        'utf8'
      );

      job.stage = 'Renderizando video preview 1080×1920 con Remotion...';
      job.progress = 25;
      persistShortJob(job);

      const cliScript = path.join(repoRoot, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
      const entryPoint = path.join(repoRoot, 'remotion', 'index.ts');
      const renderPort = await getAvailablePort();
      await runSubprocess(
        process.execPath,
        [
          cliScript,
          'render',
          entryPoint,
          'StardustShort',
          previewMp4Abs,
          `--props=${propsPath}`,
          `--port=${renderPort}`,
          '--public-dir=songs',
          '--overwrite',
          '--concurrency=4',
          '--x264-preset=veryfast',
          '--gl=angle',
          '--image-format=jpeg',
          '--jpeg-quality=88',
          '--pixel-format=yuv420p',
        ],
        repoRoot,
        job
      );

      job.status = 'completed';
      job.progress = 100;
      job.stage = 'Video preview listo para revisar y aprobar voces.';
      persistShortJob(job);
    } catch (err: unknown) {
      const e = err as Error;
      job.status = 'error';
      job.error = e.message || 'Error renderizando video preview';
      job.stage = 'Error en render de video';
      appendJobLog(job, `ERROR: ${job.error}`);
    }
  })();

  return job;
}

export function startGate2RenderJob(
  slug: string,
  options: { musicBed?: string; origin?: string }
): ShortJobState {
  const repoRoot = getRepoRoot();
  const content = getContentDir();
  const pipeline = getPipelineDir();
  const loc = findProjectLocation(slug);
  const detail = getShortProject(slug);
  if (!detail || !loc) {
    throw new Error(`Proyecto ${slug} no encontrado.`);
  }

  const job = createJobRecord(slug, 'gate2_render', 'Generando voz ElevenLabs (gen_voice.py)...');
  const musicBed = options.musicBed !== undefined ? options.musicBed : detail.musicBed || 'ambient-pad';
  const baseOrigin = (options.origin || 'http://localhost:3000').replace(/\/$/, '');

  (async () => {
    try {
      const beatsRel = `${loc.dirName}/${slug}/beats.json`;
      const voGenRel = `${loc.dirName}/${slug}/voice/vo.gen.ts`;

      // 1. Generate ElevenLabs voiceover + emit real word-level vo.gen.ts inside project voice/
      await runSubprocess(
        'python',
        [path.join(pipeline, 'gen_voice.py'), '--beats', beatsRel, '--emit-ts', voGenRel],
        content,
        job
      );

      const updatedBeats = readJsonSafe<ShortBeatsJson>(path.join(loc.projDir, 'beats.json'));
      let renderSpec = detail.scenes;
      if (renderSpec && updatedBeats?.vo?.length) {
        const lastEnd = updatedBeats.vo[updatedBeats.vo.length - 1].end;
        const nextDur = Math.max(renderSpec.durationSec, Math.min(58, Math.ceil(lastEnd + 2)));
        renderSpec = {
          ...renderSpec,
          durationSec: nextDur,
          voFallback: updatedBeats.vo.map((v) => ({ text: v.text, start: v.start, end: v.end })),
        };
        if (renderSpec.scenes.length > 0) {
          renderSpec.scenes[renderSpec.scenes.length - 1].endSec = nextDur;
        }
        saveShortProject(slug, { scenes: renderSpec, musicBed });
      }

      // 2. Render MP4 via unified Remotion 4.0.538 CLI (StardustShort composition)
      const outDir = path.join(loc.projDir, 'output');
      fs.mkdirSync(outDir, { recursive: true });
      const rawMp4Rel = `${loc.dirName}/${slug}/output/${detail.compositionId}-raw.mp4`;
      const rawMp4Abs = path.join(content, rawMp4Rel);
      const propsPath = path.join(JOBS_DIR, `shorts-props-${job.id}.json`);
      fs.mkdirSync(JOBS_DIR, { recursive: true });
      fs.writeFileSync(
        propsPath,
        JSON.stringify(
          {
            spec: renderSpec || hydrateModularSpecFromLegacy(slug),
            vo: updatedBeats?.vo || [],
            assetBaseUrl: `${baseOrigin}/api/shorts/asset?path=`,
            previewSafeZone: 'none',
          },
          null,
          2
        ),
        'utf8'
      );

      job.stage = 'Renderizando Short 1080x1920 con motor unificado Remotion...';
      job.progress = 38;
      persistShortJob(job);

      const cliScript = path.join(repoRoot, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
      const entryPoint = path.join(repoRoot, 'remotion', 'index.ts');
      const renderPort = await getAvailablePort();
      await runSubprocess(
        process.execPath,
        [
          cliScript,
          'render',
          entryPoint,
          'StardustShort',
          rawMp4Abs,
          `--props=${propsPath}`,
          `--port=${renderPort}`,
          '--public-dir=songs',
          '--overwrite',
          '--concurrency=4',
          '--x264-preset=veryfast',
          '--gl=angle',
          '--image-format=jpeg',
          '--jpeg-quality=88',
          '--pixel-format=yuv420p',
        ],
        repoRoot,
        job
      );

      // 3. Mux voice onto rendered MP4
      job.stage = 'Sincronizando voz sobre MP4...';
      job.progress = 68;
      persistShortJob(job);
      const voicedMp4Rel = `${loc.dirName}/${slug}/output/${detail.compositionId}-raw-voiced.mp4`;
      await runSubprocess(
        'python',
        [path.join(pipeline, 'gen_voice.py'), '--beats', beatsRel, '--mux', rawMp4Rel],
        content,
        job
      );

      let currentMp4Rel = voicedMp4Rel;

      // 4. Mix SFX if sfx-plan.json has valid events
      const sfxPlan = readJsonSafe<SfxPlanJson>(path.join(loc.projDir, 'sfx-plan.json'));
      if (sfxPlan && Array.isArray(sfxPlan.events) && sfxPlan.events.length > 0) {
        job.stage = 'Mezclando efectos sonoros (mix_sfx.py)...';
        job.progress = 80;
        persistShortJob(job);
        const sfxOutRel = `${loc.dirName}/${slug}/output/${detail.shotFolder}-sfx.mp4`;
        const syncedPlan: SfxPlanJson = {
          ...sfxPlan,
          master: voicedMp4Rel,
          render: {
            ...sfxPlan.render,
            preview: voicedMp4Rel,
            out: sfxOutRel,
            end_s: updatedBeats?.format?.durationSec || detail.durationSec,
          },
        };
        fs.writeFileSync(path.join(loc.projDir, 'sfx-plan.json'), JSON.stringify(syncedPlan, null, 2), 'utf8');
        await runSubprocess(
          'python',
          [path.join(pipeline, 'mix_sfx.py'), `${loc.dirName}/${slug}/sfx-plan.json`],
          content,
          job
        );
        currentMp4Rel = sfxOutRel;
      }

      // 5. Mix background music bed or copy to final output
      const finalOutRel = `${loc.dirName}/${slug}/output/${slug}-final.mp4`;
      if (musicBed && musicBed !== 'none') {
        job.stage = `Añadiendo cama musical (${musicBed}) con ducking...`;
        job.progress = 90;
        persistShortJob(job);
        await runSubprocess(
          'python',
          [path.join(pipeline, 'mix_music.py'), '--bed', musicBed, '--base', currentMp4Rel, '--out', finalOutRel],
          content,
          job
        );
      } else {
        fs.copyFileSync(
          path.join(/*turbopackIgnore: true*/ content, currentMp4Rel),
          path.join(/*turbopackIgnore: true*/ content, finalOutRel)
        );
      }

      job.status = 'completed';
      job.progress = 100;
      job.stage = 'Short finalizado y listo para descarga/publicación.';
      persistShortJob(job);
    } catch (err: unknown) {
      const e = err as Error;
      job.status = 'error';
      job.error = e.message || 'Error en render final (Gate 2)';
      job.stage = 'Error en Gate 2';
      appendJobLog(job, `ERROR: ${job.error}`);
    }
  })();

  return job;
}
