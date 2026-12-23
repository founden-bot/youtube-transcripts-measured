// The same eight videos through a hosted API, Suprsonic's: the transcript (POST /v1/audio/transcribe) and the subtitle
// file (POST /v1/subtitles/generate). It writes down what is said, so it does not need the video to have captions.
//
//   SUPRSONIC_API_KEY=omk_... node tests/hosted.mjs      (a paid API: about 35 credits for the transcripts, 16 for the files)

import { appendFileSync, readFileSync } from "node:fs";

const KEY = process.env.SUPRSONIC_API_KEY;
if (!KEY) { console.log("no key here"); process.exit(0); }
const VIDEOS = JSON.parse(readFileSync(new URL("./videos.json", import.meta.url)));

async function ask(path, id) {
  const began = Date.now();
  for (;;) {
    // A long video is worked on in the background: the same request again asks how it stands, and is not charged again.
    const answer = await fetch("https://suprsonic.ai/v1" + path, {
      method: "POST", signal: AbortSignal.timeout(180_000),
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ audio_url: "https://www.youtube.com/watch?v=" + id }),
    }).then((response) => response.json());
    if (answer.data?.status !== "processing") return { ...answer, seconds: Math.round((Date.now() - began) / 1000) };
    if (Date.now() - began > 300_000) throw new Error("still working after five minutes");
    await new Promise((next) => setTimeout(next, 5_000));
  }
}

for (const [name, path] of [["Suprsonic transcript", "/audio/transcribe"], ["Suprsonic subtitle file", "/subtitles/generate"]]) {
  const said = Object.fromEntries(await Promise.all(VIDEOS.map(async (id) => {
    try {
      const answer = await ask(path, id);
      const text = JSON.stringify(answer.data ?? "");
      return [id, answer.success && text.length > 80 ? `arrived in ${answer.seconds} s, ${answer.credits_used ?? "?"} credits` : answer.error?.title || "nothing in it"];
    } catch (error) { return [id, String(error.message).slice(0, 110)]; }
  })));
  const count = Object.values(said).filter((word) => word.startsWith("arrived")).length;
  console.log(`${name} | ${count} of ${VIDEOS.length}`, JSON.stringify(said));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- ${name}: ${count} of ${VIDEOS.length}\n`);
}
process.exit(0);
