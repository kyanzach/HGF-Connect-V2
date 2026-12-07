import bcrypt from "bcryptjs";

/**
 * Strip leading/trailing whitespace and invisible characters (NBSP, zero-width spaces, BOM)
 * that Messenger / iOS / Android copy-paste frequently injects.
 */
export function sanitizeCredentialInput(raw: string): string {
  return raw.replace(/[\u00A0\u200B-\u200D\uFEFF]/g, " ").trim();
}

/**
 * Verify a plaintext password against a bcrypt hash with safe resilience for:
 * 1. Exact password match (preserves user passwords with intentional spaces/casing).
 * 2. Trimmed/sanitized match (rescues Messenger copy-paste trailing spaces, newlines, NBSP, zero-width chars).
 * 3. Case-insensitive fallback ONLY for system-generated temporary reset passwords
 *    (Grace12345 / grace12345 and HGF-1234 / hgf-1234).
 */
export async function verifyPasswordWithTempFallback(
  rawPassword: string,
  hash: string
): Promise<boolean> {
  if (!rawPassword || !hash) return false;

  // 1. Exact match first
  if (await bcrypt.compare(rawPassword, hash)) return true;

  // 2. Sanitized / trimmed match
  const cleaned = sanitizeCredentialInput(rawPassword);
  if (cleaned && cleaned !== rawPassword) {
    if (await bcrypt.compare(cleaned, hash)) return true;
  }

  // 3. Case-insensitive fallback strictly for system temporary reset passwords
  if (/^grace\d{5}$/i.test(cleaned)) {
    const digits = cleaned.slice(5);
    for (const variant of [`Grace${digits}`, `grace${digits}`]) {
      if (variant !== rawPassword && variant !== cleaned) {
        if (await bcrypt.compare(variant, hash)) return true;
      }
    }
  }

  if (/^hgf-\d{4}$/i.test(cleaned)) {
    const digits = cleaned.slice(4);
    for (const variant of [`HGF-${digits}`, `hgf-${digits}`]) {
      if (variant !== rawPassword && variant !== cleaned) {
        if (await bcrypt.compare(variant, hash)) return true;
      }
    }
  }

  return false;
}
