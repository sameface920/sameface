import { describe, it, expect } from 'vitest';
import {
  AssetDocSchema,
  AssetUploadRequestSchema,
} from '../../src/entities/asset.js';

describe('Asset entity', () => {
  const validAsset = {
    id: 'ast_1234567890abcdef',
    workspaceId: 'ws_1234567890abcdef',
    type: 'reference_image' as const,
    mime: 'image/jpeg',
    bytes: 1024 * 1024, // 1MB
    sha256: 'a'.repeat(64),
    storageKey: 'ws_1234/reference_image/ast_1234.jpg',
    createdBy: 'usr_1234567890abcdef',
    source: 'upload' as const,
    moderation: { status: 'approved' as const },
    expiresAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    schemaVersion: 1,
  };

  it('accepts valid asset document', () => {
    expect(() => AssetDocSchema.parse(validAsset)).not.toThrow();
  });

  it('rejects asset with unsupported mime type', () => {
    const badMime = { ...validAsset, mime: 'application/x-executable' };
    expect(() => AssetDocSchema.parse(badMime)).toThrow();
  });

  it('rejects asset exceeding size limit for its type', () => {
    const oversized = { ...validAsset, bytes: 500 * 1024 * 1024 }; // 500MB > 25MB max
    expect(() => AssetDocSchema.parse(oversized)).toThrow();
  });

  it('validates upload request schema', () => {
    expect(() =>
      AssetUploadRequestSchema.parse({
        type: 'reference_image',
        mime: 'image/png',
        bytes: 2048,
        sha256: 'b'.repeat(64),
      })
    ).not.toThrow();

    // Invalid mime
    expect(() =>
      AssetUploadRequestSchema.parse({
        type: 'reference_image',
        mime: 'text/html',
        bytes: 2048,
        sha256: 'b'.repeat(64),
      })
    ).toThrow();

    // Oversized bytes
    expect(() =>
      AssetUploadRequestSchema.parse({
        type: 'reference_image',
        mime: 'image/png',
        bytes: 100 * 1024 * 1024,
        sha256: 'b'.repeat(64),
      })
    ).toThrow();
  });

});
