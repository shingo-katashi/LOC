import ipaddr from "ipaddr.js";

function parseAddress(value: string): ipaddr.IPv4 | ipaddr.IPv6 | null {
  let candidate = value.trim();

  if (!candidate) return null;

  if (candidate.startsWith("[")) {
    const closingBracket = candidate.indexOf("]");
    if (closingBracket === -1) return null;
    candidate = candidate.slice(1, closingBracket);
  } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(candidate)) {
    candidate = candidate.slice(0, candidate.lastIndexOf(":"));
  }

  try {
    const address = ipaddr.parse(candidate);
    if (address.kind() === "ipv6") {
      const ipv6 = address as ipaddr.IPv6;
      return ipv6.isIPv4MappedAddress() ? ipv6.toIPv4Address() : ipv6;
    }
    return address;
  } catch {
    return null;
  }
}

export function normalizeIp(value: string): string | null {
  return parseAddress(value)?.toString() ?? null;
}

export function isPublicIp(value: string): boolean {
  const address = parseAddress(value);
  return address !== null && address.range() === "unicast";
}

type HeaderReader = Pick<Headers, "get">;

export function getClientIp(headers: HeaderReader): string | null {
  const headerNames = [
    "x-vercel-forwarded-for",
    "x-real-ip",
    "x-forwarded-for",
  ];

  for (const name of headerNames) {
    const values = headers.get(name)?.split(",") ?? [];
    for (const value of values) {
      const ip = normalizeIp(value);
      if (ip) return ip;
    }
  }

  return null;
}
