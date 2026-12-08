export type ModularSceneType =
  | 'vinyl-intro'
  | 'photo-card'
  | 'daw-rack'
  | 'step-sequencer'
  | 'split-compare'
  | 'lyric-swell'
  | 'closing-loop';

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
  /** Filename inside media/projects/<projectId>/layers/ */
  imageFile?: string;
  imagePrompt?: string;
  imageTag?: string;
  /** Used by daw-rack */
  tracks?: ModularDawTrack[];
  /** Used by step-sequencer */
  bpm?: number;
  presetName?: string;
  pattern?: Array<'primary' | 'secondary' | 'off'>;
  /** Used by split-compare */
  topLabel?: string;
  bottomLabel?: string;
  /** Used by lyric-swell */
  lyricEn?: string;
  lyricEs?: string;
  /** Clamped to [1.0, MOTION_LIMITS.maxZoom] */
  camZoom?: number;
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
  /** Filename inside media/projects/<projectId>/layers/ (default: cover.jpg) */
  coverFile?: string;
  onScreenCards: ModularOnScreenCard[];
  scenes: ModularScene[];
  /** Estimated VO lines used for QA stills before ElevenLabs vo.gen.ts is generated */
  voFallback?: Array<{ text: string; start: number; end: number }>;
}
