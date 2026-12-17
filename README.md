# AI Shorts Agent

AI YouTube Shorts auto-poster project. Har din ek naya Shorts video banta hai aur YouTube par upload hota hai.

## Yeh kya karta hai
1. **Gemini** se script generate hota hai (Niche aur Language se)
2. **ElevenLabs** se voiceover MP3 banta hai
3. **Pixabay** se vertical stock clips fetch hote hain
4. **Creatomate** se video render hota hai (clips + voiceover + auto captions)
5. Creatomate webhook se video **YouTube Shorts** par upload hota hai

## API Keys aur unki websites

| Variable | Website | Link |
|----------|---------|------|
| GEMINI_API_KEY | Google AI Studio | https://aistudio.google.com |
| ELEVENLABS_API_KEY | ElevenLabs | https://elevenlabs.io |
| ELEVENLABS_VOICE_ID | ElevenLabs (Voice Settings) | https://elevenlabs.io |
| PIXABAY_API_KEY | Pixabay | https://www.pixabay.com/api/docs/ |
| CREATOMATE_API_KEY | Creatomate | https://creatomate.com |
| YT_CLIENT_ID / SECRET / REFRESH_TOKEN | Google Cloud Console | https://console.cloud.google.com |
| BLOB_READ_WRITE_TOKEN | Vercel Blob | https://vercel.com/dashboard |
| CRON_SECRET | Koi bhi random string (self-generated) | — |
| APP_URL | Apni Vercel URL | https://vercel.com |

## Local setup

1. Repo clone karo
2. `npm install` chalao
3. `.env.example` copy karke `.env.local` banao aur saare keys bhar do
4. `npm run dev` chalao → http://localhost:3000

## Test karne ka tareeka (Local)

Terminal mein chalao (PowerShell):

```powershell
$headers = @{ Authorization = "Bearer apna_cron_secret" }
Invoke-RestMethod -Uri "http://localhost:3000/api/cron?dry=1" -Headers $headers -Method GET
```

Yeh sirf script generate karega (dry run), koi video nahi banega.

## Vercel deploy

1. `vercel login`
2. `vercel link`
3. Vercel dashboard par jao → Settings → Environment Variables → saare `.env.local` values daalo
4. `APP_URL` = apni Vercel URL (jaise https://ai-shorts.vercel.com)
5. `vercel --prod`

**Zaroori:** Webhook localhost par kaam nahi karega. Deploy ke baad hi Creatomate webhook call kar payega. Ya pher ngrok use karo local testing ke liye.

Pehle videos `private` rahenge (YT_PRIVACY=private). Jab quality thik lage tab `.env.local` mein `YT_PRIVACY=public` karke redeploy karo.

## Cron

Vercel par `vercel.json` mein set hai: roz subah 9:00 AM IST (30 3 * * * UTC).