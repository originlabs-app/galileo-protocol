/**
 * Sanctions list compliance module.
 *
 * Extension point: no sanctions list is connected and the blocklist is empty,
 * so this check passes for every address until one is added.
 */

import type { ComplianceContext, ComplianceResult } from "./index.js";

/** In-memory blocklist of lowercase addresses, empty by default. */
export const sanctionedAddresses = new Set<string>();

export async function sanctionsCheck(
  ctx: ComplianceContext,
): Promise<ComplianceResult> {
  if (sanctionedAddresses.has(ctx.toAddress.toLowerCase())) {
    return {
      passed: false,
      module: "sanctions",
      reason: "Destination address is on the sanctions list",
    };
  }
  return { passed: true, module: "sanctions" };
}
