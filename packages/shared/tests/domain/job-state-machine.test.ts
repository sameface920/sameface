import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  canTransition,
  nextStatesOf,
  isTerminal,
  creditEffectOf,
  canReachTerminal,
  JOB_TRANSITIONS,
  TERMINAL_JOB_STATUSES,
} from '../../src/domain/job-state-machine.js';
import type { JobStatus } from '../../src/enums/aspects.js';

const ALL_STATUSES: JobStatus[] = [
  'created', 'reserved', 'queued', 'running', 'succeeded', 'failed', 'cancelled',
];

describe('Job state machine', () => {
  describe('canTransition', () => {
    it('allows created → reserved', () => expect(canTransition('created', 'reserved')).toBe(true));
    it('allows running → succeeded', () => expect(canTransition('running', 'succeeded')).toBe(true));
    it('allows running → failed', () => expect(canTransition('running', 'failed')).toBe(true));
    it('denies succeeded → failed (terminal)', () => expect(canTransition('succeeded', 'failed')).toBe(false));
    it('denies failed → running', () => expect(canTransition('failed', 'running')).toBe(false));
    it('denies created → succeeded', () => expect(canTransition('created', 'succeeded')).toBe(false));
  });

  describe('isTerminal', () => {
    it('marks succeeded as terminal', () => expect(isTerminal('succeeded')).toBe(true));
    it('marks failed as terminal', () => expect(isTerminal('failed')).toBe(true));
    it('marks cancelled as terminal', () => expect(isTerminal('cancelled')).toBe(true));
    it('marks created as non-terminal', () => expect(isTerminal('created')).toBe(false));
    it('marks running as non-terminal', () => expect(isTerminal('running')).toBe(false));
  });

  describe('creditEffectOf', () => {
    it('reserve for created→reserved', () => {
      expect(creditEffectOf('created', 'reserved')).toBe('reserve');
    });
    it('commit for running→succeeded', () => {
      expect(creditEffectOf('running', 'succeeded')).toBe('commit');
    });
    it('release for running→failed', () => {
      expect(creditEffectOf('running', 'failed')).toBe('release');
    });
    it('release for running→cancelled', () => {
      expect(creditEffectOf('running', 'cancelled')).toBe('release');
    });
    it('none for created→cancelled', () => {
      expect(creditEffectOf('created', 'cancelled')).toBe('none');
    });
    it('undefined for invalid transition', () => {
      expect(creditEffectOf('succeeded', 'failed')).toBeUndefined();
    });
  });

  describe('canReachTerminal', () => {
    it('all non-terminal statuses can reach terminal', () => {
      const nonTerminal = ALL_STATUSES.filter((s) => !isTerminal(s));
      for (const s of nonTerminal) {
        expect(canReachTerminal(s), `${s} should be able to reach terminal`).toBe(true);
      }
    });

    it('terminal statuses return true (already terminal)', () => {
      for (const s of TERMINAL_JOB_STATUSES) {
        expect(canReachTerminal(s)).toBe(true);
      }
    });
  });

  describe('Property: terminal states have no outgoing transitions', () => {
    it('verified for all terminal states', () => {
      for (const terminal of TERMINAL_JOB_STATUSES) {
        const next = nextStatesOf(terminal);
        expect(next, `${terminal} should have no outgoing transitions`).toHaveLength(0);
      }
    });
  });

  describe('Property: exactly one of commit/release per valid path', () => {
    // Test the two canonical paths
    const successPath: JobStatus[] = ['created', 'reserved', 'queued', 'running', 'succeeded'];
    const failPath: JobStatus[] = ['created', 'reserved', 'queued', 'running', 'failed'];
    const cancelPath: JobStatus[] = ['created', 'reserved', 'queued', 'cancelled'];

    function countEffects(path: JobStatus[], effect: string): number {
      let count = 0;
      for (let i = 0; i < path.length - 1; i++) {
        const from = path[i];
        const to = path[i + 1];
        if (from && to && creditEffectOf(from, to) === effect) count++;
      }
      return count;
    }

    it('success path: exactly 1 commit, 0 releases', () => {
      expect(countEffects(successPath, 'commit')).toBe(1);
      expect(countEffects(successPath, 'release')).toBe(0);
    });

    it('fail path: exactly 1 release, 0 commits', () => {
      expect(countEffects(failPath, 'release')).toBe(1);
      expect(countEffects(failPath, 'commit')).toBe(0);
    });

    it('early cancel path: exactly 1 release, 0 commits', () => {
      expect(countEffects(cancelPath, 'release')).toBe(1);
      expect(countEffects(cancelPath, 'commit')).toBe(0);
    });
  });

  describe('Property: all listed transitions are valid canTransition calls', () => {
    it('verified for all JOB_TRANSITIONS entries', () => {
      for (const t of JOB_TRANSITIONS) {
        expect(canTransition(t.from, t.to)).toBe(true);
      }
    });
  });

  describe('fast-check: no sequence of valid transitions produces both commit and release', () => {
    it('verified with property test', () => {
      fc.assert(
        fc.property(
          fc.nat({ max: 6 }),
          (steps) => {
            // Walk a random number of steps from 'created'
            let current: JobStatus = 'created';
            let commits = 0;
            let releases = 0;
            for (let i = 0; i <= steps; i++) {
              const nexts = nextStatesOf(current);
              if (nexts.length === 0) break;
              const next = nexts[0];
              if (next === undefined) break;
              const effect = creditEffectOf(current, next);
              if (effect === 'commit') commits++;
              if (effect === 'release') releases++;
              current = next;
            }
            return !(commits > 0 && releases > 0);
          }
        ),
        { numRuns: 500 }
      );
    });

    it('returns false when status cannot reach terminal', () => {
      expect(canReachTerminal('unknown_nonterminal_status' as any)).toBe(false);
    });
  });
});

