import { createHash, timingSafeEqual } from "node:crypto";

// One key that lets your own tools (for example a desktop app) manage your
// campaigns without a browser session. REPLY_API_KEY is the key, at least 32
// characters; REPLY_API_KEY_EMAIL is the account it acts as. Unset, no key is
// accepted. Only routes that pass their request to getCurrentWorkspaceContext
// accept it, so sign-in, billing and admin pages always need a session.
const MIN_KEY_LENGTH = 32;

const digest = (value: string) => createHash("sha256").update(value).digest();

/** The account email a valid `Authorization: Bearer <key>` header acts as, or null. */
export function apiKeyEmail(authorization: string | null): string | null {
  const key = process.env.REPLY_API_KEY ?? "";
  const email = process.env.REPLY_API_KEY_EMAIL?.trim().toLowerCase();
  if (key.length < MIN_KEY_LENGTH || !email) return null;
  if (!authorization?.startsWith("Bearer ")) return null;
  // Hashing both sides first gives equal lengths, which timingSafeEqual needs.
  const given = digest(authorization.slice("Bearer ".length).trim());
  return timingSafeEqual(given, digest(key)) ? email : null;
}
