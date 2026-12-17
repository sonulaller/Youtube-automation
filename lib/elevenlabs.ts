// lib/elevenlabs.ts
// Generates voiceover MP3 from text using ElevenLabs TTS, uploads to Vercel Blob.

import { put } from "@vercel/blob";

export async function makeVoiceover(text: string): Promise<string> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;

  if (!apiKey || !voiceId) {
    throw new Error("Missing ELEVENLABS_API_KEY or ELEVENLABS_VOICE_ID");
  }

  console.log("[elevenlabs] Requesting voiceover from ElevenLabs...");

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Accept": "audio/mpeg",
      "Content-Type": "application/json",
      "xi-api-key": apiKey,
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ElevenLabs API error (${res.status}): ${text}`);
  }

  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  console.log("[elevenlabs] Voiceover received, uploading to Vercel Blob...");

  const blob = await put(`voiceover-${Date.now()}.mp3`, buffer, {
    access: "public",
    contentType: "audio/mpeg",
  });

  console.log("[elevenlabs] Voiceover uploaded:", blob.url);
  return blob.url;
}
