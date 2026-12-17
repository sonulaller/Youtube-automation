// lib/creatomate.ts
// Starts a video render using Creatomate REST API (inline RenderScript).
// Returns the render id.

export interface CreatomateRenderResult {
  id: string;
}

export async function startRender({
  clips,
  voiceUrl,
  title,
  description,
}: {
  clips: string[];
  voiceUrl: string;
  title: string;
  description: string;
}): Promise<CreatomateRenderResult> {
  const apiKey = process.env.CREATOMATE_API_KEY;
  const appUrl = process.env.APP_URL;
  const cronSecret = process.env.CRON_SECRET;

  if (!apiKey || !appUrl || !cronSecret) {
    throw new Error("Missing CREATOMATE_API_KEY, APP_URL, or CRON_SECRET");
  }

  console.log("[creatomate] Starting render with", clips.length, "clips...");

  const webhookUrl = `${appUrl}/api/webhook?key=${cronSecret}`;

  const source: any = {
    output_format: "mp4",
    width: 1080,
    height: 1920,
    frame_rate: 30,
    duration: 30, // will be adjusted; Creatomate follows voiceover length via audio element
    elements: [
      // Stock clips played one after another
      ...clips.map((clipUrl, index) => ({
        type: "video",
        source: clipUrl,
        fit: "cover",
        muted: true,
        offset: { x: "center", y: "center" },
        start_time: index * 7, // each clip ~7 seconds
        duration: 7,
        scale: 1,
      })),
      // Voiceover audio
      {
        type: "audio",
        source: voiceUrl,
        start_time: 0,
        volume: 100,
      },
      // Auto captions text element
      {
        type: "text",
        text: "{{transcript}}",
        font_family: "Arial Black",
        font_weight: "bold",
        font_size: 40,
        fill: "rgba(255, 255, 255, 1)",
        stroke: "rgba(0, 0, 0, 1)",
        stroke_width: 4,
        x: "50%",
        y: "85%",
        width: "90%",
        text_align: "center",
        transcript_source: {
          type: "audio",
          source: voiceUrl,
        },
        transcript_effect: "highlight",
        start_time: 0,
        duration: 30,
      },
    ],
  };

  const res = await fetch("https://api.creatomate.com/v1/renders", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      source,
      webhook_url: webhookUrl,
      metadata: JSON.stringify({ title, description }),
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Creatomate API error (${res.status}): ${text}`);
  }

  const data = await res.json();
  console.log("[creatomate] Render started, id:", data.id);
  return { id: data.id };
}
