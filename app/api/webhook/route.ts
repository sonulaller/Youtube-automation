// app/api/webhook/route.ts
// Creatomate webhook endpoint.
// Verified by query param ?key=<CRON_SECRET>.
// On success: uploads video to YouTube. On failure: logs error.
// Always returns 200 so Creatomate does not retry endlessly.

import { uploadToYouTube } from "@/lib/youtube";

export const maxDuration = 60;

export async function POST(req: Request): Promise<Response> {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.log("[webhook] Missing CRON_SECRET");
    return new Response("ok", { status: 200 });
  }

  // Verify query param key
  const url = new URL(req.url);
  const key = url.searchParams.get("key");
  if (key !== cronSecret) {
    console.log("[webhook] Unauthorized: invalid key");
    return new Response("ok", { status: 200 });
  }

  console.log("[webhook] Received Creatomate webhook");

  try {
    const body = await req.json();
    const status = body.status;
    const videoUrl = body.url;
    const metadataRaw = body.metadata;

    console.log("[webhook] Status:", status);

    if (status === "succeeded" && videoUrl) {
      console.log("[webhook] Render succeeded, video:", videoUrl);

      let title = "AI Shorts";
      let description = "";

      if (metadataRaw) {
        try {
          const metadata = typeof metadataRaw === "string" ? JSON.parse(metadataRaw) : metadataRaw;
          title = metadata.title || title;
          description = metadata.description || description;
        } catch {
          console.log("[webhook] Could not parse metadata, using defaults");
        }
      }

      console.log("[webhook] Uploading to YouTube...");
      const result = await uploadToYouTube({ videoUrl, title, description });
      console.log("[webhook] YouTube upload complete, video id:", result.videoId);
    } else if (status === "failed") {
      console.log("[webhook] Render failed:", body);
    } else {
      console.log("[webhook] Unknown status:", status);
    }
  } catch (err) {
    console.error("[webhook] Error handling webhook:", err);
  }

  // Always return 200 quickly so Creatomate does not retry
  return new Response("ok", { status: 200 });
}
