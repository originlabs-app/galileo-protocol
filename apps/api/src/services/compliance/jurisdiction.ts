/**
 * Jurisdiction compliance module.
 *
 * Checks the destination declared by the caller against a short static list.
 * The list is a sample kept in code: it follows no external source and is not
 * a statement of the sanctions in force.
 *
 * Without a declared jurisdiction the check passes: nothing was verified.
 */

import type { ComplianceContext, ComplianceResult } from "./index.js";

/** Blocked ISO 3166-1 alpha-2 country codes. */
const BLOCKED_JURISDICTIONS = new Set([
  "CU", // Cuba
  "IR", // Iran
  "KP", // North Korea (DPRK)
  "SY", // Syria
]);

/** Blocked ISO 3166-2 region codes. */
const BLOCKED_REGIONS = new Set([
  "UA-43", // Crimea
]);

export async function jurisdictionCheck(
  ctx: ComplianceContext,
): Promise<ComplianceResult> {
  const jurisdiction = ctx.jurisdiction;

  // Nothing declared, nothing to verify: allow through
  if (jurisdiction == null || jurisdiction === "") {
    return { passed: true, module: "jurisdiction" };
  }

  const upper = jurisdiction.toUpperCase();

  if (BLOCKED_JURISDICTIONS.has(upper) || BLOCKED_REGIONS.has(upper)) {
    return {
      passed: false,
      module: "jurisdiction",
      reason: `Transfer destination is in a blocked jurisdiction: ${upper}`,
    };
  }

  return { passed: true, module: "jurisdiction" };
}
