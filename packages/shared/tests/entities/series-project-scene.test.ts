import { describe, it, expect } from 'vitest';
import {
  SeriesDocSchema,
  SeriesCreateInputSchema,
  SeriesUpdateInputSchema,
} from '../../src/entities/series.js';
import {
  ProjectDocSchema,
  ProjectCreateInputSchema,
  ProjectUpdateInputSchema,
} from '../../src/entities/project.js';
import {
  SceneDocSchema,
  SceneCreateInputSchema,
  SceneUpdateInputSchema,
} from '../../src/entities/scene.js';

describe('Series, Project, and Scene entities', () => {
  describe('Series', () => {
    const validSeries = {
      id: 'ser_1234567890abcdef',
      workspaceId: 'ws_1234567890abcdef',
      title: 'Space Odyssey',
      characterIds: ['char_1234567890abcdef'],
      styleId: 'comic' as const,
      episodeCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    };

    it('validates series document', () => {
      expect(() => SeriesDocSchema.parse(validSeries)).not.toThrow();
    });

    it('validates series create input', () => {
      const input = SeriesCreateInputSchema.parse({
        title: 'Neo Tokyo',
        characterIds: [],
        styleId: 'comic',
      });
      expect(input.title).toBe('Neo Tokyo');
    });

    it('validates series update input', () => {
      expect(() => SeriesUpdateInputSchema.parse({ title: 'New Title' })).not.toThrow();
      expect(() => SeriesUpdateInputSchema.parse({})).toThrow();
    });
  });

  describe('Project (Episode)', () => {
    const validProject = {
      id: 'prj_1234567890abcdef',
      workspaceId: 'ws_1234567890abcdef',
      seriesId: null,
      title: 'Episode 1',
      status: 'draft' as const,
      characterIds: ['char_1234567890abcdef'],
      script: 'Scene 1: In a dark alley...',
      aspect: '16:9' as const,
      voiceSettings: {
        voiceId: 'voice_12345678',
        language: 'en-US',
        speed: 100,
      },
      styleId: 'chibi' as const,
      version: 1,
      sceneCount: 0,
      latestJobId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    };

    it('validates project document', () => {
      expect(() => ProjectDocSchema.parse(validProject)).not.toThrow();
    });

    it('validates project create input', () => {
      const input = ProjectCreateInputSchema.parse({
        title: 'New Episode',
        seriesId: null,
        characterIds: [],
        script: 'First draft script',
        aspect: '9:16',
        voiceSettings: {
          voiceId: 'voice_12345678',
          language: 'en-US',
          speed: 100,
        },
        styleId: 'chibi',
      });
      expect(input.title).toBe('New Episode');
    });

    it('validates project update requires expectedVersion and non-empty patch', () => {
      expect(() =>
        ProjectUpdateInputSchema.parse({
          expectedVersion: 1,
          title: 'Updated Episode',
        })
      ).not.toThrow();

      // Missing expectedVersion
      expect(() =>
        ProjectUpdateInputSchema.parse({
          title: 'Updated Episode',
        } as any)
      ).toThrow();

      // Empty patch (only expectedVersion)
      expect(() =>
        ProjectUpdateInputSchema.parse({
          expectedVersion: 1,
        })
      ).toThrow();
    });
  });

  describe('Scene', () => {
    const validScene = {
      id: 'scn_1234567890abcdef',
      projectId: 'prj_1234567890abcdef',
      orderKey: 'V0',
      text: 'The rain poured down on the neon street.',
      durationSec: 5,
      backgroundRef: null,
      characterId: null,
      keyframeAssetId: null,
      clipAssetId: null,
      voiceAssetId: null,
      moderation: { status: 'approved' as const },
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    };

    it('validates scene document', () => {
      expect(() => SceneDocSchema.parse(validScene)).not.toThrow();
    });

    it('validates scene create input', () => {
      const input = SceneCreateInputSchema.parse({
        orderKey: 'V1',
        text: 'A car approaches.',
        durationSec: 4,
        backgroundRef: null,
        characterId: null,
      });
      expect(input.durationSec).toBe(4);
    });

    it('validates scene update input', () => {
      expect(() => SceneUpdateInputSchema.parse({ text: 'Updated text' })).not.toThrow();
      expect(() => SceneUpdateInputSchema.parse({})).toThrow();
    });
  });
});
