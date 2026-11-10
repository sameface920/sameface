import { z } from 'zod';

export const ASPECT_RATIOS = ['9:16', '16:9', '1:1'] as const;

export const AspectRatioSchema = z.enum(ASPECT_RATIOS).describe(
  'Video/image aspect ratio.'
);

export type AspectRatio = z.infer<typeof AspectRatioSchema>;

export const JOB_TYPES = [
  'character_candidates',
  'episode_render',
  'scene_regenerate',
] as const;

export const JobTypeSchema = z.enum(JOB_TYPES).describe(
  'The kind of work a job performs.'
);

export type JobType = z.infer<typeof JobTypeSchema>;

export const JOB_STATUSES = [
  'created',
  'reserved',
  'queued',
  'running',
  'succeeded',
  'failed',
  'cancelled',
] as const;

export const JobStatusSchema = z.enum(JOB_STATUSES).describe(
  'Job lifecycle status.'
);

export type JobStatus = z.infer<typeof JobStatusSchema>;

export const JOB_STEP_NAMES = [
  'plan_scenes',
  'keyframe',
  'clip',
  'voice',
  'compose',
  'qa_moderation',
  'finalize',
] as const;

export const JobStepNameSchema = z.enum(JOB_STEP_NAMES).describe(
  'Named step within a job pipeline.'
);

export type JobStepName = z.infer<typeof JobStepNameSchema>;

export const STEP_STATUSES = [
  'pending',
  'running',
  'succeeded',
  'failed',
  'skipped',
] as const;

export const StepStatusSchema = z.enum(STEP_STATUSES).describe(
  'Status of a single job step.'
);

export type StepStatus = z.infer<typeof StepStatusSchema>;
