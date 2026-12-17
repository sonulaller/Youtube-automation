// lib/youtube.ts
// Uploads video to YouTube as a Short using googleapis OAuth2.
import { google, youtube_v3 } from "googleapis";

export interface YouTubeUploadResult {
  videoId: string;
}

export async function uploadToYouTube({
  videoUrl,
  title,
  description,
}: {
  videoUrl: string;
  title: string;
  description: string;
}): Promise<YouTubeUploadResult> {
  const clientId = process.env.YT_CLIENT_ID;
  const clientSecret = process.env.YT_CLIENT_SECRET;
  const refreshToken = process.env.YT_REFRESH_TOKEN;
  const privacy = process.env.YT_PRIVACY || "private";

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Missing YT_CLIENT_ID, YT_CLIENT_SECRET, or YT_REFRESH_TOKEN");
  }

  console.log("[youtube] Setting up OAuth2 client...");

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
  oauth2Client.setCredentials({ refresh_token: refreshToken });

  const youtube = google.youtube({ version: "v3", auth: oauth2Client });

  // Ensure title has #Shorts
  let finalTitle = title.trim();
  if (!finalTitle.includes("#Shorts")) {
    finalTitle = finalTitle + " #Shorts";
  }
  finalTitle = finalTitle.slice(0, 100);

  console.log("[youtube] Downloading video from:", videoUrl);

  // Download the mp4 as a stream
  const videoRes = await fetch(videoUrl);
  if (!videoRes.ok) {
    throw new Error(`Failed to download video: ${videoRes.status}`);
  }

  const buffer = await videoRes.arrayBuffer();
  const stream = require("stream");
  const readable = stream.Readable.from([Buffer.from(buffer)]);

  const fileName = `shorts-${Date.now()}.mp4`;

  console.log("[youtube] Uploading to YouTube...");

  const response = await youtube.videos.insert(
    {
      part: "snippet,status",
      requestBody: {
        snippet: {
          title: finalTitle,
          description,
          categoryId: "22",
        },
        status: {
          privacyStatus: privacy as any,
          selfDeclaredMadeForKids: false,
        },
      },
      media: {
        body: readable,
        mimeType: "video/mp4",
      },
    }
  );

  const videoId = response.data.id;
  console.log("[youtube] Upload complete, video id:", videoId);
  return { videoId };
}
