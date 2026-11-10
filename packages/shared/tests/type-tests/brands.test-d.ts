import { describe, it } from 'vitest';
import { expectTypeOf } from 'expect-type';
import type { z } from 'zod';
import { UserIdSchema } from '../../src/primitives/ids.js';
import type { UserId, WorkspaceId, CharacterId, JobDoc, JobPublic } from '../../src/index.js';

// ---------------------------------------------------------------------------
// Type-level tests (compiled by tsc/vitest typecheck)
// These tests have no runtime assertions — they fail at compile time.
// ---------------------------------------------------------------------------

describe('Brand type safety', () => {
  it('UserId and WorkspaceId are distinct branded types', () => {
    // Compile-time check: UserId is NOT assignable to WorkspaceId
    expectTypeOf<UserId>().not.toMatchTypeOf<WorkspaceId>();
    expectTypeOf<WorkspaceId>().not.toMatchTypeOf<UserId>();
    expectTypeOf<UserId>().not.toMatchTypeOf<CharacterId>();
  });

  it('UserIdSchema infers UserId branded type', () => {
    type Inferred = z.infer<typeof UserIdSchema>;
    expectTypeOf<Inferred>().toMatchTypeOf<UserId>();
  });

  it('JobPublic does not expose creditsReserved', () => {
    expectTypeOf<JobPublic>().not.toHaveProperty('creditsReserved');
  });

  it('JobPublic does not expose creditsCommitted', () => {
    expectTypeOf<JobPublic>().not.toHaveProperty('creditsCommitted');
  });

  it('JobPublic does not expose lease', () => {
    expectTypeOf<JobPublic>().not.toHaveProperty('lease');
  });

  it('JobPublic does not expose costEstimateMicros', () => {
    expectTypeOf<JobPublic>().not.toHaveProperty('costEstimateMicros');
  });

  it('JobDoc has lease property', () => {
    expectTypeOf<JobDoc>().toHaveProperty('lease');
  });

  it('JobDoc has creditsReserved property', () => {
    expectTypeOf<JobDoc>().toHaveProperty('creditsReserved');
  });
});
