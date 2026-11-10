/**
 * Job state machine.
 *
 * JOB_TRANSITIONS defines every legal status transition.
 * canTransition, nextStatesOf, isTerminal, creditEffectOf are pure functions.
 *
 * Property invariants (enforced by tests):
 *   - No sequence of valid transitions ends in a state with both commit and release
 *   - Terminal states have no outgoing transitions
 *   - Every non-terminal state can reach a terminal state
 *   - Exactly one of commit or release happens per job life cycle
 */
import type { JobStatus } from '../enums/aspects.js';

// ---------------------------------------------------------------------------
// Credit effects
// ---------------------------------------------------------------------------

export type CreditEffect = 'reserve' | 'commit' | 'release' | 'none';

// ---------------------------------------------------------------------------
// Transition table
// ---------------------------------------------------------------------------

export interface JobTransition {
  from: JobStatus;
  to: JobStatus;
  creditEffect: CreditEffect;
}

export const JOB_TRANSITIONS: ReadonlyArray<JobTransition> = [
  { from: 'created', to: 'reserved', creditEffect: 'reserve' },
  { from: 'created', to: 'cancelled', creditEffect: 'none' },
  { from: 'reserved', to: 'queued', creditEffect: 'none' },
  { from: 'reserved', to: 'cancelled', creditEffect: 'release' },
  { from: 'queued', to: 'running', creditEffect: 'none' },
  { from: 'queued', to: 'cancelled', creditEffect: 'release' },
  { from: 'running', to: 'succeeded', creditEffect: 'commit' },
  { from: 'running', to: 'failed', creditEffect: 'release' },
  { from: 'running', to: 'cancelled', creditEffect: 'release' },
] as const;

// ---------------------------------------------------------------------------
// Lookup maps (built once, no mutation)
// ---------------------------------------------------------------------------

type TransitionMap = Map<JobStatus, Array<JobTransition>>;

const FROM_MAP: TransitionMap = (() => {
  const m = new Map<JobStatus, Array<JobTransition>>();
  for (const t of JOB_TRANSITIONS) {
    const existing = m.get(t.from) ?? [];
    existing.push(t);
    m.set(t.from, existing);
  }
  return m;
})();

// ---------------------------------------------------------------------------
// Terminal states
// ---------------------------------------------------------------------------

export const TERMINAL_JOB_STATUSES: ReadonlySet<JobStatus> = new Set<JobStatus>([
  'succeeded',
  'failed',
  'cancelled',
]);

// ---------------------------------------------------------------------------
// Pure functions
// ---------------------------------------------------------------------------

/**
 * Returns true if the transition from → to is listed in JOB_TRANSITIONS.
 */
export function canTransition(from: JobStatus, to: JobStatus): boolean {
  const transitions = FROM_MAP.get(from);
  if (transitions === undefined) return false;
  return transitions.some((t) => t.to === to);
}

/**
 * Returns all valid next states from `status`.
 */
export function nextStatesOf(status: JobStatus): ReadonlyArray<JobStatus> {
  const transitions = FROM_MAP.get(status);
  if (transitions === undefined) return [];
  return transitions.map((t) => t.to);
}

/**
 * Returns true if `status` is a terminal state.
 */
export function isTerminal(status: JobStatus): boolean {
  return TERMINAL_JOB_STATUSES.has(status);
}

/**
 * Returns the credit effect of a transition.
 * Returns undefined if the transition is not valid.
 */
export function creditEffectOf(
  from: JobStatus,
  to: JobStatus
): CreditEffect | undefined {
  const transitions = FROM_MAP.get(from);
  if (transitions === undefined) return undefined;
  return transitions.find((t) => t.to === to)?.creditEffect;
}

/**
 * Returns true if `status` can reach a terminal state through valid transitions.
 * (BFS)
 */
export function canReachTerminal(status: JobStatus): boolean {
  if (isTerminal(status)) return true;
  const visited = new Set<JobStatus>();
  const queue: JobStatus[] = [status];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);

    if (isTerminal(current)) return true;
    for (const next of nextStatesOf(current)) {
      queue.push(next);
    }
  }
  return false;
}
