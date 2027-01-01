/**
 * Webhook target policy: deliveries only go to public HTTPS endpoints.
 *
 * The URL is checked when a subscription is created, then again at delivery
 * together with every address its host resolves to. The connection uses the
 * addresses that were checked, so a DNS answer cannot change in between.
 */

import { lookup } from "node:dns";
import { BlockList, isIP, type LookupFunction } from "node:net";
import { config } from "../../config.js";

/** IPv4 ranges that are not public unicast (IANA special-purpose registry). */
const blockedIpv4 = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blockedIpv4.addSubnet(network, prefix, "ipv4");
}

/**
 * Public IPv6 unicast is 2000::/3. Loopback, unique local, link-local,
 * IPv4-mapped and NAT64 addresses are all outside of it.
 */
const globalIpv6 = new BlockList();
globalIpv6.addSubnet("2000::", 3, "ipv6");

/** Ranges inside 2000::/3 that embed an IPv4 address or are reserved. */
const blockedIpv6 = new BlockList();
blockedIpv6.addSubnet("2001::", 23, "ipv6");
blockedIpv6.addSubnet("2001:db8::", 32, "ipv6");
blockedIpv6.addSubnet("2002::", 16, "ipv6");
blockedIpv6.addSubnet("3fff::", 20, "ipv6");

const LOCAL_HOST_RE = /(^|\.)(localhost|local|internal)$/;

export function isPublicAddress(address: string): boolean {
  switch (isIP(address)) {
    case 4:
      return !blockedIpv4.check(address, "ipv4");
    case 6:
      return (
        globalIpv6.check(address, "ipv6") && !blockedIpv6.check(address, "ipv6")
      );
    default:
      return false;
  }
}

/** Local receivers are for development and tests, never for production. */
export function privateTargetsAllowed(): boolean {
  return (
    config.WEBHOOK_ALLOW_PRIVATE_TARGETS && config.NODE_ENV !== "production"
  );
}

/**
 * Returns why a URL cannot be a webhook target, or null when it can.
 * Host names are not resolved here: see `publicLookup`.
 */
export function webhookUrlProblem(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return "URL must be a valid HTTPS URL";
  }

  if (privateTargetsAllowed() && url.protocol === "http:") return null;
  if (url.protocol !== "https:") return "URL must use https";
  if (privateTargetsAllowed()) return null;

  // The URL parser already normalizes decimal, octal and hex IPv4 forms.
  const host = url.hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "");
  const isPublic = isIP(host)
    ? isPublicAddress(host)
    : !LOCAL_HOST_RE.test(host);

  return isPublic ? null : "URL must point to a public host";
}

/** DNS lookup that fails unless every resolved address is public. */
export const publicLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, "", 0);

    if (
      addresses.length === 0 ||
      (!privateTargetsAllowed() &&
        !addresses.every(({ address }) => isPublicAddress(address)))
    ) {
      return callback(
        new Error("Webhook host does not resolve to a public address"),
        "",
        0,
      );
    }

    if (options.all) return callback(null, addresses);
    callback(null, addresses[0]!.address, addresses[0]!.family);
  });
};
