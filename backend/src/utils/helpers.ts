/**
 * Pagination helper to calculate skip and take for Prisma
 */
export function paginate(page: number, limit: number): { skip: number; take: number } {
  const p = Math.max(1, page);
  const l = Math.min(100, Math.max(1, limit));
  return {
    skip: (p - 1) * l,
    take: l,
  };
}

/**
 * Validates that all required fields are present in an object
 */
export function validateRequiredFields(body: Record<string, any>, fields: string[]): string | null {
  for (const field of fields) {
    if (body[field] === undefined || body[field] === null || body[field] === "") {
      return field;
    }
  }
  return null;
}

/**
 * Sanitizes a string input
 */
export function sanitizeString(s: string): string {
  if (typeof s !== "string") return "";
  return s.trim().replace(/\0/g, ""); // Remove null bytes
}

/**
 * Validates if a string is a valid cuid format
 */
export function isValidId(id: string): boolean {
  // Simple check for cuid-like format (approx 24-25 chars)
  return typeof id === "string" && id.startsWith("c") && id.length >= 24;
}
