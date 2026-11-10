import { describe, it, expect } from 'vitest';
import {
  CharacterDocSchema,
  CharacterProfileVersionDocSchema,
  CharacterCreateInputSchema,
  CharacterUpdateInputSchema,
  canonicalizeStructuredDescription,
} from '../../src/entities/character.js';

describe('Character entity', () => {
  const validDesc = {
    face: 'Brown eyes, sharp jawline',
    body: 'Athletic, 180cm',
    outfit: 'Blue cybernetic jacket',
    colors: ['#0000ff', '#ffffff'],
    accessories: ['Watch', 'Glasses'],
  };

  const validProfileVersion = {
    version: 1,
    characterId: 'char_1234567890abcdef',
    workspaceId: 'ws_1234567890abcdef',
    structuredDescription: validDesc,
    styleId: 'chibi' as const,
    seed: 42,
    negativeConstraints: [],
    referenceAssetIds: ['ast_1234567890abcdef'],
    consistencyThreshold: 85,
    contentHash: 'a'.repeat(64),
    createdBy: 'usr_1234567890abcdef',
    createdAt: new Date(),
    schemaVersion: 1,
  };

  const validCharacter = {
    id: 'char_1234567890abcdef',
    workspaceId: 'ws_1234567890abcdef',
    name: 'Neo',
    description: 'The One',
    status: 'ready' as const,
    styleId: 'chibi',
    activeProfileVersion: 1,
    thumbnailAssetId: 'ast_1234567890abcdef',
    createdAt: new Date(),
    updatedAt: new Date(),
    schemaVersion: 1,
  };

  it('accepts valid character document', () => {
    expect(() => CharacterDocSchema.parse(validCharacter)).not.toThrow();
  });

  it('accepts valid profile version document', () => {
    expect(() => CharacterProfileVersionDocSchema.parse(validProfileVersion)).not.toThrow();
  });

  it('accepts valid character create input', () => {
    const input = CharacterCreateInputSchema.parse({
      name: 'Trinity',
      description: 'Hacker and fighter',
      styleId: 'comic',
    });
    expect(input.name).toBe('Trinity');
  });

  it('accepts partial update input and rejects empty update', () => {
    expect(() => CharacterUpdateInputSchema.parse({ name: 'Neo 2.0' })).not.toThrow();
    expect(() => CharacterUpdateInputSchema.parse({})).toThrow();
  });

  describe('canonicalizeStructuredDescription', () => {
    it('produces deterministic JSON regardless of key/array order', () => {
      const desc1 = {
        face: 'round',
        body: 'slim',
        outfit: 'suit',
        colors: ['#ffffff', '#000000'],
        accessories: ['hat', 'cane'],
      };
      const desc2 = {
        outfit: 'suit',
        face: 'round',
        body: 'slim',
        accessories: ['cane', 'hat'],
        colors: ['#000000', '#ffffff'],
      };
      expect(canonicalizeStructuredDescription(desc1)).toBe(
        canonicalizeStructuredDescription(desc2)
      );
    });
  });
});
