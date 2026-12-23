// What four Node packages bring home of the same eight public videos' English captions.
//
//   npm install youtube-transcript youtube-transcript-plus youtube-caption-extractor youtubei.js
//   node tests/node.mjs

import { appendFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";

const VIDEOS = JSON.parse(readFileSync(new URL("./videos.json", import.meta.url)));
const ENOUGH = 80;
const version = (name) => JSON.parse(readFileSync(new URL(`../node_modules/${name}/package.json`, import.meta.url))).version;
const words = (lines) => lines.map((line) => line.text).join(" ");

const TOOLS = {
  "youtube-transcript": async (id) => words(await (await import("youtube-transcript")).fetchTranscript(id)),
  "youtube-transcript-plus": async (id) => words(await (await import("youtube-transcript-plus")).fetchTranscript(id)),
  "youtube-caption-extractor": async (id) =>
    words(await createRequire(import.meta.url)("youtube-caption-extractor").getSubtitles({ videoID: id, lang: "en" })),
  "youtubei.js": async (id) => {
    const { Innertube, Log } = await import("youtubei.js");
    Log.setLevel(Log.Level.NONE);
    const info = await (await Innertube.create()).getInfo(id);
    const shown = await info.getTranscript();
    return shown.transcript.content.body.initial_segments.map((line) => line.snippet?.text ?? "").join(" ");
  },
};

for (const [name, get] of Object.entries(TOOLS)) {
  const said = {};
  for (const id of VIDEOS) {
    try {
      const text = await Promise.race([get(id), new Promise((_, no) => setTimeout(() => no(new Error("no answer in 30 s")), 30_000))]);
      said[id] = text.length >= ENOUGH ? "arrived" : "nothing in it";
    } catch (error) {
      said[id] = String(error.message || error.name).replace(/\s+/g, " ").slice(0, 110);
    }
  }
  const count = Object.values(said).filter((word) => word === "arrived").length;
  console.log(`${name} ${version(name)} | ${count} of ${VIDEOS.length}`, JSON.stringify(said));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- ${name} ${version(name)}: ${count} of ${VIDEOS.length}\n`);
}
process.exit(0);
