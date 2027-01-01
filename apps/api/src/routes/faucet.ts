import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { isAddress, parseEther, formatEther } from "viem";
import {
  getPublicClient,
  getWalletClient,
} from "../services/blockchain/client.js";
import { publicSafeErrorReason } from "../utils/public-safe-error.js";

const DRIP_AMOUNT = parseEther("0.001");
const MIN_BALANCE = parseEther("0.002");

const WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_DRIPS_PER_IP = 3;
const MAX_DRIPS_PER_DAY = 50; // 0.05 ETH

interface Drip {
  address: string;
  ip: string;
  at: number;
}

/**
 * Drips of the last 24 hours, sent or being sent. In memory: a restart clears
 * them, and each instance counts its own.
 */
let recentDrips: Drip[] = [];

let totalDrips = 0;

function dripsInWindow(): Drip[] {
  const start = Date.now() - WINDOW_MS;
  recentDrips = recentDrips.filter((drip) => drip.at > start);
  return recentDrips;
}

/** Returns why a drip is refused, or null when it is allowed. */
function dripLimitReached(
  address: string,
  ip: string,
): { code: string; message: string } | null {
  const drips = dripsInWindow();
  const hoursLeft = (drip: Drip) =>
    Math.ceil((drip.at + WINDOW_MS - Date.now()) / (60 * 60 * 1000));

  const sameAddress = drips.find((drip) => drip.address === address);
  if (sameAddress) {
    return {
      code: "RATE_LIMITED",
      message: `Already claimed in the last 24h. Try again in ${hoursLeft(sameAddress)}h.`,
    };
  }

  const sameIp = drips.filter((drip) => drip.ip === ip);
  if (sameIp.length >= MAX_DRIPS_PER_IP) {
    return {
      code: "RATE_LIMITED",
      message: `Too many claims from your network in the last 24h. Try again in ${hoursLeft(sameIp[0]!)}h.`,
    };
  }

  if (drips.length >= MAX_DRIPS_PER_DAY) {
    return {
      code: "DAILY_LIMIT_REACHED",
      message: `The faucet reached its daily limit. Try again in ${hoursLeft(drips[0]!)}h.`,
    };
  }

  return null;
}

// Exported for testing
export function _clearFaucetDrips(): void {
  recentDrips = [];
}

const DripBodySchema = z.object({
  address: z
    .string()
    .refine((v) => isAddress(v), { message: "Invalid Ethereum address" }),
});

export default async function faucetRoutes(fastify: FastifyInstance) {
  const faucetEnabled = process.env.FAUCET_ENABLED !== "false";

  // POST /faucet/drip — send 0.001 ETH to the provided address
  fastify.post(
    "/faucet/drip",
    {
      schema: {
        description:
          "Request 0.001 ETH from the Galileo testnet faucet. " +
          `Over 24 hours: one drip per address, ${MAX_DRIPS_PER_IP} per IP, ` +
          `${MAX_DRIPS_PER_DAY} in total.`,
        tags: ["Faucet"],
      },
    },
    async (request, reply) => {
      if (!faucetEnabled) {
        return reply.status(503).send({
          success: false,
          error: { code: "FAUCET_DISABLED", message: "Faucet is currently disabled" },
        });
      }

      const parsed = DripBodySchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: {
            code: "INVALID_ADDRESS",
            message: parsed.error.issues[0]?.message ?? "Invalid address",
          },
        });
      }

      const { address } = parsed.data;
      const walletClient = getWalletClient();
      if (!walletClient?.account) {
        return reply.status(503).send({
          success: false,
          error: {
            code: "FAUCET_NOT_CONFIGURED",
            message: "Faucet wallet not configured",
          },
        });
      }

      // Check balance before sending
      const publicClient = getPublicClient();
      const balance = await publicClient.getBalance({
        address: walletClient.account.address,
      });

      if (balance < MIN_BALANCE) {
        return reply.status(503).send({
          success: false,
          error: {
            code: "FAUCET_EMPTY",
            message: "Faucet balance is too low. Please check back later.",
          },
        });
      }

      // Checked and booked together, so that parallel requests cannot share a slot
      const drip: Drip = {
        address: address.toLowerCase(),
        ip: request.ip,
        at: Date.now(),
      };
      const refusal = dripLimitReached(drip.address, drip.ip);
      if (refusal) {
        return reply.status(429).send({ success: false, error: refusal });
      }
      recentDrips.push(drip);

      try {
        const txHash = await walletClient.sendTransaction({
          account: walletClient.account,
          to: address as `0x${string}`,
          value: DRIP_AMOUNT,
          chain: null,
        });

        totalDrips++;

        return reply.status(200).send({
          success: true,
          data: {
            txHash,
            amount: "0.001",
            message: "0.001 ETH sent to your wallet on Base Sepolia",
            explorerUrl: `https://sepolia.basescan.org/tx/${txHash}`,
          },
        });
      } catch (err) {
        recentDrips = recentDrips.filter((other) => other !== drip);
        request.log.error({ err }, "[faucet] drip failed");
        return reply.status(502).send({
          success: false,
          error: {
            code: "TX_FAILED",
            message: `Transaction failed: ${publicSafeErrorReason(err)}`,
          },
        });
      }
    },
  );

  // GET /faucet/status — balance, drip count, active flag
  fastify.get(
    "/faucet/status",
    {
      schema: {
        description: "Get faucet balance, drip count, and active status",
        tags: ["Faucet"],
      },
    },
    async (_request, reply) => {
      const walletClient = getWalletClient();

      if (!walletClient?.account) {
        return reply.status(200).send({
          success: true,
          data: {
            active: false,
            balance: "0",
            totalDrips,
            dripAmount: "0.001",
            message: "Faucet wallet not configured",
          },
        });
      }

      const publicClient = getPublicClient();
      const balance = await publicClient.getBalance({
        address: walletClient.account.address,
      });

      const dailyLimitReached = dripsInWindow().length >= MAX_DRIPS_PER_DAY;
      const active =
        faucetEnabled && balance >= MIN_BALANCE && !dailyLimitReached;

      return reply.status(200).send({
        success: true,
        data: {
          active,
          balance: formatEther(balance),
          totalDrips,
          dripAmount: "0.001",
          address: walletClient.account.address,
          message: active
            ? "Faucet is active"
            : balance < MIN_BALANCE
              ? "Faucet balance too low — please refill"
              : !faucetEnabled
                ? "Faucet is disabled"
                : "Faucet daily limit reached, please try again later",
        },
      });
    },
  );
}
