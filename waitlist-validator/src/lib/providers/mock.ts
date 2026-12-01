// ─────────────────────────────────────────────────────────────
// lib/providers/mock.ts
// MockProvider implementation for Sameface video generation.
// Returns deterministic placeholder images, audio, and video so
// every user flow works end-to-end with clear "Preview mode" badges.
// ─────────────────────────────────────────────────────────────

import {
  VideoGenerationProvider,
  GenerateCharacterInput,
  GenerateCharacterOutput,
  GenerateScenesInput,
  GenerateScenesOutput,
  GenerateVoiceInput,
  GenerateVoiceOutput,
  RenderEpisodeInput,
  RenderEpisodeOutput,
  JobStatusOutput,
  SceneItem,
} from "./types";

export class MockVideoProvider implements VideoGenerationProvider {
  public id = "mock";
  public name = "Sameface Mock Preview Provider";
  public isMock = true;

  // In-memory job tracker for simulated rendering
  private jobs: Map<string, { startTime: number; totalDurationMs: number }> = new Map();

  async generateCharacter(input: GenerateCharacterInput): Promise<GenerateCharacterOutput> {
    // Simulate short network latency
    await new Promise((r) => setTimeout(r, 400));

    const characterId = `char_${Date.now()}`;
    const looks = [
      {
        lookId: `${characterId}_look_1`,
        previewUrl: "/sameface-logo.svg",
        promptDescription: `${input.name} - Front View, signature look in ${input.style} style`,
      },
      {
        lookId: `${characterId}_look_2`,
        previewUrl: "/sameface-logo.svg",
        promptDescription: `${input.name} - 3/4 Turn Action Pose, joyful expression`,
      },
      {
        lookId: `${characterId}_look_3`,
        previewUrl: "/sameface-logo.svg",
        promptDescription: `${input.name} - Close-up Profile, thoughtful expression`,
      },
      {
        lookId: `${characterId}_look_4`,
        previewUrl: "/sameface-logo.svg",
        promptDescription: `${input.name} - Full Body Walking, dynamic perspective`,
      },
    ];

    return {
      characterId,
      name: input.name,
      style: input.style,
      looks,
      status: "ready",
      isMock: true,
    };
  }

  async generateScenes(input: GenerateScenesInput): Promise<GenerateScenesOutput> {
    await new Promise((r) => setTimeout(r, 350));

    // Deconstruct script into 3-4 plausible cartoon scenes
    const lines = input.script
      .split(/[.\n]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const scenes: SceneItem[] = (lines.length > 0 ? lines.slice(0, 4) : [
      "Our hero wakes up to a bright sunny morning in the animated village.",
      "A mysterious map arrives at the door with a glowing compass.",
      "The journey begins across the rainbow forest toward the cloudy peaks.",
    ]).map((text, idx) => ({
      id: `scene_${idx + 1}`,
      sceneNumber: idx + 1,
      scriptText: text,
      visualDescription: `Scene ${idx + 1}: ${input.characterName} in ${input.style} style with locked facial features.`,
      durationSeconds: 5,
      previewImageUrl: "/sameface-logo.svg",
    }));

    return {
      scenes,
      totalDurationSeconds: scenes.reduce((acc, s) => acc + s.durationSeconds, 0),
      isMock: true,
    };
  }

  async generateVoice(input: GenerateVoiceInput): Promise<GenerateVoiceOutput> {
    await new Promise((r) => setTimeout(r, 250));

    const wordCount = input.script.split(/\s+/).length;
    const durationSeconds = Math.max(3, Math.round(wordCount / 2.5));

    return {
      audioUrl: "https://actions.google.com/sounds/v1/cartoon/slide_whistle.ogg",
      durationSeconds,
      isMock: true,
    };
  }

  async renderEpisode(input: RenderEpisodeInput): Promise<RenderEpisodeOutput> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    this.jobs.set(jobId, { startTime: Date.now(), totalDurationMs: 12000 });

    return {
      jobId,
      status: "rendering",
      progressPercent: 15,
      isMock: true,
      estimatedSecondsRemaining: 10,
      thumbnailUrl: "/sameface-logo.svg",
    };
  }

  async getJobStatus(jobId: string): Promise<JobStatusOutput> {
    const tracked = this.jobs.get(jobId);
    if (!tracked) {
      return {
        jobId,
        status: "ready",
        progressPercent: 100,
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        thumbnailUrl: "/sameface-logo.svg",
        isMock: true,
      };
    }

    const elapsed = Date.now() - tracked.startTime;
    const progress = Math.min(100, Math.round((elapsed / tracked.totalDurationMs) * 100));

    if (progress >= 100) {
      return {
        jobId,
        status: "ready",
        progressPercent: 100,
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        thumbnailUrl: "/sameface-logo.svg",
        isMock: true,
      };
    }

    return {
      jobId,
      status: progress > 50 ? "rendering" : "generating_scenes",
      progressPercent: progress,
      isMock: true,
    };
  }
}

export const mockVideoProvider = new MockVideoProvider();
