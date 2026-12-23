export const isProduction = process.env.NODE_ENV === "production";

export function validateConfig(): void {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  if (isProduction) {
    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32 || process.env.SESSION_SECRET === "dev-secret-change-me") {
      throw new Error("SESSION_SECRET must be a unique secret of at least 32 characters");
    }
    if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is required");
  }
}
