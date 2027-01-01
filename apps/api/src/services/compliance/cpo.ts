/**
 * CPO (Certified Pre-Owned) contact module.
 *
 * Extension point: it only rejects a brand whose Certified Pre-Owned contact is
 * set but empty. It does not check that the product itself was certified.
 *
 * The route pre-fetches `brand.cpoEmail` and passes it as `ctx.brandCpoEmail`.
 * A brand without a contact has not opted in, so the check passes.
 */

import type { ComplianceContext, ComplianceResult } from "./index.js";

export async function cpoCheck(
  ctx: ComplianceContext,
): Promise<ComplianceResult> {
  // Not configured for this brand — skip enforcement
  if (ctx.brandCpoEmail === undefined) {
    return { passed: true, module: "cpo" };
  }

  // Brand has opted in but email is empty/null
  if (!ctx.brandCpoEmail || ctx.brandCpoEmail.trim() === "") {
    return {
      passed: false,
      module: "cpo",
      reason:
        "The Certified Pre-Owned (CPO) contact of the brand is empty.",
    };
  }

  return { passed: true, module: "cpo" };
}
