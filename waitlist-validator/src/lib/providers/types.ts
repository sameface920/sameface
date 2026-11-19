// ─────────────────────────────────────────────────────────────
// lib/providers/types.ts
// Provider interface for AI character & video generation backend.
// Designed for seamless swapping between MockProvider and real engines.
// ─────────────────────────────────────────────────────────────

export type CartoonStyleId =
  | "pixar-3d"
  | "modern-2d"
  | "anime"
  | "rubberhose"
  | "comic"
  | "claymation";

export type AspectRatio = "9:16" | "16:9" | "1:1";

export interface CharacterLookOption {
  lookId: string;
  previewUrl: string;
  promptDescription: string;
}

export interface GenerateCharacterInput {
  name: string;
  description: string;
  style: CartoonStyleId;
  referenceImageUrl?: string;
  count?: number; // default 4
}

export interface GenerateCharacterOutput {
  characterId: string;
  name: string;
  style: CartoonStyleId;
  looks: CharacterLookOption[];
  status: "ready" | "failed";
  isMock: boolean;
}

export interface SceneItem {
  id: string;
  sceneNumber: number;
  scriptText: string;
  visualDescription: string;
  durationSeconds: number;
  previewImageUrl?: string;
}

export interface GenerateScenesInput {
  script: string;
  characterId: string;
  characterName: string;
  style: CartoonStyleId;
  aspectRatio: AspectRatio;
  targetDurationSeconds?: number;
}

export interface GenerateScenesOutput {
  scenes: SceneItem[];
  totalDurationSeconds: number;
  isMock: boolean;
}

export interface GenerateVoiceInput {
  script: string;
  voiceId: string;
  language: string;
  emotion?: string;
}

export interface GenerateVoiceOutput {
  audioUrl: string;
  durationSeconds: number;
  phonemes?: Array<{ time: number; viseme: string }>;
  isMock: boolean;
}

export interface RenderEpisodeInput {
  projectId: string;
  title: string;
  characterId: string;
  style: CartoonStyleId;
  aspectRatio: AspectRatio;
  scenes: SceneItem[];
  voiceAudioUrl?: string;
  includeWatermark?: boolean;
}

export type JobStatus = "queued" | "generating_scenes" | "rendering" | "ready" | "failed";

export interface RenderEpisodeOutput {
  jobId: string;
  status: JobStatus;
  progressPercent: number;
  videoUrl?: string;
  thumbnailUrl?: string;
  isMock: boolean;
  estimatedSecondsRemaining?: number;
}

export interface JobStatusOutput {
  jobId: string;
  status: JobStatus;
  progressPercent: number;
  videoUrl?: string;
  thumbnailUrl?: string;
  error?: string;
  isMock: boolean;
}

export interface VideoGenerationProvider {
  id: string;
  name: string;
  isMock: boolean;
  generateCharacter(input: GenerateCharacterInput): Promise<GenerateCharacterOutput>;
  generateScenes(input: GenerateScenesInput): Promise<GenerateScenesOutput>;
  generateVoice(input: GenerateVoiceInput): Promise<GenerateVoiceOutput>;
  renderEpisode(input: RenderEpisodeInput): Promise<RenderEpisodeOutput>;
  getJobStatus(jobId: string): Promise<JobStatusOutput>;
}
