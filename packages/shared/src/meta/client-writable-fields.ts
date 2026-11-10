/**
 * Client-writable fields registry.
 *
 * Derived from the update input schemas — not hand-maintained.
 * Used by scripts/gen-rules-fields.ts to generate the Firestore rules
 * allow-list that the security rules tests enforce.
 *
 * A test fails if the Firestore rules allow a field NOT in this list,
 * or if they allow a server-only field.
 */

export const CLIENT_WRITABLE_FIELDS = {
  user: ['displayName', 'photoUrl', 'locale', 'theme', 'onboarding', 'marketingOptIn'],
  workspace: ['name'],
  member: ['role'],
  character: ['name', 'description', 'styleId'],
  series: ['title', 'characterIds', 'styleId'],
  project: ['title', 'seriesId', 'characterIds', 'script', 'aspect', 'voiceSettings', 'styleId'],
  scene: ['orderKey', 'text', 'durationSec', 'backgroundRef', 'characterId'],
  // asset: upload-only, no field updates allowed
  // job: entire document is server-only
  // ledger: append-only, no updates
  // audit: append-only, no updates
} as const;

export type ClientWritableEntityName = keyof typeof CLIENT_WRITABLE_FIELDS;

export function isClientWritableField(
  entity: ClientWritableEntityName,
  field: string
): boolean {
  return (CLIENT_WRITABLE_FIELDS[entity] as readonly string[]).includes(field);
}
