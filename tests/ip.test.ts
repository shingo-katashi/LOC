import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getClientIp, isPublicIp, normalizeIp } from "../src/lib/geoip/ip";

describe("normalizeIp", () => {
  it("trims IPv4 with port", () => {
    assert.equal(normalizeIp("203.0.113.7:443"), "203.0.113.7");
  });

  it("unwraps IPv6 brackets", () => {
    assert.equal(normalizeIp("[2001:db8::1]"), "2001:db8::1");
  });

  it("unwraps IPv4-mapped IPv6", () => {
    assert.equal(normalizeIp("::ffff:203.0.113.7"), "203.0.113.7");
  });

  it("returns null for garbage", () => {
    assert.equal(normalizeIp("not-an-ip"), null);
  });
});

describe("isPublicIp", () => {
  it("accepts global unicast", () => {
    assert.equal(isPublicIp("8.8.8.8"), true);
  });

  it("rejects loopback", () => {
    assert.equal(isPublicIp("127.0.0.1"), false);
  });

  it("rejects private ranges", () => {
    assert.equal(isPublicIp("192.168.0.10"), false);
  });
});

describe("getClientIp", () => {
  it("prefers x-vercel-forwarded-for", () => {
    const headers = new Headers({
      "x-vercel-forwarded-for": "203.0.113.7",
      "x-forwarded-for": "198.51.100.2",
    });
    assert.equal(getClientIp(headers), "203.0.113.7");
  });

  it("uses first parseable IP in x-forwarded-for", () => {
    const headers = new Headers({
      "x-forwarded-for": "10.0.0.2, 203.0.113.7",
    });
    assert.equal(getClientIp(headers), "10.0.0.2");
  });
});