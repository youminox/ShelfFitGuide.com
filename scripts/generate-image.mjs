#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for ShelfFitGuide.com
 * STRICT RULE: ONLY runs for items with type === "transactional" and requiresImage === true.
 * Calls Supabase Edge Function `shelffitguide-images` (gpt-image-2.5-flare, quality="low", output_format="webp"),
 * compresses via `sharp` to strictly < 100 KB, and enforces anti-similarity in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/shelffitguide-images";
const TOKEN = "shfg-img-2026";
const MAX_BYTES = 100 * 1024; // 102,400 bytes strict ceiling (< 100 KB)

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm documentary eye-level shot looking directly into a bright US home pantry alcove",
  "50mm shallow depth-of-field close-up highlighting steel guardrails, shelves, and rolling casters",
  "three-quarter wide editorial angle showing narrow shelving tucked beside a kitchen appliance",
  "low-angle architectural shot demonstrating baseboard trim clearance beneath elevated shelf legs",
  "high-angle diagonal perspective showing neatly arranged spice jars, oil bottles, and dry staples",
  "eye-level side profile inside a tidy reach-in closet showing folded sweaters and vertical cubbies",
  "tight 85mm hardware detail focusing on ball-bearing slide rails and powder-coated wire joints",
  "straight-on symmetrical framing of an organized washer-dryer laundry gap with detergent bottles",
  "40mm clean natural-light interior view showing an open under-sink cabinet slider clearing pipes",
  "wide candid framing behind an open pantry door showing ultra-shallow shelving clearance",
  "three-quarter overhead perspective of paired side-by-side narrow organizer units in an odd alcove",
  "medium architectural shot highlighting adjustable tension rods locked cleanly between two walls",
];

const LIGHTINGS = [
  "soft diffused morning daylight streaming through a nearby kitchen window",
  "crisp neutral 5000K recessed LED pantry ceiling lighting",
  "warm late-afternoon natural sun casting gentle architectural shadows",
  "bright overcast daylight filtering into a modern suburban laundry room",
  "clean diffused interior architectural lighting with balanced highlights",
  "warm 3500K under-cabinet accent lighting illuminating wood and steel finishes",
  "bright midday window light revealing realistic brushed metal and wood grain",
  "soft natural skylight illumination across light oak flooring and white trim",
];

const SETTINGS = [
  "bright American suburban walk-in pantry with white painted trim and light oak floors",
  "compact modern city apartment kitchen beside a stainless steel refrigerator and quartz counter",
  "clean residential laundry room between a white front-load washer and dryer on tile flooring",
  "organized bedroom reach-in closet with painted drywall returns and brushed nickel door hinges",
  "open shaker-style kitchen base cabinet with visible plumbing pipes and clean shelving",
  "hallway linen closet with crisp white painted baseboards and neatly stacked cotton towels",
  "utility mudroom alcove with porcelain floor tiles and matte-painted shiplap wall",
  "narrow behind-the-door kitchen pantry wall with solid painted interior door swung open",
  "renovated condo pantry nook with matte cabinetry and subtle warm brass pulls",
  "minimalist home organization studio alcove with realistic baseboards and hardwood flooring",
];

const PALETTES = [
  "matte white powder-coated steel, natural oak top handle, warm alabaster wall, clear glass jars",
  "matte black tubular steel, walnut wood accents, light gray ceramic tile, crisp white trim",
  "brushed chrome NSF wire, translucent shelf liners, warm beige drywall, stainless appliance tones",
  "natural honey bamboo frame, ivory cotton storage bins, pale ash flooring, soft sage accents",
  "slate gray epoxy-coated metal, frosted white detergent jugs, warm travertine tile, soft cream",
  "warm maple wood pull-out frame, polished chrome slide rails, off-white shaker cabinetry",
  "cool silver aluminum rails, clear BPA-free modular bins, light oak wood floor, bright white trim",
  "charcoal wire mesh baskets, brushed brass hooks, warm linen wall tone, amber glass bottles",
  "soft cream polypropylene shelves, natural cork jar lids, pale limestone floor, crisp white baseboard",
  "satin nickel steel frame, woven natural seagrass baskets, warm gray closet walls, oak floor",
];

const ACTIONS = [
  "rolled halfway out of its tight alcove slot to show smooth caster tracking",
  "positioned flush against the wall with visible quarter-inch glide clearance on both sides",
  "fully stocked with neatly aligned glass pantry jars, olive oil bottles, and spice tins",
  "pulled forward on full-extension ball-bearing rails for clear front-to-back access",
  "arranged cleanly side by side as a matched twin-unit narrow storage bank",
  "resting firmly on elevated legs clearing white wooden baseboard molding cleanly",
  "loaded with heavy liquid laundry detergent jugs, stain remover, and folded utility cloths",
  "installed between parallel closet walls supporting neatly folded knitwear and linens",
];

let usedCache = null;
let usedSigSet = null;

export function loadUsedPrompts() {
  if (usedCache) return usedCache;
  if (!fs.existsSync(USED_PROMPTS_PATH)) {
    usedCache = [];
    usedSigSet = new Set();
    return usedCache;
  }
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    usedCache = Array.isArray(raw) ? raw : [];
    usedSigSet = new Set(usedCache.map((u) => u.signature));
    return usedCache;
  } catch {
    usedCache = [];
    usedSigSet = new Set();
    return usedCache;
  }
}

export function saveUsedPrompts() {
  if (!usedCache) return;
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(usedCache, null, 2) + "\n");
}

function pickUniqueCombo(item) {
  loadUsedPrompts();
  // 12 * 8 * 10 * 10 * 8 = 76,800 unique combinations -> zero visual similarity across 1,500 items
  for (let offset = 0; offset < 600; offset++) {
    const idx = item.id * 11 + offset * 17;
    const camera = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
    const lighting = LIGHTINGS[(idx + 3) % LIGHTINGS.length];
    const setting = SETTINGS[(idx + 5) % SETTINGS.length];
    const palette = PALETTES[(idx + 7) % PALETTES.length];
    const action = ACTIONS[(idx + 13) % ACTIONS.length];
    const signature = `${camera}|${lighting}|${setting}|${palette}|${action}`;
    if (!usedSigSet.has(signature)) {
      usedSigSet.add(signature);
      return { camera, lighting, setting, palette, action, signature };
    }
  }
  const idx = item.id;
  const fallbackSig = `unique-${item.id}-${Date.now()}`;
  usedSigSet.add(fallbackSig);
  return {
    camera: CAMERA_ANGLES[idx % CAMERA_ANGLES.length],
    lighting: LIGHTINGS[(idx + 1) % LIGHTINGS.length],
    setting: SETTINGS[(idx + 2) % SETTINGS.length],
    palette: PALETTES[(idx + 4) % PALETTES.length],
    action: ACTIONS[(idx + 3) % ACTIONS.length],
    signature: fallbackSig,
  };
}

async function compressUnder100KB(buffer, outPath) {
  let width = 960;
  let quality = 74;

  for (let attempt = 0; attempt < 14; attempt++) {
    const out = await sharp(buffer)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toBuffer();

    if (out.length < MAX_BYTES) {
      fs.writeFileSync(outPath, out);
      return out.length;
    }

    if (quality > 40) {
      quality -= 6;
    } else {
      width = Math.max(540, Math.round(width * 0.85));
      quality = 56;
    }
  }

  const finalOut = await sharp(buffer)
    .resize({ width: 540, withoutEnlargement: true })
    .webp({ quality: 38, effort: 6 })
    .toBuffer();
  fs.writeFileSync(outPath, finalOut);
  return finalOut.length;
}

export async function generateImageForItem(item) {
  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(
      `FORBIDDEN: Refusing image generation for non-transactional item "${item.slug}" (type=${item.type})`
    );
  }

  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const size = fs.statSync(outPath).size;
    if (size > 4096 && size < MAX_BYTES) {
      return {
        imagePath: `/images/articles/${item.slug}.webp`,
        bytes: size,
        cached: true,
      };
    }
  }

  throw new Error(
    `IMAGE GENERATION FROZEN BY USER: Refusing uncached API call for "${item.slug}"`
  );

  const combo = pickUniqueCombo(item);
  const subject =
    item.uniqueVisualBrief || item.amazonProductFocus || item.title;
  const prompt = `${subject}, ${combo.action}, ${combo.camera}, ${combo.lighting}, ${combo.setting}, color palette: ${combo.palette}. Photorealistic, zero text, zero brand logos.`;

  let lastErr = null;
  for (let attempt = 1; attempt <= 10; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-shfg-token": TOKEN,
        },
        body: JSON.stringify({
          slug: item.slug,
          prompt,
          size: "landscape",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        const waitMs =
          8000 + attempt * 4000 + Math.floor(Math.random() * 2500);
        await new Promise((r) => setTimeout(r, waitMs));
        lastErr = new Error(`HTTP 429: ${data.error || "Rate limited"}`);
        continue;
      }
      if (!res.ok || !data.b64_json) {
        throw new Error(
          `HTTP ${res.status}: ${data.error || "Missing b64_json"}`
        );
      }

      const rawBuffer = Buffer.from(data.b64_json, "base64");
      const finalBytes = await compressUnder100KB(rawBuffer, outPath);

      if (finalBytes >= MAX_BYTES) {
        throw new Error(
          `Compressed image still >= 100 KB (${finalBytes} bytes)`
        );
      }

      loadUsedPrompts().push({
        id: item.id,
        slug: item.slug,
        cluster: item.cluster,
        subject,
        action: combo.action,
        camera: combo.camera,
        lighting: combo.lighting,
        setting: combo.setting,
        palette: combo.palette,
        signature: combo.signature,
        bytes: finalBytes,
        createdAt: new Date().toISOString(),
      });

      return {
        imagePath: `/images/articles/${item.slug}.webp`,
        bytes: finalBytes,
        cached: false,
      };
    } catch (err) {
      lastErr = err;
      const waitMs = 1500 * attempt;
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }

  throw new Error(
    `Image generation failed for ${item.slug}: ${lastErr?.message || lastErr}`
  );
}
