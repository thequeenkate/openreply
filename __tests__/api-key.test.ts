import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiKeyEmail } from "../lib/api-key";

const KEY = "k".repeat(40);

beforeEach(() => {
  vi.unstubAllEnvs();
});

describe("API key", () => {
  it("accepts nothing when no key is set", () => {
    vi.stubEnv("REPLY_API_KEY_EMAIL", "owner@example.com");
    expect(apiKeyEmail(`Bearer ${KEY}`)).toBeNull();
  });

  it("refuses a key shorter than 32 characters", () => {
    vi.stubEnv("REPLY_API_KEY", "short");
    vi.stubEnv("REPLY_API_KEY_EMAIL", "owner@example.com");
    expect(apiKeyEmail("Bearer short")).toBeNull();
  });

  it("refuses a key with no account to act as", () => {
    vi.stubEnv("REPLY_API_KEY", KEY);
    expect(apiKeyEmail(`Bearer ${KEY}`)).toBeNull();
  });

  it("returns the account for the right key, lowercased", () => {
    vi.stubEnv("REPLY_API_KEY", KEY);
    vi.stubEnv("REPLY_API_KEY_EMAIL", " Owner@Example.com ");
    expect(apiKeyEmail(`Bearer ${KEY}`)).toBe("owner@example.com");
  });

  it("refuses a wrong key, a missing header and other schemes", () => {
    vi.stubEnv("REPLY_API_KEY", KEY);
    vi.stubEnv("REPLY_API_KEY_EMAIL", "owner@example.com");
    expect(apiKeyEmail(`Bearer ${KEY}x`)).toBeNull();
    expect(apiKeyEmail(null)).toBeNull();
    expect(apiKeyEmail(`Basic ${KEY}`)).toBeNull();
  });
});
