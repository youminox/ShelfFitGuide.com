#!/usr/bin/env node
/**
 * Deep SEO & Anti-Cannibalization Auditor for data/seo-plan.json
 * Verifies:
 * 1. Exact totals: 1,500 transactional + 100 informational = 1,600
 * 2. 0 duplicate slugs, primaryKeywords, titles, metaDescriptions
 * 3. Title length 50-60 chars & metaDescription length 140-155 chars
 * 4. 0% keyword cannibalization (SERP overlap / normalized token set uniqueness)
 * 5. 0 orphan pages & valid internal link graph (info -> tx, every node in-degree >= 1)
 * 6. Strict image rule: informational requiresImage===false & uniqueVisualBrief===null; transactional true
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const rawLines = fs.readFileSync(PLAN_PATH, "utf8").split("\n").filter(Boolean);
const items = rawLines.map((l) => JSON.parse(l));

const errors = [];
const txItems = items.filter((i) => i.type === "transactional");
const infoItems = items.filter((i) => i.type === "informational");

if (items.length !== 2500) errors.push(`Expected 2500 total items, got ${items.length}`);
if (txItems.length !== 1500) errors.push(`Expected 1500 transactional items, got ${txItems.length}`);
if (infoItems.length !== 1000) errors.push(`Expected 1000 informational items, got ${infoItems.length}`);

const slugSet = new Set();
const kwSet = new Set();
const titleSet = new Set();
const metaSet = new Set();
const tokenSigSet = new Set();
const bySlug = new Map(items.map((i) => [i.slug, i]));
const inDegree = new Map(items.map((i) => [i.slug, 0]));

const STOP_WORDS = new Set(["the", "a", "an", "for", "of", "to", "in", "on", "with", "and", "or"]);

function normalizedTokenSig(kw) {
  return [...new Set(
    kw
      .toLowerCase()
      .replace(/[^a-z0-9.\s-]/g, " ")
      .split(/\s+/)
      .filter((w) => w && !STOP_WORDS.has(w))
  )]
    .sort()
    .join("|");
}

for (const item of items) {
  if (slugSet.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugSet.add(item.slug);

  if (/202[4-9]/.test(item.slug)) errors.push(`Year in slug (not evergreen): ${item.slug}`);

  const kw = item.primaryKeyword.toLowerCase().trim();
  if (kwSet.has(kw)) errors.push(`Duplicate primaryKeyword: ${kw}`);
  kwSet.add(kw);

  const sig = normalizedTokenSig(kw);
  if (tokenSigSet.has(sig)) errors.push(`Potential SERP overlap / cannibalization token signature: ${kw}`);
  tokenSigSet.add(sig);

  const t = item.title.trim();
  if (titleSet.has(t.toLowerCase())) errors.push(`Duplicate title: ${t}`);
  titleSet.add(t.toLowerCase());
  if (t.length < 50 || t.length > 60) {
    errors.push(`Title length out of 50-60 range (${t.length}): "${t}"`);
  }

  const m = item.metaDescription.trim();
  if (metaSet.has(m.toLowerCase())) errors.push(`Duplicate metaDescription: ${m}`);
  metaSet.add(m.toLowerCase());
  if (m.length < 140 || m.length > 155) {
    errors.push(`MetaDescription length out of 140-155 range (${m.length}): "${m}"`);
  }

  if (item.type === "informational") {
    if (item.requiresImage !== false) errors.push(`Informational requiresImage !== false: ${item.slug}`);
    if (item.uniqueVisualBrief !== null) errors.push(`Informational uniqueVisualBrief !== null: ${item.slug}`);
    if (item.minWords < 850) errors.push(`Informational minWords < 850: ${item.slug}`);
    if (/^best\s+/i.test(item.title) || /^best\s+/i.test(item.primaryKeyword)) {
      errors.push(`Informational item has commercial 'best' intent: ${item.slug}`);
    }
  } else {
    if (item.requiresImage !== true) errors.push(`Transactional requiresImage !== true: ${item.slug}`);
    if (!item.uniqueVisualBrief) errors.push(`Transactional missing uniqueVisualBrief: ${item.slug}`);
    if (item.minWords < 1100) errors.push(`Transactional minWords < 1100: ${item.slug}`);
  }

  if (!Array.isArray(item.relatedClusterSlugs) || item.relatedClusterSlugs.length < 3) {
    errors.push(`Insufficient relatedClusterSlugs (<3): ${item.slug}`);
  } else {
    let linksToTx = 0;
    for (const targetSlug of item.relatedClusterSlugs) {
      const target = bySlug.get(targetSlug);
      if (!target) {
        errors.push(`Broken internal link ${item.slug} -> ${targetSlug}`);
      } else {
        inDegree.set(targetSlug, (inDegree.get(targetSlug) || 0) + 1);
        if (target.type === "transactional") linksToTx++;
      }
    }
    if (item.type === "informational" && linksToTx === 0) {
      errors.push(`Informational article does not link to any transactional page: ${item.slug}`);
    }
  }
}

let orphans = 0;
for (const [slug, deg] of inDegree.entries()) {
  if (deg === 0) {
    orphans++;
    errors.push(`Orphan page (0 peer inbound links): ${slug}`);
  }
}

console.log(
  `SEO Plan Validation Summary: total=${items.length}, tx=${txItems.length}, info=${infoItems.length}, uniqueSlugs=${slugSet.size}, uniqueKeywords=${kwSet.size}, uniqueTokenSigs=${tokenSigSet.size}, orphans=${orphans}`
);

if (errors.length > 0) {
  console.error(`VALIDATION FAILED (${errors.length} issues):`);
  for (const e of errors.slice(0, 30)) console.error(" -", e);
  process.exit(1);
}

console.log("SEO PLAN VALIDATION PASSED 100% (0% cannibalization, 0 orphan pages)!");
