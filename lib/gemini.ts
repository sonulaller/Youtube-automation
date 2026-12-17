// lib/gemini.ts
// Generates a Shorts script using Google Gemini REST API.
// Returns strict JSON with title, script, description, keywords.

import { getEnv } from "./env";

export interface ScriptResult {
  title: string;
  script: string;
  description: string;
  keywords: string[];
}

export async function generateScript(): Promise<ScriptResult> {
  const apiKey = getEnv("GEMINI_API_KEY");
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const niche = process.env.NICHE || "motivational facts";
  const language = process.env.LANGUAGE || "Hindi";

  const today = new Date().toDateString();
  const randomSeed = Math.floor(Math.random() * 999999);

  const prompt = `
You are a YouTube Shorts script writer.
Niche: ${niche}
Language: ${language}
Today's date: ${today}
Random seed: ${randomSeed}

Generate a DIFFERENT script every day based on the niche, date, and random seed.
Return STRICT JSON only (no markdown, no code fences). Keys:
- title: string, max 90 chars, catchy, in ${language}
- script: string, voiceover for ~30 seconds, in ${language}, NO emojis, NO stage directions
- description: string, 3-5 hashtags including #Shorts
- keywords: string[], exactly 3 simple ENGLISH words for stock-video search
`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          title: { type: "STRING" },
          script: { type: "STRING" },
          description: { type: "STRING" },
          keywords: { type: "ARRAY", items: { type: "STRING" } },
        },
        required: ["title", "script", "description", "keywords"],
      },
    },
  };

  let lastError: Error | null = null;

  // Try once, retry once if JSON is invalid
  for (let attempt = 1; attempt <= 2; attempt++) {
    console.log(`[gemini] Attempt ${attempt}: calling Gemini...`);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Gemini API error (${res.status}): ${text}`);
      }

      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error("Gemini returned empty response");
      }

      let parsed: any;
      try {
        parsed = JSON.parse(text);
      } catch {
        if (attempt === 1) {
          console.log("[gemini] JSON parse failed, retrying...");
          continue;
        }
        throw new Error(`Gemini returned invalid JSON: ${text}`);
      }

      // Validate fields
      const result: ScriptResult = {
        title: String(parsed.title || "").slice(0, 90),
        script: String(parsed.script || ""),
        description: String(parsed.description || ""),
        keywords: Array.isArray(parsed.keywords)
          ? parsed.keywords.slice(0, 3).map(String)
          : [],
      };

      if (!result.title || !result.script || !result.description || result.keywords.length === 0) {
        throw new Error("Gemini returned missing required fields");
      }

      console.log("[gemini] Script generated successfully:", result.title);
      return result;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      console.log(`[gemini] Attempt ${attempt} failed:`, lastError.message);
    }
  }

  throw lastError || new Error("Gemini script generation failed");
}
