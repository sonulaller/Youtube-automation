// lib/pexels.ts
// Fetches vertical stock video clips from Pexels based on keywords.

export async function getClips(keywords: string[]): Promise<string[]> {
  const apiKey = process.env.PEXELS_API_KEY;

  if (!apiKey) {
    throw new Error("Missing PEXELS_API_KEY");
  }

  const urls: string[] = [];
  const fallbackKeyword = "nature";

  console.log("[pexels] Fetching clips for keywords:", keywords);

  for (const keyword of keywords) {
    try {
      const res = await fetch(
        `https://api.pexels.com/videos/search?query=${encodeURIComponent(keyword)}&orientation=portrait&size=medium&per_page=5`,
        {
          headers: { Authorization: apiKey },
        }
      );

      if (!res.ok) {
        console.log(`[pexels] Keyword "${keyword}" failed (${res.status}), trying fallback`);
        continue;
      }

      const data = await res.json();
      const videos = data.videos || [];

      if (videos.length === 0) {
        console.log(`[pexels] No results for "${keyword}", trying fallback "${fallbackKeyword}"`);
        const fbRes = await fetch(
          `https://api.pexels.com/videos/search?query=${encodeURIComponent(fallbackKeyword)}&orientation=portrait&size=medium&per_page=5`,
          { headers: { Authorization: apiKey } }
        );
        if (!fbRes.ok) continue;
        const fbData = await fbRes.json();
        const fbVideos = fbData.videos || [];
        if (fbVideos.length === 0) continue;

        const video = fbVideos[Math.floor(Math.random() * fbVideos.length)];
        const mp4 = pickBestMp4(video.video_files);
        if (mp4) urls.push(mp4);
        continue;
      }

      const video = videos[Math.floor(Math.random() * videos.length)];
      const mp4 = pickBestMp4(video.video_files);
      if (mp4) urls.push(mp4);
    } catch (err) {
      console.log(`[pexels] Error for keyword "${keyword}":`, err);
    }
  }

  // Ensure at least some clips
  if (urls.length === 0) {
    console.log("[pexels] All keywords failed, using fallback only");
    try {
      const res = await fetch(
        `https://api.pexels.com/videos/search?query=${encodeURIComponent(fallbackKeyword)}&orientation=portrait&size=medium&per_page=5`,
        { headers: { Authorization: apiKey } }
      );
      if (res.ok) {
        const data = await res.json();
        const videos = data.videos || [];
        for (const video of videos.slice(0, 3)) {
          const mp4 = pickBestMp4(video.video_files);
          if (mp4) urls.push(mp4);
        }
      }
    } catch {
      // ignore
    }
  }

  console.log("[pexels] Clips ready:", urls.length, "URLs");
  return urls.slice(0, 5);
}

function pickBestMp4(files: any[]): string | null {
  if (!files || files.length === 0) return null;

  // Prefer height >= 1280 (vertical HD)
  const hd = files.find((f) => f.file_type === "mp4" && (f.height || 0) >= 1280);
  if (hd) return hd.link;

  // Fallback to any mp4
  const anyMp4 = files.find((f) => f.file_type === "mp4");
  if (anyMp4) return anyMp4.link;

  return null;
}
