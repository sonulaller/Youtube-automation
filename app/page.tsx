import Link from "next/link";

export default function Home() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem", maxWidth: "600px", margin: "0 auto" }}>
      <h1>AI Shorts Agent is running</h1>
      <p>
        This project automatically generates YouTube Shorts every day using
        Gemini, ElevenLabs, Pexels, and Creatomate.
      </p>
      <p>
        Cron endpoint: <Link href="/api/cron">/api/cron</Link> (protected by CRON_SECRET)<br />
        Webhook endpoint: <Link href="/api/webhook">/api/webhook</Link> (called by Creatomate)
      </p>
    </main>
  );
}
