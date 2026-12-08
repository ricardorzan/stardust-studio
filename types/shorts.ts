export type ShortProjectMode = 'modular' | 'artisan';

export type ShortProjectTrack = 'vox' | 'tsx' | 'ai';

export type ShortProjectStage =
  | 'draft'
  | 'script_approved'
  | 'qa_ready'
  | 'qa_approved'
  | 'rendered';

export type ModularSceneType =
  | 'vinyl-intro'
  | 'photo-card'
  | 'daw-rack'
  | 'step-sequencer'
  | 'split-compare'
  | 'lyric-swell'
  | 'kinetic-stat'
  | 'quote-spotlight'
  | 'closing-loop';

export type ShortPresetId = 'nocturnal-archive' | 'editorial-collage' | 'tiktok-kinetic';
export type ShortCaptionStyle = 'kinetic-pop' | 'pill-highlight' | 'editorial-clean' | 'karaoke-glow';
export type ShortMotionIntensity = 'subtle' | 'dynamic' | 'high-energy';
export type ShortTransitionKind = 'whip-slide' | 'editorial-wipe' | 'zoom-fade' | 'flip-card';
export type SafeZonePlatform = 'none' | 'tiktok' | 'reels' | 'shorts' | 'universal';

export interface ShortStyleConfig {
  preset: ShortPresetId;
  accentColor?: string;
  secondaryColor?: string;
  fontScale?: number;
  captionStyle?: ShortCaptionStyle;
  captionSize?: number;
  captionY?: number;
  motionIntensity?: ShortMotionIntensity;
  transition?: ShortTransitionKind;
  showStarfield?: boolean;
  showFilmGrain?: boolean;
  showBpmBars?: boolean;
  showProgressBar?: boolean;
}

export interface ShortBeatWord {
  w: string;
  start: number;
  end: number;
}

export interface ShortBeatVoLine {
  beat: string;
  start: number;
  end: number;
  text: string;
  words?: ShortBeatWord[];
}

export interface ShortBeatsJson {
  id: string;
  title: string;
  composition: string;
  format: {
    width: number;
    height: number;
    fps: number;
    durationSec: number;
  };
  voicePlan?: string;
  vo: ShortBeatVoLine[];
}

export interface ModularDawTrack {
  index: string;
  label: string;
  activeAtSec?: number;
  accent?: 'primary' | 'secondary';
}

export interface ModularScene {
  id: string;
  type: ModularSceneType;
  startSec: number;
  endSec: number;
  kicker?: string;
  headline?: string;
  subtitle?: string;
  imageFile?: string;
  imagePrompt?: string;
  imageTag?: string;
  tracks?: ModularDawTrack[];
  bpm?: number;
  presetName?: string;
  pattern?: Array<'primary' | 'secondary' | 'off'>;
  topLabel?: string;
  bottomLabel?: string;
  lyricEn?: string;
  lyricEs?: string;
  camZoom?: number;
  statValue?: number;
  statPrefix?: string;
  statSuffix?: string;
  statLabel?: string;
  quote?: string;
  quoteAuthor?: string;
  highlightWord?: string;
  calloutText?: string;
}

export interface ModularOnScreenCard {
  fromSec: number;
  durationSec: number;
  variant: 'hook' | 'beat';
  kicker?: string;
  text: string;
}

export interface ModularVoxSpec {
  projectId: string;
  compositionId: string;
  title: string;
  artist: string;
  year?: number;
  bpm?: number;
  durationSec: number;
  coverFile?: string;
  narrativeArc?: string;
  style?: ShortStyleConfig;
  onScreenCards: ModularOnScreenCard[];
  scenes: ModularScene[];
  voFallback?: Array<{ text: string; start: number; end: number }>;
}

export interface SfxPlanEvent {
  at_s: number;
  sfx_id: string;
  gain_db: number;
  optional?: boolean;
  shot?: string;
  cue?: string;
}

export interface SfxPlanJson {
  master: string;
  master_fps: number;
  catalog: string;
  render: {
    preview: string;
    out: string;
    end_s: number;
    duck: boolean;
  };
  note?: string;
  events: SfxPlanEvent[];
}

export interface ShortQaImage {
  name: string;
  frame: number;
  assetUrl: string;
}

export interface ShortOutputVideo {
  name: string;
  kind: 'final' | 'voiced' | 'raw' | 'sfx' | 'preview';
  assetUrl: string;
}

export interface ShortSongIdea {
  id: string;
  title: string;
  artist: string;
  year?: number;
  coverUrl?: string;
  hookHint?: string;
  createdAt: string;
}

export interface ShortProjectSummary {
  slug: string;
  track: ShortProjectTrack;
  compositionId: string;
  shotFolder: string;
  title: string;
  artist: string;
  year?: number;
  mode: ShortProjectMode;
  stage: ShortProjectStage;
  durationSec: number;
  wordCount: number;
  coverAssetUrl?: string;
  qaImages: ShortQaImage[];
  outputVideos: ShortOutputVideo[];
  updatedAt: string;
}

export interface ShortHookOption {
  formula: string;
  spokenHook: string;
  onScreenHook: string;
  kicker: string;
}

export interface ShortProjectDetail extends ShortProjectSummary {
  scriptMd: string;
  beats: ShortBeatsJson | null;
  scenes: ModularVoxSpec | null;
  sfxPlan: SfxPlanJson | null;
  youtubeUrl?: string;
  musicBed?: string;
  hookOptions?: ShortHookOption[];
  hasSongMp3: boolean;
  hasVoGen: boolean;
  voiceAssetUrl?: string;
  generatedLayers: Array<{ name: string; assetUrl: string }>;
  artisanBrief: string;
}

export interface ShortJobState {
  id: string;
  slug: string;
  kind: 'gate1_qa' | 'reroll_image' | 'render_video' | 'generate_voice' | 'gate2_render' | 'download_song';
  status: 'running' | 'completed' | 'error';
  stage: string;
  progress: number;
  logs: string[];
  error?: string;
  createdAt: number;
  updatedAt: number;
}

export interface GeneratedShortDraft {
  narrativeArc?: string;
  hookOptions: ShortHookOption[];
  onScreenCards: ModularOnScreenCard[];
  beats: ShortBeatVoLine[];
  scenes: ModularScene[];
  sfxEvents: SfxPlanEvent[];
  durationSec: number;
  wordCount: number;
  bpm: number;
  year?: number;
  musicBed: string;
}

export interface GeneratedSocialCopy {
  caption: string;
  hashtags: string[];
  stories: Array<{
    frame: number;
    visual: string;
    text: string;
    sticker: string;
  }>;
}
