/**
 * User entity — Firestore path: users/{uid}
 *
 * Server-only fields: id, email, emailVerified, defaultWorkspaceId, authProviders,
 *                     legal, flags, deletedAt, createdAt, updatedAt, schemaVersion
 * Client-writable: displayName, locale, theme, onboarding, marketingOptIn
 */
import { z } from 'zod';
import { UserIdSchema, WorkspaceIdSchema } from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { emailSchema, nameSchema, urlSchema, localeSchema } from '../primitives/strings.js';
import { flagsRecordSchema } from '../primitives/records.js';
import { ThemeSchema, AuthProviderSchema } from '../enums/statuses.js';
import { SCHEMA_VERSION_CURRENT } from '../limits.js';

// ---------------------------------------------------------------------------
// Sub-schemas
// ---------------------------------------------------------------------------

export const OnboardingSchema = z
  .object({
    done: z.boolean().describe('Whether the onboarding flow has been completed.'),
    step: z.number().int().min(0).describe('Current onboarding step index.'),
    goal: z.string().max(200).optional().describe('User-stated goal from onboarding.'),
    platform: z.string().max(80).optional().describe('Target platform from onboarding.'),
  })
  .describe('Onboarding flow state.');

export type Onboarding = z.infer<typeof OnboardingSchema>;

export const LegalAcceptanceSchema = z
  .object({
    termsVersion: z.string().max(20).describe('Version of Terms accepted.'),
    privacyVersion: z.string().max(20).describe('Version of Privacy Policy accepted.'),
    acceptedAt: TimestampSchema.describe('When the user accepted. PII — server-set.'),
  })
  .describe('Legal acceptance record. PII: acceptedAt timestamp.');

export type LegalAcceptance = z.infer<typeof LegalAcceptanceSchema>;

export const AttributionSchema = z
  .object({
    utmSource: z.string().max(100).optional(),
    utmMedium: z.string().max(100).optional(),
    utmCampaign: z.string().max(100).optional(),
    utmTerm: z.string().max(100).optional(),
    utmContent: z.string().max(100).optional(),
    referrer: z.string().max(500).optional(),
  })
  .describe('Attribution and marketing metadata. Server-set on signup.');

export type Attribution = z.infer<typeof AttributionSchema>;

// ---------------------------------------------------------------------------
// Stored document schema (strip unknown keys on read)
// ---------------------------------------------------------------------------

export const UserDocSchema = z
  .object({
    id: UserIdSchema.describe('Firebase UID. Server-set. PII.'),
    email: emailSchema.describe('Primary email address. Server-set from auth. PII.'),
    emailVerified: z
      .boolean()
      .describe('Whether the email has been verified. Server-set.'),
    displayName: nameSchema
      .optional()
      .describe('User-chosen display name. Client-writable. PII.'),
    photoUrl: urlSchema
      .optional()
      .describe('Profile photo URL (HTTPS). Client-writable. PII.'),
    locale: localeSchema.describe('BCP-47 locale preference. Client-writable.'),
    theme: ThemeSchema.describe('UI colour theme preference. Client-writable.'),
    defaultWorkspaceId: WorkspaceIdSchema.optional().describe(
      'Default workspace for this user. Server-set.'
    ),
    authProviders: z
      .array(AuthProviderSchema)
      .max(5)
      .describe('Active auth providers. Server-set.'),
    onboarding: OnboardingSchema.describe('Onboarding state. Client-writable.'),
    flags: flagsRecordSchema.describe(
      'Feature flags (bounded). Server-set, never client-writable.'
    ),
    legal: LegalAcceptanceSchema.optional().describe(
      'Legal acceptance. Server-set after first login. PII.'
    ),
    marketingOptIn: z
      .boolean()
      .describe('Marketing email opt-in. Client-writable.'),
    lastLoginAt: TimestampSchema.optional().describe(
      'Last login timestamp. Server-set.'
    ),
    attribution: AttributionSchema.optional().describe(
      'Marketing attribution metadata. Server-set on signup.'
    ),
    deletedAt: TimestampSchema.optional().describe(
      'Soft-delete timestamp. Server-set. When set, account is inactive.'
    ),
    createdAt: TimestampSchema.describe('Account creation time. Server-set.'),
    updatedAt: TimestampSchema.describe('Last update time. Server-set.'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  .describe('Stored user document (Firestore: users/{uid}).');

export type UserDoc = z.infer<typeof UserDocSchema>;

// ---------------------------------------------------------------------------
// Create input (what the server builds when creating a user, not client-submitted)
// ---------------------------------------------------------------------------

/** Fields the server sets when creating a user record from Firebase auth data. */
export const UserCreateInputSchema = UserDocSchema.omit({
  id: true, // provided as the Firestore document ID
  defaultWorkspaceId: true,
  flags: true,
  legal: true,
  lastLoginAt: true,
  attribution: true,
  deletedAt: true,
  createdAt: true,
  updatedAt: true,
  schemaVersion: true,
})
  .strict()
  .describe('Server-side user creation input (from Firebase auth callback).');

export type UserCreateInput = z.infer<typeof UserCreateInputSchema>;

// ---------------------------------------------------------------------------
// Update input — ONLY client-writable fields
// ---------------------------------------------------------------------------

export const UserUpdateInputSchema = z
  .object({
    displayName: nameSchema.optional().describe('Update display name.'),
    photoUrl: urlSchema.optional().describe('Update profile photo URL.'),
    locale: localeSchema.optional().describe('Update locale preference.'),
    theme: ThemeSchema.optional().describe('Update UI theme.'),
    onboarding: OnboardingSchema.optional().describe('Update onboarding state.'),
    marketingOptIn: z.boolean().optional().describe('Update marketing opt-in.'),
  })
  .strict()
  .refine(
    (obj) => Object.values(obj).some((v) => v !== undefined),
    'update.empty_patch'
  )
  .describe('Client-writable user update patch. At least one field required.');

export type UserUpdateInput = z.infer<typeof UserUpdateInputSchema>;

// ---------------------------------------------------------------------------
// Public shape (omit PII that must not leave the server in list responses)
// ---------------------------------------------------------------------------

export const UserPublicSchema = UserDocSchema.pick({
  id: true,
  displayName: true,
  photoUrl: true,
  locale: true,
  theme: true,
  createdAt: true,
}).describe('Client-safe subset of UserDoc — no email, legal, flags.');

export type UserPublic = z.infer<typeof UserPublicSchema>;

// ---------------------------------------------------------------------------
// Server-only field list (consumed by meta/server-only-fields.ts)
// ---------------------------------------------------------------------------

export const USER_SERVER_ONLY_FIELDS = [
  'id',
  'email',
  'emailVerified',
  'defaultWorkspaceId',
  'authProviders',
  'flags',
  'legal',
  'lastLoginAt',
  'attribution',
  'deletedAt',
  'createdAt',
  'updatedAt',
  'schemaVersion',
] as const;

export type UserServerOnlyField = (typeof USER_SERVER_ONLY_FIELDS)[number];

// ---------------------------------------------------------------------------
// PII fields
// ---------------------------------------------------------------------------

export const USER_PII_FIELDS = [
  'id',
  'email',
  'displayName',
  'photoUrl',
  'legal.acceptedAt',
] as const;
