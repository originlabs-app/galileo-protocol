/**
 * Compliance check runner.
 *
 * Executes compliance modules sequentially and fails fast on the first rejection.
 * Each module is a pure async function returning a ComplianceResult.
 *
 * `passed` means "nothing blocked the transfer", not "screened": the jurisdiction
 * and CPO modules pass when their input is missing, and the sanctions module has
 * no list connected.
 */

export interface ComplianceContext {
  productId: string;
  productStatus: string;
  productBrandId: string;
  fromAddress: string | null;
  toAddress: string;
  userId: string;
  userRole: string;
  userBrandId: string | null;
  /** ISO 3166-1 alpha-2 country or ISO 3166-2 region of the destination, declared by the caller */
  jurisdiction?: string | null;
  /** Brand's Certified Pre-Owned contact — fetched from DB by the route before running checks */
  brandCpoEmail?: string | null;
}

export interface ComplianceResult {
  passed: boolean;
  module: string;
  reason?: string;
}

export type ComplianceModule = (
  ctx: ComplianceContext,
) => Promise<ComplianceResult>;

/**
 * Run compliance modules sequentially, returning on the first failure.
 */
export async function runComplianceChecks(
  ctx: ComplianceContext,
  modules: ComplianceModule[],
): Promise<{ passed: boolean; results: ComplianceResult[] }> {
  const results: ComplianceResult[] = [];
  for (const mod of modules) {
    const result = await mod(ctx);
    results.push(result);
    if (!result.passed) {
      return { passed: false, results };
    }
  }
  return { passed: true, results };
}
