/**
 * On-chain verification service: reads product data from a deployed GalileoToken.
 *
 * Compares on-chain state with the expected values to detect tampering
 * or decommissioning. Returns {found: false} on any RPC/contract error
 * so callers can gracefully degrade when chain is unavailable.
 */
import { padGtin14 } from "@galileo/shared";
import { GALILEO_TOKEN_ABI } from "./abi.js";
import type { VerifyResult } from "./types.js";

/**
 * Read product metadata from a deployed GalileoToken contract.
 *
 * @param publicClient  Viem public client (read-only)
 * @param tokenAddress  Deployed GalileoToken contract address
 * @returns VerifyResult with on-chain fields, or {found: false} on error
 */
export async function verifyOnChain(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  publicClient: any,
  tokenAddress: `0x${string}`,
): Promise<VerifyResult> {
  try {
    const [productDID, gtin, serialNumber, productCategory, isDecommissioned] =
      await Promise.all([
        publicClient.readContract({
          address: tokenAddress,
          abi: GALILEO_TOKEN_ABI,
          functionName: "productDID",
        }) as Promise<string>,
        publicClient.readContract({
          address: tokenAddress,
          abi: GALILEO_TOKEN_ABI,
          functionName: "gtin",
        }) as Promise<string>,
        publicClient.readContract({
          address: tokenAddress,
          abi: GALILEO_TOKEN_ABI,
          functionName: "serialNumber",
        }) as Promise<string>,
        publicClient.readContract({
          address: tokenAddress,
          abi: GALILEO_TOKEN_ABI,
          functionName: "productCategory",
        }) as Promise<string>,
        publicClient.readContract({
          address: tokenAddress,
          abi: GALILEO_TOKEN_ABI,
          functionName: "isDecommissioned",
        }) as Promise<boolean>,
      ]);

    return {
      found: true,
      tokenAddress,
      productDID,
      gtin,
      serialNumber,
      productCategory,
      isDecommissioned,
    };
  } catch {
    return { found: false };
  }
}

/**
 * Whether the contract describes this exact product and is still in service.
 *
 * GTINs are compared in their 14-digit GS1 form, because the database keeps the
 * length typed by the brand. The category is a label, not part of the identity.
 */
export function matchesOnChainRecord(
  product: { did: string; gtin: string; serialNumber: string },
  onChain: VerifyResult | null,
): boolean {
  return (
    onChain?.found === true &&
    onChain.isDecommissioned === false &&
    onChain.productDID === product.did &&
    onChain.serialNumber === product.serialNumber &&
    onChain.gtin !== undefined &&
    padGtin14(onChain.gtin) === padGtin14(product.gtin)
  );
}
