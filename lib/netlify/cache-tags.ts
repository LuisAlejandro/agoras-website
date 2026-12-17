/**
 * Cache tag names, declared once.
 *
 * A response advertises its tags through the `headers()` rules in
 * next.config.ts, and a publish purges the same strings. Keeping one
 * declaration keeps them equal.
 *
 * Nothing here may import runtime code: next.config.ts is loaded before the app
 * exists.
 */

export const LLMS_FULL_TAG = "llms-full";
