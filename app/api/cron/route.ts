// app/api/cron/route.ts
// Daily cron endpoint that triggers the full AI Shorts pipeline.
// Secured by Authorization: Bearer <CRON_SECRET> header.
// Supports ?dry=1 for cheap script-only testing.

import { generateScript } from "@/lib/gemini";
import { makeVoiceover } from "@/lib/elevenlabs";
import { getClips } from "@/lib/pixabay";
import { startRender } from "@/lib/creatomate";

export const maxDuration = 60;

export async function GET(req: Request): Promise<Response> {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    return new Response(JSON.stringify({ error: "Missing CRON_SECRET" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Check Authorization header
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${cronSecret}`) {
    console.log("[cron] Unauthorized: missing or invalid Bearer token");
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const url = new URL(req.url);
  const dry = url.searchParams.get("dry") === "1";

  console.log("[cron] Starting pipeline (dry=" + dry + ")");

  try {
    // Step 1: Generate script
    console.log("[cron] Step 1: Generating script with Gemini...");
    const script = await generateScript();
    console.log("[cron] Script ready:", script.title);

    if (dry) {
      console.log("[cron] Dry run complete. Script JSON:");
      console.log(JSON.stringify(script, null, 2));
      return new Response(JSON.stringify({ ok: true, dry: true, script }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Step 2: Make voiceover
    console.log("[cron] Step 2: Creating voiceover with ElevenLabs...");
    const voiceUrl = await makeVoiceover(script.script);
    console.log("[cron] Voiceover URL:", voiceUrl);

    // Step 3: Get clips
    console.log("[cron] Step 3: Fetching clips from Pixabay...");
    const clips = await getClips(script.keywords);
    console.log("[cron] Clips ready:", clips.length);

    // Step 4: Start render
    console.log("[cron] Step 4: Starting render with Creatomate...");
    const render = await startRender({
      clips,
      voiceUrl,
      title: script.title,
      description: script.description,
    });
    console.log("[cron] Render started, id:", render.id);

    return new Response(
      JSON.stringify({ ok: true, renderId: render.id, title: script.title }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[cron] Error:", message);
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
