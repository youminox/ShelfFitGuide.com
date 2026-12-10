#!/usr/bin/env node
/**
 * Final Full-Site Audit for ShelfFitGuide.com:
 * - Verifies 1,500 transactional + 100 informational = 1,600 completed items
 * - Verifies word counts: >= 1100 transactional, >= 850 informational
 * - Verifies transactional .webp images exist and are strictly < 100 KB
 * - Verifies informational articles have NO images
 * - Verifies zero banned AI phrases, ads.txt, Google verification HTML, and Amazon affiliate tags
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const MAX_BYTES = 100 * 1024;
const BANNED = [
  "in today's fast-paced world",
  "delve into",
  "whether you're a seasoned",
  "in conclusion",
  "game-changer",
  "look no further",
];

const plan = fs
  .readFileSync(PLAN_PATH, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

let txDone = 0;
let infoDone = 0;
const errors = [];
let minTxWords = Infinity;
let maxTxWords = 0;
let minInfoWords = Infinity;
let maxInfoWords = 0;
let maxImageBytes = 0;

// Check static compliance files
const adsTxt = path.join(ROOT, "public", "ads.txt");
if (!fs.existsSync(adsTxt) || !fs.readFileSync(adsTxt, "utf8").includes("pub-1070738569472471")) {
  errors.push("Missing or invalid public/ads.txt");
}
const gscFile = path.join(ROOT, "public", "google07464c8c60a81e7a.html");
if (!fs.existsSync(gscFile) || !fs.readFileSync(gscFile, "utf8").includes("google07464c8c60a81e7a.html")) {
  errors.push("Missing or invalid public/google07464c8c60a81e7a.html");
}
const amazonLib = fs.readFileSync(path.join(ROOT, "src", "lib", "amazon.ts"), "utf8");
if (!amazonLib.includes("shelffitguide-20") || !amazonLib.includes("shelffitguide-21")) {
  errors.push("Missing shelffitguide-20 or shelffitguide-21 in src/lib/amazon.ts");
}

for (const item of plan) {
  if (item.status !== "completed") {
    errors.push(`Not completed: ${item.slug} (${item.status})`);
    continue;
  }

  const artPath = path.join(ARTICLES_DIR, `${item.slug}.json`);
  if (!fs.existsSync(artPath)) {
    errors.push(`Missing article JSON: ${item.slug}`);
    continue;
  }
  const raw = fs.readFileSync(artPath, "utf8");
  const lower = raw.toLowerCase();
  for (const b of BANNED) {
    if (lower.includes(b)) errors.push(`Banned phrase "${b}" in ${item.slug}`);
  }
  const art = JSON.parse(raw);

  if (item.type === "transactional") {
    txDone++;
    minTxWords = Math.min(minTxWords, art.wordCount);
    maxTxWords = Math.max(maxTxWords, art.wordCount);
    if (art.wordCount < 1100) errors.push(`Transactional < 1100 words: ${item.slug} (${art.wordCount})`);
    const imgPath = path.join(ROOT, "public", "images", "articles", `${item.slug}.webp`);
    if (!fs.existsSync(imgPath)) {
      errors.push(`Missing transactional image: ${imgPath}`);
    } else {
      const sz = fs.statSync(imgPath).size;
      maxImageBytes = Math.max(maxImageBytes, sz);
      if (sz >= MAX_BYTES || sz < 4096) {
        errors.push(`Invalid image size (${sz} bytes): ${imgPath}`);
      }
    }
  } else {
    infoDone++;
    minInfoWords = Math.min(minInfoWords, art.wordCount);
    maxInfoWords = Math.max(maxInfoWords, art.wordCount);
    if (art.wordCount < 850) errors.push(`Informational < 850 words: ${item.slug} (${art.wordCount})`);
    if (art.imagePath !== null) errors.push(`Informational has imagePath !== null: ${item.slug}`);
    const unexpectedImg = path.join(ROOT, "public", "images", "articles", `${item.slug}.webp`);
    if (fs.existsSync(unexpectedImg)) {
      errors.push(`Unexpected image for informational item: ${unexpectedImg}`);
    }
  }
}

const webpCount = fs
  .readdirSync(path.join(ROOT, "public", "images", "articles"))
  .filter((f) => f.endsWith(".webp")).length;
if (webpCount !== 1500) {
  errors.push(`Expected exactly 1500 .webp images on disk (0 for informational), got ${webpCount}`);
}

console.log(
  `Audit Summary: txDone=${txDone}/1500 (${minTxWords}-${maxTxWords}w), infoDone=${infoDone}/1000 (${minInfoWords}-${maxInfoWords}w), webpOnDisk=${webpCount}/1500, maxImageBytes=${maxImageBytes} (${(maxImageBytes / 1024).toFixed(1)} KB)`
);

if (errors.length > 0 || txDone !== 1500 || infoDone !== 1000) {
  console.error(`Audit FAILED with ${errors.length} errors:`);
  for (const e of errors.slice(0, 30)) console.error(" -", e);
  process.exit(1);
}

console.log("FINAL AUDIT PASSED 100%!");
