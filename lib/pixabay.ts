// lib/pixabay.ts
// Fetches stock video clips from Pixabay Videos API based on keywords.

export async function getClips(keywords: string[]): Promise<string[]> {
  const apiKey = process.env.PIXABAY_API_KEY;

  if (!apiKey) {
    throw new Error("Missing PIXABAY_API_KEY");
  }

  const urls: string[] = [];
  const fallbackKeyword = "nature";

  console.log("[pixabay] Fetching clips for keywords:", keywords);

  for (const keyword of keywords) {
    try {
      const mp4 = await fetchClipForKeyword(keyword, apiKey);
      if (mp4) urls.push(mp4);
    } catch (err) {
      console.log(`[pixabay] Error for keyword "${keyword}":`, err);
    }
  }

  // Ensure at least some clips
  if (urls.length === 0) {
    console.log("[pixabay] All keywords failed, using fallback only");
    try {
      const mp4 = await fetchClipForKeyword(fallbackKeyword, apiKey);
      if (mp4) urls.push(mp4);
    } catch {
      // ignore
    }
  }

  console.log("[pixabay] Clips ready:", urls.length, "URLs");
  return urls.slice(0, 5);
}

async function fetchClipForKeyword(keyword: string, apiKey: string, isFallback = false): Promise<string | null> {
  const res = await fetch(
    `https://pixabay.com/api/videos/?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(keyword)}&per_page=10`
  );

  if (!res.ok) {
    if (isFallback) return null;
    console.log(`[pixabay] Keyword "${keyword}" failed (${res.status}), trying fallback "${fallbackKeyword}"`);
    return fetchClipForKeyword(fallbackKeyword, apiKey, true);
  }

  const data = await res.json();
  const hits = data.hits || [];

  if (hits.length === 0) {
    if (isFallback) return null;
    console.log(`[pixabay] No results for "${keyword}", trying fallback "${fallbackKeyword}"`);
    return fetchClipForKeyword(fallbackKeyword, apiKey, true);
  }

  const hit = hits[Math.floor(Math.random() * hits.length)];
  const videos = hit.videos || {};
  const mp4 = pickBestMp4(videos);
  if (mp4) return mp4;

  // If this hit has no usable mp4, try fallback
  if (isFallback) return null;
  console.log(`[pixabay] Hit for "${keyword}" has no usable mp4, trying fallback "${fallbackKeyword}"`);
  return fetchClipForKeyword(fallbackKeyword, apiKey, true);
}

function pickBestMp4(videos: any): string | null {
  if (!videos) return null;

  // Prefer large, then medium
  const large = videos.large;
  if (large && large.url) return large.url;

  const medium = videos.medium;
  if (medium && medium.url) return medium.url;

  return null;
}
