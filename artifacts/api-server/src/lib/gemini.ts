import { GoogleGenerativeAI } from "@google/generative-ai";
import { logger } from "./logger";

function getClient(): GoogleGenerativeAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    logger.warn("GEMINI_API_KEY not set — AI analysis unavailable");
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
}

export interface DebugAnalysis {
  rootCause: string;
  fixedCode: string;
  explanation: string;
}

export async function analyzeCode(
  language: string,
  code: string,
  errorMessage: string
): Promise<DebugAnalysis> {
  const client = getClient();
  if (!client) {
    throw new Error("AI service unavailable — GEMINI_API_KEY not configured");
  }

  const model = client.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `You are an expert ${language} programmer and debugger. A developer is encountering an error and needs help.

**Language:** ${language}

**Code:**
\`\`\`${language.toLowerCase()}
${code}
\`\`\`

**Error Message:**
\`\`\`
${errorMessage}
\`\`\`

Analyze this code and error. Respond with a JSON object (no markdown, raw JSON only) with exactly these fields:
{
  "rootCause": "A concise 1-3 sentence explanation of what caused the error",
  "fixedCode": "The complete corrected code with the bug(s) fixed",
  "explanation": "A beginner-friendly explanation of what was wrong and how the fix works, in 2-4 sentences"
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();

  let parsed: DebugAnalysis;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");
    parsed = JSON.parse(jsonMatch[0]) as DebugAnalysis;
  } catch (err) {
    logger.error({ err, text }, "Failed to parse Gemini response");
    throw new Error("Failed to parse AI response");
  }

  if (!parsed.rootCause || !parsed.fixedCode || !parsed.explanation) {
    throw new Error("Incomplete AI response");
  }

  return parsed;
}
