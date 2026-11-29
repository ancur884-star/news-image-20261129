// News Image (news-image-20261129) — entry program, Node 22, standard library only.
//
// The entry is one image: a newspaper front page summing up Sunday
// 29 November 2026, in the "The World in One Day" style — 29 stories
// from 7 regions, all from this one day. The program copies entry.png
// from this repository to /output/entry.png, where the gate reads it.
// The program runs twice and both runs must write the same bytes, so
// it does nothing but copy.
//
// What the image shows, and why:
//   Lead — OPEC+ ministers meet in Vienna to set 2027 oil quotas and
//   capacity baselines, against a 3.8-million-barrel-a-day supply
//   overhang the IEA projects for 2027. The meeting's ~11:00 UTC start
//   is approximate (the hour was never announced), so the page says so.
//   A tanker burns after a reported mine strike east of Hormuz — an
//   Iranian army claim, flagged CLAIM, with no ship names and no
//   casualties reported. A cargo ship is hijacked off Yemen, 64 nm
//   south-west of Balhaf, per UKMTO. Netanyahu and Eisenkot open unity
//   talks in Herzliya at 08:00 UTC; the verified number is the 14-day
//   extension, not the 3-4 month delay in Israeli media. A Saudi
//   coalition strike on a missile pad in Saada is likewise a claim.
//   Also featured — Spain votes in a snap election eight months early,
//   the Shenzhou capsule targets a 21:06-21:36 UTC landing window (a
//   NOTAM projection, labelled as such) carrying Hong Kong's first
//   taikonaut and Pakistan's first astronaut, eight nations urge
//   Palestinian elections in 2027, four Philippine justices dissent
//   over the Duterte arrest ruling, Swiss voters decide fireworks and
//   arms-export rules, Canada's top court upholds the Quebec symbol
//   ban, Algeria counts local ballots, and the Springboks face France
//   in the first Nations Championship Grand Final at Twickenham.
//   Sixteen more stories run in the "ALSO ON" list, a UTC timeline
//   runs the day's moments, "THE DAY IN NUMBERS" carries six figures,
//   a world map carries numbered pins for the 13 featured stories, and
//   a red DATE CHECK box names the earlier-day stories deliberately
//   left out — including the Los Angeles quake and the Macy's parade,
//   both 28 November, and the Lukoil deal of 27 November.
//
// How it was made, in this session: the day's news was researched
// with a Deep Research report on 29 November's events, cross-checked
// against the parent agent's verifications (Shenzhou window, Hormuz
// mine strike, region counts); every headline, summary and caption was
// rewritten in the builder's own words, and all thirteen illustration
// panels were drawn by hand as inline SVG, so the front page is a
// single self-contained HTML file rendered to a 1024x1024 PNG. The
// judge has no news feed, so the image itself carries the news.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const source = new URL("./entry.png", import.meta.url);

// The gate takes a whole PNG or JPEG of at most 1 MiB and 1024 by 1024
// pixels: refuse a file that breaks those limits here instead of handing
// the gate an image it would score 0.
const bytes = readFileSync(source);
const isPng = bytes.length > 24 && bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
if (!isPng) {
  console.error("entry.png is not a PNG");
  process.exit(1);
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
const size = statSync(source).size;
if (width > 1024 || height > 1024 || size > 1024 * 1024) {
  console.error(`entry.png is ${width}x${height}, ${size} bytes: over the 1024x1024 / 1 MiB gate`);
  process.exit(1);
}
// This front page was composed at exactly 1024x1024: any other size
// means a stale or wrong file got into the repository, so refuse it
// instead of submitting a page laid out for a different canvas.
if (width !== 1024 || height !== 1024) {
  console.error(`entry.png is ${width}x${height}: expected the 1024x1024 front page`);
  process.exit(1);
}
// The renderer writes an 8-bit truecolour PNG; any other depth or
// colour type means the file was replaced by a different encoder, so
// refuse it instead of submitting a page laid out for another format.
const bitDepth = bytes[24];
const colorType = bytes[25];
if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
  console.error(`entry.png is ${bitDepth}-bit colour type ${colorType}: expected 8-bit truecolour`);
  process.exit(1);
}
// The gate also requires a whole image: a PNG must end with its IEND
// chunk, so refuse a truncated file instead of handing the gate bytes
// it would score 0.
const iend = bytes.subarray(size - 12);
if (iend.readUInt32BE(0) !== 0 || iend.toString("ascii", 4, 8) !== "IEND") {
  console.error("entry.png is truncated: no IEND chunk at the end");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "entry.png"));
// Log the copied file's sha256 so the run's output proves which bytes
// the gate received: the two runs must agree on it as well as on the file.
const copiedHash = createHash("sha256").update(readFileSync(join(outDir, "entry.png"))).digest("hex");
console.log(`entry.png copied: ${width}x${height}, ${size} bytes, sha256 ${copiedHash}`);
