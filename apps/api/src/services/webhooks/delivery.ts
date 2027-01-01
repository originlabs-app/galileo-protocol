/**
 * Webhook HTTP delivery with HMAC-SHA256 signature.
 *
 * Sends POST to subscription URL with:
 * - Body: JSON payload
 * - Header X-Galileo-Signature: HMAC-SHA256 of body using subscription secret
 * - Header X-Galileo-Event: event type string
 * - Timeout: 10s
 *
 * Only public HTTPS targets are contacted and redirects are not followed.
 */

import { createHmac } from "node:crypto";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { publicLookup, webhookUrlProblem } from "./target.js";
import type { WebhookEvent, WebhookSubscription } from "./types.js";

const DELIVERY_TIMEOUT_MS = 10_000;

/**
 * Generate HMAC-SHA256 signature for a payload.
 */
export function signPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

/** POST a body and return the response status, without reading the response. */
function post(
  url: URL,
  headers: Record<string, string>,
  body: string,
): Promise<{ status: number; statusText: string }> {
  const request = url.protocol === "https:" ? httpsRequest : httpRequest;

  return new Promise((resolve, reject) => {
    const req = request(
      url,
      {
        method: "POST",
        headers: { ...headers, "Content-Length": Buffer.byteLength(body) },
        lookup: publicLookup,
        // A pooled socket would skip the lookup
        agent: false,
        signal: AbortSignal.timeout(DELIVERY_TIMEOUT_MS),
      },
      (res) => {
        resolve({
          status: res.statusCode ?? 0,
          statusText: res.statusMessage ?? "",
        });
        res.destroy();
      },
    );
    req.on("error", reject);
    req.end(body);
  });
}

/**
 * Attempt delivery of a webhook event.
 * Returns true on success (2xx), false otherwise.
 */
export async function deliverWebhook(
  event: WebhookEvent,
  subscription: WebhookSubscription,
): Promise<{ success: boolean; error?: string }> {
  const problem = webhookUrlProblem(subscription.url);
  if (problem) return { success: false, error: problem };

  const body = JSON.stringify(event.payload);

  try {
    const { status, statusText } = await post(
      new URL(subscription.url),
      {
        "Content-Type": "application/json",
        "X-Galileo-Signature": signPayload(body, subscription.secret),
        "X-Galileo-Event": event.eventType,
      },
      body,
    );

    if (status >= 200 && status < 300) {
      return { success: true };
    }

    return { success: false, error: `HTTP ${status} ${statusText}` };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown delivery error";
    return { success: false, error: message };
  }
}

/**
 * Calculate exponential backoff delay (in ms) for a given attempt number.
 * Backoff schedule: 1min, 5min, 25min, 2h, 10h
 */
export function getBackoffMs(attempt: number): number {
  const schedule = [
    1 * 60 * 1000, // 1 min
    5 * 60 * 1000, // 5 min
    25 * 60 * 1000, // 25 min
    2 * 60 * 60 * 1000, // 2 hours
    10 * 60 * 60 * 1000, // 10 hours
  ];
  return schedule[Math.min(attempt, schedule.length - 1)]!;
}
