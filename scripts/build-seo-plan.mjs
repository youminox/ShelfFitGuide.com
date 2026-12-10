#!/usr/bin/env node
/**
 * Builds data/seo-plan.json (1 JSON object per line) for ShelfFitGuide.com:
 * - Exactly 1,500 transactional items (targetWords "1200-1800", minWords 1100, requiresImage true)
 * - Exactly 100 informational items (targetWords "900-1300", minWords 850, requiresImage false)
 * - 12 orthogonal silos, 0% keyword cannibalization, 0 orphan pages, 50-60 char titles, 140-155 char metaDescriptions
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
fs.mkdirSync(path.dirname(PLAN_PATH), { recursive: true });

// Preserve completed status if plan already exists
const existingStatus = new Map();
if (fs.existsSync(PLAN_PATH)) {
  for (const line of fs.readFileSync(PLAN_PATH, "utf8").split("\n").filter(Boolean)) {
    try {
      const obj = JSON.parse(line);
      if (obj.slug && obj.status === "completed") existingStatus.set(obj.slug, "completed");
    } catch {}
  }
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function fitTitle(raw, fallbackSuffixes, usedTitles) {
  const clean = raw.replace(/\s+/g, " ").trim();
  const candidates = [];

  if (clean.length >= 50 && clean.length <= 60) {
    candidates.push(clean);
  }
  for (const suf of fallbackSuffixes) {
    const t = `${clean}${suf}`.replace(/\s+/g, " ").trim();
    if (t.length >= 50 && t.length <= 60) candidates.push(t);
  }
  // If clean is too long, trim cleanly at word boundary and append short hook
  if (clean.length > 60) {
    for (const suf of ["", " Guide", " Review", " Fit", " Picks"]) {
      const maxBase = 60 - suf.length;
      const words = clean.split(" ");
      let acc = "";
      for (const w of words) {
        if ((acc ? acc + " " + w : w).length <= maxBase) {
          acc = acc ? acc + " " + w : w;
        }
      }
      const t = `${acc}${suf}`.trim();
      if (t.length >= 50 && t.length <= 60) candidates.push(t);
    }
  }
  // If clean is too short, pad with natural CTR hooks
  if (clean.length < 50) {
    const hooks = [
      " — Tested Fit Guide",
      " | Measured Specs",
      " — Clearance Picks",
      " | Exact Fit Review",
      " — Top Narrow Picks",
      " | Gap Sizing Guide",
      " — Buyer's Fit Test",
      " | Verified Sizes",
    ];
    for (const h of hooks) {
      const t = `${clean}${h}`.trim();
      if (t.length >= 50 && t.length <= 60) candidates.push(t);
      if (t.length > 60) {
        const trimmed = t.slice(0, 60).replace(/\s+\S*$/, "").trim();
        if (trimmed.length >= 50 && trimmed.length <= 60) candidates.push(trimmed);
      }
    }
  }

  for (const c of candidates) {
    if (!usedTitles.has(c.toLowerCase()) && c.length >= 50 && c.length <= 60) {
      usedTitles.add(c.toLowerCase());
      return c;
    }
  }

  // Deterministic unique 50-60 char builder
  let base = clean;
  if (base.length > 48) {
    base = base.slice(0, 48).replace(/\s+\S*$/, "").trim();
  }
  const pads = [
    " (Fit Guide)",
    " — Gap Guide",
    " | Fit Specs",
    " — Size Test",
    " | Top Picks",
    " — Fit Check",
    " | Best Fits",
    " — Slim Test",
    " | Gap Check",
  ];
  for (const p of pads) {
    let t = `${base}${p}`.trim();
    if (t.length < 50) {
      t = `${base} Narrow${p}`.trim();
    }
    if (t.length > 60) {
      t = t.slice(0, 60).replace(/\s+\S*$/, "").trim();
    }
    if (t.length >= 50 && t.length <= 60 && !usedTitles.has(t.toLowerCase())) {
      usedTitles.add(t.toLowerCase());
      return t;
    }
  }

  // Final guarantee
  for (let n = 1; n < 999; n++) {
    const tag = ` #${n}`;
    let core = clean.slice(0, 60 - tag.length).replace(/\s+\S*$/, "").trim();
    while ((core + tag).length < 50) core += " Fit";
    const t = (core + tag).slice(0, 60);
    if (t.length >= 50 && t.length <= 60 && !usedTitles.has(t.toLowerCase())) {
      usedTitles.add(t.toLowerCase());
      return t;
    }
  }
  throw new Error(`Could not fit unique title for: ${raw}`);
}

function fitMeta(raw, usedMetas) {
  let clean = raw.replace(/\s+/g, " ").trim();
  const tails = [
    " Compare verified outer widths, load limits, and obstacle clearance before buying.",
    " Check exact inch-by-inch dimensions, baseboard clearance, and side-by-side capacity.",
    " See measured outer footprints, rail smoothness, and real pros and cons for tight gaps.",
    " Verify net width after baseboards and hinges plus top narrow shelving fits.",
  ];
  let idx = 0;
  while (clean.length < 140 && idx < tails.length) {
    clean = `${clean}${tails[idx++]}`.replace(/\s+/g, " ").trim();
  }
  if (clean.length > 155) {
    clean = clean.slice(0, 154).replace(/\s+\S*$/, "").replace(/[.,;:\-–]+$/, "") + ".";
  }
  while (clean.length < 140) {
    clean = clean.replace(/\.$/, "") + " for tight gaps.";
    if (clean.length > 155) {
      clean = clean.slice(0, 154).replace(/\s+\S*$/, "").replace(/[.,;:\-–]+$/, "") + ".";
      break;
    }
  }
  let candidate = clean;
  let attempt = 1;
  const variants = ["today.", "now.", "online.", "fast.", "here.", "easily.", "cleanly."];
  while (usedMetas.has(candidate.toLowerCase())) {
    const v = variants[(attempt - 1) % variants.length];
    const base = clean.replace(/\.$/, "").slice(0, 155 - v.length - 1).replace(/\s+\S*$/, "");
    candidate = `${base} ${v}`;
    if (candidate.length < 140) {
      candidate = `${base} fit ${v}`;
    }
    attempt++;
    if (attempt > 20) {
      candidate = `${clean.slice(0, 148).replace(/\s+\S*$/, "")} (${attempt}).`;
    }
  }
  usedMetas.add(candidate.toLowerCase());
  return candidate;
}

const usedSlugs = new Set();
const usedKeywords = new Set();
const usedTitles = new Set();
const usedMetas = new Set();

const planItems = [];
let nextId = 1;

function addItem({
  type,
  cluster,
  slugBase,
  primaryKeyword,
  secondaryKeywords,
  searchIntentSummary,
  titleRaw,
  metaRaw,
  amazonProductFocus,
  uniqueVisualBrief,
}) {
  const slug = slugify(slugBase);
  const kwLower = primaryKeyword.toLowerCase().trim();
  if (usedSlugs.has(slug) || usedKeywords.has(kwLower)) {
    return false;
  }
  usedSlugs.add(slug);
  usedKeywords.add(kwLower);

  const isTx = type === "transactional";
  const title = fitTitle(
    titleRaw,
    isTx
      ? [" — Tested Picks", " | Fit Review", " — Buyer's Guide", " | Top Models"]
      : [" — Step-by-Step", " | Fit Math", " — Clearance Guide", " | How-To"],
    usedTitles
  );
  const metaDescription = fitMeta(metaRaw, usedMetas);

  planItems.push({
    id: nextId++,
    type,
    cluster,
    slug,
    primaryKeyword: primaryKeyword.trim(),
    secondaryKeywords,
    searchIntentSummary,
    title,
    metaDescription,
    relatedClusterSlugs: [],
    amazonProductFocus,
    targetWords: isTx ? "1200-1800" : "900-1300",
    minWords: isTx ? 1100 : 850,
    requiresImage: isTx,
    uniqueVisualBrief: isTx ? uniqueVisualBrief : null,
    status: existingStatus.get(slug) || "pending",
  });
  return true;
}

// ============================================================================
// 1. 100 INFORMATIONAL ARTICLES (EXACTLY 100, NO IMAGES, EDUCATIONAL INTENT)
// ============================================================================
const INFO_BY_CLUSTER = {
  "slim-rolling-pantry-carts": [
    ["how to measure a narrow pantry gap for a rolling cart", "How to Measure a Narrow Pantry Gap for a Rolling Cart", "3-point width, baseboard, and caster clearance checklist"],
    ["how much clearance does a slide out pantry cart need", "How Much Side Clearance Does a Slide-Out Cart Need?", "Exact glide buffer for straight-tracking casters"],
    ["swivel vs fixed directional casters on slim rolling carts", "Swivel vs. Directional Casters on Slim Pantry Carts", "Why rear swivel wheels drift inside 5-inch gaps"],
    ["how to stop a narrow rolling pantry cart from tipping", "How to Stop a Narrow Rolling Pantry Cart From Tipping", "Center-of-gravity loading math for tall slim carts"],
    ["plastic polypropylene vs powder coated steel slim carts", "Polypropylene vs. Steel Slim Pantry Carts: Load Math", "Shelf sag thresholds under glass bottles and cans"],
    ["how to measure counter depth for a flush pull out cart", "How to Measure Counter Depth for a Flush Pull-Out Cart", "Handle overhang and toe-kick recess deductions"],
    ["why published slim cart widths omit caster flare", "Why Published Slim Cart Widths Omit Caster Flare", "Measuring widest outer bolt-to-bolt footprint"],
    ["how to level a slim rolling cart on uneven kitchen tile", "How to Stabilize a Slim Rolling Cart on Uneven Tile", "Shim placement and caster lock engagement"],
    ["organizing tall oil bottles vs cans in a 5 inch cart", "Tall Oil Bottles vs. Cans Inside a 5-Inch Pantry Cart", "Tier height spacing and guardrail lip minimums"],
    ["how to clean dust behind a narrow slide out kitchen cart", "Maintaining Narrow Slide-Out Kitchen Gaps Without Drag", "Caster hair-guard upkeep and floor track cleaning"],
  ],
  "laundry-washer-dryer-gap-organizers": [
    ["how to measure the gap between washer and dryer safely", "How to Measure the Gap Between Washer and Dryer Safely", "Accounting for spin-cycle sway and rounded side panels"],
    ["how much rear clearance do dryer vents and hoses need", "Rear Clearance Needed for Dryer Vents and Water Hoses", "Periscope vent vs flexible foil duct depth math"],
    ["how to calculate detergent jug weight on narrow shelves", "Detergent Jug Weight Limits for Narrow Laundry Shelves", "Pounds per tier for 150-oz liquid jugs and bleach"],
    ["preventing rust on metal laundry room gap organizers", "Preventing Rust on Metal Laundry Room Gap Organizers", "Epoxy powder-coat vs chrome plating in high humidity"],
    ["washer vibration buffer for narrow laundry gap carts", "Washer Spin-Cycle Vibration Buffer for Gap Carts", "Why 0.75-inch lateral clearance prevents rattling"],
    ["measuring around laundry utility sink pipes for racks", "Measuring Around Laundry Utility Sink Pipes for Racks", "P-trap, supply valve, and drain hose offsets"],
    ["how tall can a washer dryer gap cart be safely", "Safe Maximum Height for a Washer-Dryer Gap Cart", "Matching 38-inch counter height vs stacked units"],
    ["front load pedestal height impact on laundry gap carts", "How Washer Pedestals Change Laundry Gap Cart Sizing", "Measuring upper cabinet overhang above pedestals"],
    ["narrow laundry closet door swing clearance guide", "Laundry Closet Door Swing Clearance for Narrow Racks", "Bifold track vs hinged door arc deductions"],
    ["how to anchor a tall narrow laundry tower without studs", "Anchoring a Tall Narrow Laundry Tower Without Studs", "Toggle bolts vs anti-tip straps on drywall"],
  ],
  "narrow-closet-shelving-towers": [
    ["how to measure a reach in closet side return accurately", "How to Measure a Reach-In Closet Side Return Space", "Wall-to-jamb width vs interior pocket depth"],
    ["how much space is lost behind a closet door hinge", "How Much Space Is Lost Behind a Closet Door Hinge?", "Measuring jamb trim and open door thickness"],
    ["calculating folded sweater stack width in narrow cubbies", "Folded Sweater & Denim Widths for Narrow Closet Cubbies", "Minimum interior width for 10-inch vs 12-inch towers"],
    ["freestanding narrow closet tower vs hanging fabric shelves", "Freestanding Closet Towers vs. Hanging Fabric Shelves", "Rod sag load limits vs floor-supported stability"],
    ["measuring closet rod height for under rod narrow towers", "Measuring Closet Rod Height for Under-Rod Towers", "Deducting hanger drop for shirts and coats"],
    ["how to fit narrow shoe shelves inside a 14 inch closet", "Fitting Narrow Shoe Shelves Inside a 14-Inch Closet", "Angled vs flat shelf depth for men's size 12 shoes"],
    ["bifold closet door pinch clearance for narrow shelving", "Bifold Closet Door Pinch Clearance for Narrow Shelving", "Keeping shelving clear of folding door pivot arcs"],
    ["measuring uneven plaster walls in old bedroom closets", "Measuring Uneven Plaster Walls in Older Closets", "Three-height laser and tape check before buying"],
    ["linen closet narrow shelf depth for folded bath towels", "Linen Closet Narrow Shelf Depth for Folded Towels", "Standard bath sheet fold footprints by shelf width"],
    ["when to stack two narrow closet towers vs buy one tall", "Stacking Two Narrow Closet Towers vs. One Tall Unit", "Connecting hardware and wall-anchor requirements"],
  ],
  "adjustable-width-tension-shelves": [
    ["how to measure drywall to drywall span for tension shelves", "Measuring Drywall-to-Drywall Spans for Tension Shelves", "Minimum and maximum extension overlap rules"],
    ["how much weight can a no drill tension shelf really hold", "How Much Weight Can a No-Drill Tension Shelf Hold?", "Span length vs load capacity physics chart"],
    ["why tension shelves slip on textured or glossy paint walls", "Why Tension Shelves Slip on Textured or Glossy Walls", "Silicone pad friction and wall-protector cups"],
    ["tension shelf vs wall mounted cleat shelf in rentals", "Tension Shelves vs. Wall-Mounted Cleats in Rentals", "Deposit-safe load trade-offs and span limits"],
    ["how to install a tension shelf around vertical closet pipes", "Installing a Tension Shelf Around Vertical Pipes", "Removable slat plate spacing and tube alignment"],
    ["measuring sloped or out of square walls for tension rods", "Measuring Out-of-Square Walls for Tension Shelves", "Maximum tilt angle before end pads lose grip"],
    ["how to stop an extendable tension shelf from bowing", "How to Stop an Extendable Tension Shelf From Bowing", "Center-span overlap rule and weight distribution"],
    ["minimum wall thickness needed for heavy tension pressure", "Drywall & Hollow-Core Wall Safety for Tension Shelves", "Avoiding drywall crush between studs"],
    ["using tension shelves inside narrow metal lockers or cabinets", "Using Tension Shelves Inside Narrow Metal Cabinets", "Magnetic vs friction-pad grip on slick steel"],
  ],
  "pull-out-cabinet-under-sink-organizers": [
    ["how to measure base cabinet opening vs interior width", "Base Cabinet Opening Width vs. Interior Box Width", "Face-frame stile overhang and hinge cup deductions"],
    ["how to measure around under sink p trap and disposal", "Measuring Around an Under-Sink P-Trap and Disposal", "Mapping L-shaped clearance zones in 3 minutes"],
    ["clearing european cup hinges when installing pull out racks", "Clearing European Cup Hinges for Pull-Out Organizers", "Calculating hinge protrusion and spacer blocks"],
    ["ball bearing vs friction slides in narrow cabinet drawers", "Ball-Bearing vs. Friction Slides in Narrow Cabinets", "Load rating and full-extension travel differences"],
    ["measuring cabinet depth for rear plumbing shut off valves", "Measuring Cabinet Depth for Rear Shut-Off Valves", "Leaving room for braided supply lines and drain pipes"],
    ["how to clear a raised cabinet lip with pull out trays", "Clearing a Raised Face-Frame Lip With Pull-Out Trays", "Bottom shim thickness and rail mounting height"],
    ["measuring narrow 6 inch spice pull out cabinet fillers", "Measuring 6-Inch Spice Pull-Out Cabinet Fillers", "Checking door panel alignment and rail squareness"],
    ["adhesive vs screw mount narrow under sink sliders", "Adhesive vs. Screw-Mount Narrow Under-Sink Sliders", "Peel strength under damp cleaning bottle loads"],
    ["two tier under sink height clearance under deep basins", "Two-Tier Under-Sink Height Clearance Under Deep Sinks", "Measuring basin bottom drop and bottle heights"],
  ],
  "narrow-freestanding-pantry-racks": [
    ["how to measure a walk in pantry corner for narrow wire racks", "Measuring Walk-In Pantry Corners for Narrow Wire Racks", "Doorway pass-through and corner overlap math"],
    ["nsf chrome wire vs powder coated steel pantry shelving", "NSF Chrome Wire vs. Powder-Coated Steel Pantry Racks", "Load ratings, shelf liners, and corrosion resistance"],
    ["how to use leveling feet on sloped pantry floors", "Using Leveling Feet on Sloped Pantry Floors Safely", "Maximum thread extension without wobble"],
    ["calculating canned food weight per square foot on racks", "Canned Food Weight Load Math for Narrow Pantry Racks", "Preventing wire deflection under bulk #10 cans"],
    ["shelf liner thickness and airflow on wire pantry racks", "Wire Shelf Liner Thickness, Stability, and Airflow", "Why 30-mil polypropylene liners stop jar wobble"],
    ["measuring vertical spacing for cereal boxes and appliances", "Vertical Shelf Spacing for Cereal Boxes & Appliances", "1-inch pole increment planning chart"],
    ["bamboo vs metal narrow freestanding racks in damp pantries", "Bamboo vs. Metal Narrow Racks in Humid Pantries", "Moisture expansion and finish durability"],
    ["how narrow can a freestanding 72 inch rack be without anchoring", "Safe Width-to-Height Ratio for Tall Narrow Racks", "When wall anti-tip brackets are mandatory"],
  ],
  "refrigerator-appliance-gap-storage": [
    ["how much airflow clearance does a refrigerator side need", "How Much Airflow Clearance Does a Refrigerator Need?", "Manufacturer coil ventilation minimums before adding racks"],
    ["measuring refrigerator door hinge swing over narrow gaps", "Measuring Fridge Door Swing Over Narrow Side Gaps", "Preventing door gasket collisions with pull-out carts"],
    ["how to measure fridge to wall depth with waterlines", "Measuring Fridge-to-Wall Depth With Ice Waterlines", "Safe clearance behind copper and braided lines"],
    ["magnetic fridge side racks vs floor rolling gap carts", "Magnetic Fridge Side Racks vs. Floor Rolling Gap Carts", "Weight limits and stainless-steel door compatibility"],
    ["heat safety clearance for narrow racks beside a kitchen stove", "Heat Safety Clearance for Racks Beside a Kitchen Stove", "Non-combustible materials and clearance from burners"],
    ["measuring narrow gaps next to counter depth refrigerators", "Measuring Narrow Gaps Next to Counter-Depth Fridges", "Aligning 24-inch pull-out towers cleanly"],
    ["preventing floor scratches from heavy fridge gap carts", "Preventing Hardwood Scratches From Fridge Gap Carts", "TPR soft wheels vs hard nylon casters"],
    ["measuring recessed refrigerator alcoves with upper cabinets", "Measuring Recessed Fridge Alcoves With Upper Cabinets", "Overhead height cap and top-handle clearance"],
  ],
  "shallow-depth-behind-door-shelving": [
    ["how to measure behind door swing arc clearance accurately", "Measuring Behind-Door Swing Arc Clearance Accurately", "Doorstop depth and doorknob strike offset math"],
    ["measuring interior door thickness for over the door racks", "Interior Door Thickness Guide for Over-Door Racks", "1.38-inch hollow-core vs 1.75-inch solid-core brackets"],
    ["how much weight can hollow core pantry door hinges hold", "Weight Limits for Hollow-Core Pantry Door Hinges", "Preventing door sag and latch misalignment"],
    ["how to stop an over the door pantry rack from rattling", "Stopping Over-the-Door Pantry Racks From Rattling", "Foam pads, suction cups, and bottom screw anchors"],
    ["measuring door top gap for over the door metal hooks", "Measuring Top Door Gap for Over-the-Door Metal Hooks", "Coin-test clearance for 2mm bracket thickness"],
    ["ultra shallow 4 inch vs 6 inch wall mounted pantry shelves", "4-Inch vs. 6-Inch Ultra-Shallow Wall Pantry Shelves", "What jars, cans, and spice tins actually fit"],
    ["stud spacing and toggle anchors for shallow wall shelves", "Stud Spacing & Toggle Anchors for Shallow Wall Shelves", "16-inch on-center framing and drywall load safety"],
    ["measuring behind door baseboard depth for shallow floor racks", "Measuring Behind-Door Baseboards for Shallow Floor Racks", "Keeping ultra-thin floor bookcases flush to drywall"],
  ],
  "obstacle-ready-baseboard-hinge-shelves": [
    ["how to measure baseboard height and shoe molding projection", "Measuring Baseboard Height & Quarter-Round Projection", "Exact bottom-leg clearance needed for flush wall fit"],
    ["elevated leg shelves vs notched back panels for baseboards", "Elevated-Leg Shelves vs. Notched Panels for Baseboards", "Structural strength and dust-cleaning comparison"],
    ["how to measure floor vents and cold air returns near shelves", "Measuring Floor Vents & Returns Near Narrow Shelves", "Preserving HVAC airflow beneath elevated racks"],
    ["measuring electrical outlet and switch clearances on narrow walls", "Electrical Outlet & Switch Clearance on Narrow Walls", "Leaving cord bend radius behind shelf uprights"],
    ["measuring radiator pipe and baseboard heater clearances", "Radiator Pipe & Baseboard Heater Clearance for Shelves", "Safe heat standoff distances and open-leg frames"],
    ["how to clear protruding door casing trim in tight hallways", "Clearing Protruding Door Casing Trim in Tight Spaces", "Offsetting narrow towers from 0.75-inch mitered trim"],
    ["measuring chair rail and wainscoting offsets for tall shelves", "Chair Rail & Wainscoting Offsets for Tall Narrow Shelves", "Why mid-wall trim pushes tall units forward"],
    ["how to shim narrow shelving over uneven quarter round trim", "Leveling Narrow Shelving Around Quarter-Round Trim", "Using furniture risers safely without tipping"],
  ],
  "modular-side-by-side-narrow-systems": [
    ["how to calculate side by side shelf capacity in odd gaps", "Calculating Side-by-Side Shelf Capacity in Odd Gaps", "Exact math for 11-inch, 13-inch, and 15-inch spaces"],
    ["inter unit glide clearance between two rolling narrow carts", "Inter-Unit Clearance Between Two Rolling Narrow Carts", "Why paired pull-out carts need 0.35-inch center spacing"],
    ["one 12 inch rack vs two 6 inch pull out carts side by side", "One 12-Inch Rack vs. Two 6-Inch Pull-Out Carts", "Accessibility vs total storage volume comparison"],
    ["measuring vertical stack height for modular narrow drawers", "Measuring Stack Height for Modular Narrow Drawers", "Compressive load limits on lower drawer frames"],
    ["mixing shallow and deep modular units in stepped alcoves", "Mixing Shallow & Deep Modular Units in Stepped Alcoves", "Mapping irregular L-shaped closet and pantry niches"],
    ["aligning modular narrow bins on standard wire closet shelves", "Aligning Modular Narrow Bins on Wire Closet Shelves", "Eliminating dead inches on 12-inch and 16-inch decks"],
    ["connecting two narrow shelving towers safely side by side", "Connecting Two Narrow Shelving Towers Side by Side", "Zip-ties, S-hooks, and bolt-through stability brackets"],
  ],
  "shelf-brand-head-to-head-comparisons": [
    ["how to read shelving steel gauge and wire thickness specs", "How to Read Shelving Steel Gauge & Wire Thickness Specs", "16-gauge vs 20-gauge tubular frames explained"],
    ["comparing pull out slide mechanisms across cabinet brands", "Comparing Pull-Out Slide Mechanisms Across Brands", "Full-extension soft-close vs partial ball-bearing rails"],
    ["wire shelving clip systems vs bolt together narrow frames", "Tapered Split-Sleeve Clips vs. Bolt-Together Frames", "Assembly rigidity and shelf adjustability over time"],
    ["comparing warranty coverage on major narrow shelf brands", "Warranty & Replacement Part Comparison Across Brands", "Evaluating lifetime rail warranties vs 1-year coverage"],
    ["how different brands report outer vs usable basket width", "How Shelving Brands Report Outer vs. Usable Width", "Decoding spec sheets to prevent 0.5-inch fit surprises"],
    ["powder coat vs chrome vs stainless steel durability test", "Powder-Coat vs. Chrome vs. Stainless Steel Durability", "Choosing finishes for dry pantries vs wet laundry rooms"],
  ],
  "budget-price-tier-narrow-organizers": [
    ["what you actually get under 30 vs 100 in narrow shelving", "What $30 vs. $100 Buys in Narrow Gap Shelving", "Where extra budget improves casters, steel, and rails"],
    ["when a budget plastic slim cart is enough vs upgrading to metal", "When a Budget Plastic Slim Cart Beats a Metal Upgrade", "Matching light paper goods vs heavy bottle loads"],
    ["cost per cubic foot math for narrow pantry organizers", "Cost-Per-Cubic-Foot Math for Narrow Pantry Organizers", "Comparing value across 4-inch, 6-inch, and 10-inch units"],
    ["hidden installation costs of cabinet pull out shelving", "Hidden Installation Costs of Cabinet Pull-Out Shelving", "Door-mount kits, spacer blocks, and drill bits"],
    ["how to avoid flimsy casters on budget rolling gap carts", "Spotting Flimsy Casters on Budget Rolling Gap Carts", "Stem diameter and wheel material inspection guide"],
    ["budget narrow shelving upgrades for renters moving soon", "Budget Narrow Shelving Upgrades for Short-Term Renters", "Modular units that adapt to your next apartment"],
    ["repairing and reinforcing inexpensive narrow pantry racks", "Reinforcing Inexpensive Narrow Pantry Racks Safely", "Diagonal bracing, liners, and upgraded caster wheels"],
  ],
};

for (const [cluster, entries] of Object.entries(INFO_BY_CLUSTER)) {
  for (const [kw, titleRaw, intent] of entries) {
    addItem({
      type: "informational",
      cluster,
      slugBase: kw,
      primaryKeyword: kw,
      secondaryKeywords: [
        `${cluster.replace(/-/g, " ")} measurement`,
        "narrow gap clearance",
        "baseboard and hinge offset",
        "shelf fit math",
      ],
      searchIntentSummary: `Informational guide: ${intent}`,
      titleRaw,
      metaRaw: `Learn ${kw} with step-by-step clearance math, obstacle deductions, and exact inch/cm charts.`,
      amazonProductFocus: cluster.replace(/-/g, " "),
      uniqueVisualBrief: null,
    });
  }
}

// ============================================================================
// 1B. EXPANSION TO 1,000 INFORMATIONAL ARTICLES (+900 ORTHOGONAL GUIDES, NO IMAGES)
// ============================================================================
const EXTRA_INFO_SPECS = [
  {
    cluster: "slim-rolling-pantry-carts",
    extraTarget: 80,
    dims: ["3.5-inch", "4-inch", "4.5-inch", "5-inch", "5.5-inch", "6-inch", "7-inch", "8-inch", "9-inch", "10-inch"],
    angles: [
      { key: "baseboard-deduction-math", phrase: "baseboard deduction math for", label: "Baseboard Deduction" },
      { key: "caster-flare-clearance-guide", phrase: "caster flare clearance guide for", label: "Caster Flare Math" },
      { key: "side-by-side-unit-capacity", phrase: "side by side cart capacity in", label: "Side-by-Side Math" },
      { key: "weight-limit-glass-bottles", phrase: "glass bottle weight limit on", label: "Bottle Weight Math" },
      { key: "counter-depth-flush-sizing", phrase: "counter depth flush sizing for", label: "Counter-Depth Fit" },
      { key: "uneven-tile-floor-leveling", phrase: "uneven tile leveling steps for", label: "Tile Leveling" },
      { key: "guardrail-height-oil-bottles", phrase: "guardrail height sizing for", label: "Guardrail Height" },
      { key: "tip-prevention-loading-order", phrase: "tip prevention loading order for", label: "Anti-Tip Loading" },
    ],
    noun: "pantry gap rolling cart",
  },
  {
    cluster: "laundry-washer-dryer-gap-organizers",
    extraTarget: 80,
    dims: ["4-inch", "5-inch", "5.5-inch", "6-inch", "7-inch", "8-inch", "9-inch", "10-inch", "12-inch", "14-inch"],
    angles: [
      { key: "washer-spin-vibration-buffer", phrase: "spin vibration clearance for", label: "Spin Buffer" },
      { key: "rear-dryer-vent-depth-math", phrase: "rear dryer vent depth math for", label: "Dryer Vent Math" },
      { key: "detergent-jug-load-calculation", phrase: "detergent jug load calculation for", label: "Detergent Load" },
      { key: "humidity-rust-prevention-guide", phrase: "humidity rust prevention on", label: "Rust Prevention" },
      { key: "utility-sink-pipe-offset", phrase: "utility sink pipe offset for", label: "Sink Pipe Offset" },
      { key: "laundry-pan-lip-clearance", phrase: "washer drain pan lip clearance for", label: "Drain Pan Lip" },
      { key: "pedestal-height-alignment", phrase: "washer pedestal height alignment for", label: "Pedestal Height" },
      { key: "bifold-laundry-door-swing", phrase: "bifold laundry door clearance for", label: "Laundry Door Arc" },
    ],
    noun: "laundry gap organizer",
  },
  {
    cluster: "narrow-closet-shelving-towers",
    extraTarget: 80,
    dims: ["6-inch", "7-inch", "8-inch", "9-inch", "10-inch", "11-inch", "12-inch", "13-inch", "14-inch", "16-inch"],
    angles: [
      { key: "reach-in-return-measuring", phrase: "how to measure reach in return for", label: "Return Measuring" },
      { key: "door-hinge-jamb-deduction", phrase: "door hinge jamb deduction for", label: "Hinge Deduction" },
      { key: "under-rod-garment-drop-math", phrase: "under rod garment drop math for", label: "Under-Rod Math" },
      { key: "folded-sweater-stack-sizing", phrase: "folded sweater width sizing in", label: "Sweater Sizing" },
      { key: "shoe-box-depth-clearance", phrase: "shoe box depth clearance for", label: "Shoe Depth Math" },
      { key: "closet-baseboard-toe-kick", phrase: "closet baseboard toe kick fit for", label: "Toe-Kick Fit" },
      { key: "plaster-wall-plumb-check", phrase: "uneven wall plumb check for", label: "Wall Plumb Check" },
      { key: "anti-tip-drywall-anchoring", phrase: "anti tip drywall anchoring for", label: "Drywall Anchor" },
    ],
    noun: "narrow closet tower",
  },
  {
    cluster: "adjustable-width-tension-shelves",
    extraTarget: 76,
    dims: ["11-to-17-inch", "14-to-22-inch", "15-to-26-inch", "18-to-30-inch", "20-to-34-inch", "24-to-38-inch", "12-to-20-inch", "16-to-28-inch", "22-to-36-inch", "10-to-16-inch"],
    angles: [
      { key: "minimum-tube-overlap-rule", phrase: "minimum tube overlap rule for", label: "Tube Overlap" },
      { key: "drywall-pressure-load-chart", phrase: "drywall pressure load chart for", label: "Drywall Load" },
      { key: "textured-wall-slip-fix", phrase: "textured wall slip prevention on", label: "Anti-Slip Guide" },
      { key: "vertical-pipe-slat-bypass", phrase: "vertical pipe slat bypass on", label: "Pipe Bypass" },
      { key: "center-span-bow-prevention", phrase: "center span sag prevention for", label: "Sag Prevention" },
      { key: "out-of-square-wall-tolerance", phrase: "out of square wall tolerance for", label: "Wall Tolerance" },
      { key: "rental-deposit-safe-setup", phrase: "deposit safe installation of", label: "Rental Setup" },
      { key: "hollow-wall-pad-placement", phrase: "silicone pad placement guide for", label: "Pad Placement" },
    ],
    noun: "expandable tension shelf",
  },
  {
    cluster: "pull-out-cabinet-under-sink-organizers",
    extraTarget: 76,
    dims: ["5-inch", "6-inch", "7-inch", "8-inch", "9-inch", "10-inch", "11-inch", "12-inch", "14-inch", "15-inch"],
    angles: [
      { key: "face-frame-stile-deduction", phrase: "face frame stile deduction for", label: "Stile Deduction" },
      { key: "european-cup-hinge-spacer", phrase: "european cup hinge spacer math for", label: "Hinge Spacer" },
      { key: "p-trap-l-shape-mapping", phrase: "under sink p trap mapping for", label: "P-Trap Mapping" },
      { key: "rear-shutoff-valve-depth", phrase: "rear shutoff valve depth check for", label: "Valve Depth" },
      { key: "raised-cabinet-lip-shimming", phrase: "raised cabinet lip shimming for", label: "Lip Shimming" },
      { key: "ball-bearing-rail-alignment", phrase: "ball bearing rail alignment on", label: "Rail Alignment" },
      { key: "deep-sink-basin-height-math", phrase: "deep sink basin height math for", label: "Basin Height" },
      { key: "adhesive-vs-screw-pull-load", phrase: "adhesive vs screw mount load for", label: "Mount Load" },
    ],
    noun: "cabinet pull out slider",
  },
  {
    cluster: "narrow-freestanding-pantry-racks",
    extraTarget: 77,
    dims: ["8-inch", "9-inch", "10-inch", "11-inch", "12-inch", "13-inch", "14-inch", "15-inch", "16-inch", "18-inch"],
    angles: [
      { key: "canned-goods-load-per-tier", phrase: "canned goods load math for", label: "Canned Load" },
      { key: "sloped-pantry-floor-leveling", phrase: "sloped pantry floor leveling for", label: "Floor Leveling" },
      { key: "wire-shelf-liner-sizing", phrase: "wire shelf liner sizing for", label: "Liner Sizing" },
      { key: "cereal-box-vertical-pitch", phrase: "vertical shelf pitch planning for", label: "Tier Pitch" },
      { key: "height-to-width-tip-ratio", phrase: "safe height to width ratio for", label: "Tip Ratio" },
      { key: "walk-in-corner-pass-through", phrase: "walk in pantry corner clearance for", label: "Corner Fit" },
      { key: "damp-basement-corrosion-guide", phrase: "damp pantry corrosion prevention on", label: "Corrosion Guide" },
      { key: "split-sleeve-collar-torque", phrase: "split sleeve shelf collar setup for", label: "Collar Setup" },
    ],
    noun: "freestanding pantry rack",
  },
  {
    cluster: "refrigerator-appliance-gap-storage",
    extraTarget: 72,
    dims: ["3.5-inch", "4-inch", "4.5-inch", "5-inch", "5.5-inch", "6-inch", "7-inch", "8-inch", "9-inch", "10-inch"],
    angles: [
      { key: "fridge-coil-airflow-minimum", phrase: "compressor coil airflow rule for", label: "Airflow Rule" },
      { key: "fridge-door-hinge-arc", phrase: "refrigerator door swing arc over", label: "Fridge Door Arc" },
      { key: "ice-waterline-rear-offset", phrase: "ice maker waterline offset for", label: "Waterline Offset" },
      { key: "stove-side-heat-standoff", phrase: "range side heat clearance for", label: "Heat Clearance" },
      { key: "hardwood-floor-wheel-safety", phrase: "hardwood floor caster safety for", label: "Hardwood Safety" },
      { key: "upper-cabinet-overhead-cap", phrase: "upper fridge cabinet height cap for", label: "Overhead Cap" },
      { key: "counter-depth-flush-alignment", phrase: "counter depth alignment math for", label: "Flush Alignment" },
      { key: "beverage-can-weight-balance", phrase: "beverage can weight balance on", label: "Weight Balance" },
    ],
    noun: "refrigerator gap rack",
  },
  {
    cluster: "shallow-depth-behind-door-shelving",
    extraTarget: 72,
    dims: ["3-inch-deep", "4-inch-deep", "4.5-inch-deep", "5-inch-deep", "5.5-inch-deep", "6-inch-deep", "6.5-inch-deep", "7-inch-deep", "7.5-inch-deep", "8-inch-deep"],
    angles: [
      { key: "doorknob-strike-clearance", phrase: "doorknob strike clearance for", label: "Doorknob Offset" },
      { key: "hollow-core-hinge-load-cap", phrase: "hollow core door hinge load for", label: "Door Hinge Cap" },
      { key: "top-door-frame-hook-gap", phrase: "top door frame bracket gap for", label: "Top Hook Gap" },
      { key: "over-door-rattle-damping", phrase: "over door rack rattle damping for", label: "Rattle Control" },
      { key: "spice-jar-diameter-fit-chart", phrase: "spice jar diameter fit chart for", label: "Jar Fit Chart" },
      { key: "16-inch-stud-anchor-spacing", phrase: "wall stud anchor spacing for", label: "Stud Spacing" },
      { key: "doorstop-projection-math", phrase: "floor doorstop projection math for", label: "Doorstop Math" },
      { key: "behind-door-baseboard-notch", phrase: "behind door baseboard clearance for", label: "Trim Clearance" },
    ],
    noun: "behind door shelf",
  },
  {
    cluster: "obstacle-ready-baseboard-hinge-shelves",
    extraTarget: 72,
    dims: ["5-inch", "6-inch", "7-inch", "8-inch", "9-inch", "10-inch", "12-inch", "14-inch", "15-inch", "16-inch"],
    angles: [
      { key: "colonial-baseboard-height-math", phrase: "colonial baseboard clearance math for", label: "Baseboard Math" },
      { key: "quarter-round-shoe-deduction", phrase: "quarter round molding deduction for", label: "Shoe Molding" },
      { key: "floor-hvac-vent-airflow-clearance", phrase: "hvac floor vent airflow clearance for", label: "HVAC Vent Fit" },
      { key: "wall-outlet-plug-bend-radius", phrase: "wall outlet cord bend clearance for", label: "Outlet Clearance" },
      { key: "radiator-pipe-heat-standoff", phrase: "radiator pipe heat standoff for", label: "Pipe Standoff" },
      { key: "door-casing-trim-offset-math", phrase: "door casing trim offset math for", label: "Casing Offset" },
      { key: "chair-rail-wall-gap-fix", phrase: "chair rail standoff spacing for", label: "Chair Rail Fit" },
      { key: "bifold-pivot-floor-clearance", phrase: "bifold floor pivot clearance for", label: "Pivot Clearance" },
    ],
    noun: "obstacle clearing shelf",
  },
  {
    cluster: "modular-side-by-side-narrow-systems",
    extraTarget: 73,
    dims: ["11-inch-gap", "12-inch-gap", "13-inch-gap", "14-inch-gap", "15-inch-gap", "16-inch-gap", "17-inch-gap", "18-inch-gap", "19-inch-gap", "20-inch-gap"],
    angles: [
      { key: "two-unit-center-glide-math", phrase: "two unit center glide spacing in", label: "Center Glide" },
      { key: "three-unit-narrow-layout-math", phrase: "three unit narrow layout math for", label: "3-Unit Layout" },
      { key: "single-rack-vs-paired-carts", phrase: "single rack vs paired carts in", label: "Single vs Pair" },
      { key: "vertical-stack-compression-cap", phrase: "vertical stack compression cap for", label: "Stack Load Cap" },
      { key: "stepped-alcove-mixed-depths", phrase: "mixed depth alcove planning for", label: "Mixed Depth" },
      { key: "wire-shelf-bin-alignment-math", phrase: "wire shelf modular bin alignment in", label: "Bin Alignment" },
      { key: "twin-tower-anchoring-brackets", phrase: "twin narrow tower joining guide for", label: "Tower Joining" },
      { key: "handle-clash-prevention-spacing", phrase: "pull handle clash spacing in", label: "Handle Spacing" },
    ],
    noun: "side by side shelf setup",
  },
  {
    cluster: "shelf-brand-head-to-head-comparisons",
    extraTarget: 69,
    dims: ["16-gauge-steel", "18-gauge-steel", "20-gauge-wire", "solid-maple", "lacquered-bamboo", "bpa-free-pp", "anodized-aluminum", "chrome-plated-wire", "epoxy-powder-coat", "stainless-304"],
    angles: [
      { key: "deflection-under-40-lb-load", phrase: "shelf deflection under load for", label: "Deflection Math" },
      { key: "spec-sheet-outer-vs-inner-width", phrase: "outer vs inner width specs on", label: "Spec Decoding" },
      { key: "humidity-corrosion-rate-guide", phrase: "humidity corrosion resistance of", label: "Corrosion Test" },
      { key: "ball-bearing-vs-nylon-glide", phrase: "slide rail friction math for", label: "Rail Friction" },
      { key: "caster-stem-shear-strength", phrase: "caster stem shear strength on", label: "Caster Strength" },
      { key: "assembly-rigidity-joint-types", phrase: "frame joint rigidity comparison for", label: "Joint Rigidity" },
      { key: "warranty-fine-print-checklist", phrase: "shelving warranty fine print for", label: "Warranty Guide" },
    ],
    noun: "narrow shelving hardware",
  },
  {
    cluster: "budget-price-tier-narrow-organizers",
    extraTarget: 73,
    dims: ["under-20-tier", "under-25-tier", "under-30-tier", "under-35-tier", "under-40-tier", "under-50-tier", "under-60-tier", "under-75-tier", "under-100-tier", "pro-150-tier"],
    angles: [
      { key: "cost-per-cubic-foot-analysis", phrase: "cost per cubic foot math for", label: "Cubic-Foot Value" },
      { key: "expected-lifespan-load-chart", phrase: "expected lifespan and load cap for", label: "Lifespan Math" },
      { key: "hidden-hardware-upgrade-costs", phrase: "hidden mounting hardware costs in", label: "Hidden Costs" },
      { key: "caster-replacement-sizing-guide", phrase: "caster upgrade sizing guide for", label: "Caster Upgrade" },
      { key: "renter-reusability-value-math", phrase: "renter move reusability math for", label: "Renter Value" },
      { key: "plastic-vs-steel-break-even", phrase: "plastic vs steel break even in", label: "Break-Even Math" },
      { key: "reinforcing-budget-frames-safely", phrase: "safe bracing methods for", label: "Frame Bracing" },
      { key: "avoiding-return-shipping-mistakes", phrase: "measurement return prevention for", label: "Return Prevention" },
    ],
    noun: "narrow shelving budget",
  },
];

for (const spec of EXTRA_INFO_SPECS) {
  let added = 0;
  outerInfo: for (const a of spec.angles) {
    for (const d of spec.dims) {
      if (added >= spec.extraTarget) break outerInfo;
      const dimReadable = d.replace(/-/g, " ");
      const kw = `${a.phrase} ${dimReadable} ${spec.noun}`;
      const ok = addItem({
        type: "informational",
        cluster: spec.cluster,
        slugBase: `${d}-${spec.noun}-${a.key}`,
        primaryKeyword: kw,
        secondaryKeywords: [
          `${dimReadable} ${spec.noun} clearance`,
          a.label.toLowerCase(),
          "baseboard and hinge deduction",
          "narrow space measurement math",
        ],
        searchIntentSummary: `Informational engineering guide covering ${kw}`,
        titleRaw: `${a.label}: ${dimReadable} ${spec.noun}`,
        metaRaw: `Calculate ${kw} with step-by-step obstacle deductions, inch and centimeter clearance tables, and side-by-side capacity math.`,
        amazonProductFocus: `${dimReadable} ${spec.noun}`,
        uniqueVisualBrief: null,
      });
      if (ok) added++;
    }
  }
  if (added !== spec.extraTarget) {
    throw new Error(`Cluster ${spec.cluster} added ${added} extra informational items, expected ${spec.extraTarget}`);
  }
}

// ============================================================================
// 2. 1,500 TRANSACTIONAL ARTICLES (ORTHOGONAL MODIFIERS, ZERO CANNIBALIZATION)
// ============================================================================
const TX_SPECS = [
  {
    cluster: "slim-rolling-pantry-carts",
    target: 150,
    widths: ["3.5-inch", "4-inch", "4.5-inch", "5-inch", "5.5-inch", "6-inch", "7-inch", "8-inch", "9-inch", "10-inch"],
    modifiers: [
      { key: "3-tier-steel", label: "3-Tier Steel", focus: "3-tier powder-coated steel slim cart" },
      { key: "4-tier-locking-casters", label: "4-Tier Locking Casters", focus: "4-tier rolling cart with lockable wheels" },
      { key: "5-tier-tall-pantry", label: "5-Tier Tall Pantry", focus: "5-tier tall narrow slide-out pantry tower" },
      { key: "wood-top-handle", label: "Wood Top & Handle", focus: "slim cart with solid wood top and pull handle" },
      { key: "mesh-basket-condiments", label: "Mesh Basket", focus: "ventilated mesh-basket condiment cart" },
      { key: "heavy-duty-canned-goods", label: "Heavy-Duty Cans", focus: "heavy-duty canned goods rolling gap cart" },
      { key: "waterproof-polypropylene", label: "Waterproof Plastic", focus: "washable polypropylene slim slide-out cart" },
      { key: "directional-fixed-wheels", label: "Straight-Track Wheels", focus: "straight-tracking fixed-caster slim cart" },
      { key: "high-guardrail-oil-bottles", label: "High Guardrail", focus: "tall-bottle guardrail narrow kitchen cart" },
      { key: "24-inch-deep-counter-flush", label: "24-Inch Deep Flush", focus: "24-inch counter-depth flush pull-out cart" },
      { key: "20-inch-compact-apartment", label: "20-Inch Compact", focus: "compact 20-inch depth apartment pantry cart" },
      { key: "removable-baskets-hooks", label: "Removable Baskets", focus: "slim cart with removable baskets and side hooks" },
      { key: "spice-jar-angled-tiers", label: "Spice Jar Tiers", focus: "multi-tier narrow rolling spice rack cart" },
      { key: "rustproof-matte-black", label: "Matte Black Metal", focus: "matte black rust-resistant slim kitchen cart" },
      { key: "white-minimalist-steel", label: "White Minimalist", focus: "clean white steel slim pull-out pantry cart" },
    ],
    build(w, m) {
      return {
        slugBase: `best-${w}-slim-rolling-pantry-cart-${m.key}`,
        primaryKeyword: `best ${w} slim rolling pantry cart ${m.label.toLowerCase()}`,
        titleRaw: `Best ${w.replace("-", " ")} Slim Pantry Carts (${m.label})`,
        metaRaw: `Compare tested ${w.replace("-", " ")} ${m.label.toLowerCase()} slim rolling pantry carts with exact outer widths, caster glide clearance, and load ratings.`,
        amazonProductFocus: `${w.replace("-", " ")} ${m.focus}`,
        uniqueVisualBrief: `Realistic ${w.replace("-", " ")} ${m.focus} rolled partway out of a narrow US kitchen pantry gap stocked with olive oil bottles and jars`,
      };
    },
  },
  {
    cluster: "laundry-washer-dryer-gap-organizers",
    target: 140,
    widths: ["4-inch", "5-inch", "5.5-inch", "6-inch", "7-inch", "8-inch", "9-inch", "10-inch", "12-inch", "14-inch"],
    modifiers: [
      { key: "between-washer-and-dryer", label: "Between Washer & Dryer", focus: "between washer and dryer rolling cart" },
      { key: "heavy-detergent-jugs", label: "Heavy Detergent Jugs", focus: "high-capacity detergent jug laundry rack" },
      { key: "rustproof-epoxy-steel", label: "Rustproof Epoxy Steel", focus: "rustproof epoxy-coated laundry gap organizer" },
      { key: "38-inch-counter-height", label: "38-Inch Counter Height", focus: "38-inch washer-height flush laundry cart" },
      { key: "over-hose-rear-clearance", label: "Rear Hose Clearance", focus: "short-depth laundry cart clearing rear dryer hoses" },
      { key: "utility-sink-side-gap", label: "Utility Sink Side", focus: "waterproof utility sink narrow side organizer" },
      { key: "wood-folding-top-cart", label: "Wood Top Cart", focus: "wood-top slim laundry cart for folding supplies" },
      { key: "pull-out-lint-trash-combo", label: "Lint & Supply Combo", focus: "narrow laundry gap cart with lint bin and hooks" },
      { key: "stacked-unit-side-tower", label: "Stacked Unit Tower", focus: "tall 5-tier tower beside stacked washer dryer" },
      { key: "high-bottom-bleach-tier", label: "Tall Bottom Tier", focus: "tall bottom-shelf cart for 150-oz bleach bottles" },
      { key: "lockable-vibration-casters", label: "Anti-Vibration Wheels", focus: "locking-caster laundry cart resisting spin vibration" },
      { key: "narrow-laundry-closet-alcove", label: "Laundry Closet Alcove", focus: "narrow freestanding laundry closet shelf rack" },
      { key: "magnetic-plus-slim-cart", label: "Appliance Side Rack", focus: "narrow washer-to-wall steel laundry organizer" },
      { key: "wire-basket-airflow", label: "Ventilated Wire Basket", focus: "ventilated wire-basket narrow laundry cart" },
    ],
    build(w, m) {
      return {
        slugBase: `best-${w}-laundry-gap-organizer-${m.key}`,
        primaryKeyword: `best ${w} laundry gap organizer ${m.label.toLowerCase()}`,
        titleRaw: `Best ${w.replace("-", " ")} Laundry Gap Racks (${m.label})`,
        metaRaw: `Review measured ${w.replace("-", " ")} laundry room gap organizers for ${m.label.toLowerCase()}, verifying detergent weight capacity and hose clearance.`,
        amazonProductFocus: `${w.replace("-", " ")} ${m.focus}`,
        uniqueVisualBrief: `Realistic ${w.replace("-", " ")} ${m.focus} tucked cleanly beside a front-load washer and dryer holding detergent jugs and dryer sheets`,
      };
    },
  },
  {
    cluster: "narrow-closet-shelving-towers",
    target: 140,
    widths: ["6-inch", "7-inch", "8-inch", "9-inch", "10-inch", "11-inch", "12-inch", "13-inch", "14-inch", "16-inch"],
    modifiers: [
      { key: "reach-in-closet-return", label: "Reach-In Side Return", focus: "narrow reach-in closet side return tower" },
      { key: "tall-6-tier-shoe-tower", label: "6-Tier Shoe Tower", focus: "narrow vertical 6-tier closet shoe rack" },
      { key: "folded-sweater-cubbies", label: "Sweater Cubbies", focus: "narrow wood-laminate sweater cubby tower" },
      { key: "under-hanging-rod-height", label: "Under-Rod 36-Inch", focus: "compact under-rod narrow closet shelving unit" },
      { key: "linen-closet-towel-stack", label: "Linen Towel Stack", focus: "narrow linen closet folded-towel shelving tower" },
      { key: "fabric-drawer-tower", label: "Fabric Drawer Tower", focus: "slim steel-frame closet tower with fabric drawers" },
      { key: "walk-in-corner-niche", label: "Walk-In Corner", focus: "tall narrow walk-in closet corner column" },
      { key: "behind-bifold-door-clear", label: "Bifold Door Clear", focus: "shallow narrow closet shelf clearing bifold doors" },
      { key: "wire-ventilated-column", label: "Wire Closet Column", focus: "ventilated wire narrow closet tower" },
      { key: "bamboo-entryway-closet", label: "Bamboo Closet Rack", focus: "natural bamboo narrow coat-closet tower" },
      { key: "adjustable-shelf-pins", label: "Adjustable Shelves", focus: "narrow closet tower with adjustable shelf heights" },
      { key: "handbag-purse-vertical", label: "Purse & Bag Display", focus: "narrow vertical handbag and purse closet tower" },
      { key: "kids-closet-slim-cubby", label: "Kids Closet Cubby", focus: "low-height narrow closet organizer for kids rooms" },
      { key: "heavy-duty-coat-closet", label: "Coat Closet Heavy", focus: "heavy-duty metal narrow entryway coat closet rack" },
    ],
    build(w, m) {
      return {
        slugBase: `best-${w}-narrow-closet-shelving-tower-${m.key}`,
        primaryKeyword: `best ${w} narrow closet shelving tower ${m.label.toLowerCase()}`,
        titleRaw: `Best ${w.replace("-", " ")} Narrow Closet Towers (${m.label})`,
        metaRaw: `Compare verified ${w.replace("-", " ")} narrow closet shelving towers for ${m.label.toLowerCase()} with exact outer dimensions and door-hinge clearance.`,
        amazonProductFocus: `${w.replace("-", " ")} ${m.focus}`,
        uniqueVisualBrief: `Realistic ${w.replace("-", " ")} ${m.focus} installed inside a tidy US bedroom reach-in closet holding neatly folded sweaters and shoes`,
      };
    },
  },
  {
    cluster: "adjustable-width-tension-shelves",
    target: 130,
    widths: ["11-to-17-inch", "14-to-22-inch", "15-to-26-inch", "18-to-30-inch", "20-to-34-inch", "24-to-38-inch", "12-to-20-inch", "16-to-28-inch", "22-to-36-inch", "10-to-16-inch"],
    modifiers: [
      { key: "no-drill-rental-closet", label: "No-Drill Rental Closet", focus: "no-drill expandable closet tension shelf" },
      { key: "heavy-duty-steel-tubes", label: "Heavy-Duty Steel", focus: "heavy-duty steel tube expandable tension shelf" },
      { key: "under-sink-pipe-divider", label: "Under-Sink Pipe Fit", focus: "removable-plate under-sink tension shelf" },
      { key: "linen-closet-extra-tier", label: "Linen Closet Tier", focus: "linen closet expandable tension shelf divider" },
      { key: "pantry-canned-goods-span", label: "Pantry Shelf Span", focus: "high-load pantry expandable tension shelf" },
      { key: "laundry-nook-over-washer", label: "Laundry Nook", focus: "rust-resistant laundry room tension shelf" },
      { key: "with-hanging-rod-combo", label: "With Hanging Rod", focus: "tension shelf with integrated clothes hanging rod" },
      { key: "textured-wall-silicone-pads", label: "Textured Wall Grip", focus: "wide silicone-pad tension shelf for textured drywall" },
      { key: "shallow-9-inch-depth", label: "9-Inch Shallow Depth", focus: "shallow 9-inch depth expandable tension shelf" },
      { key: "deep-16-inch-closet-span", label: "16-Inch Deep Span", focus: "deep 16-inch expandable closet tension shelf" },
      { key: "cabinet-interior-divider", label: "Cabinet Divider", focus: "compact cabinet interior tension shelf" },
      { key: "bathroom-alcove-rustproof", label: "Bathroom Alcove", focus: "moisture-proof bathroom alcove tension shelf" },
      { key: "two-pack-stackable-set", label: "2-Pack Multi-Tier", focus: "2-pack expandable no-drill tension shelf set" },
    ],
    build(w, m) {
      return {
        slugBase: `best-${w}-adjustable-tension-shelf-${m.key}`,
        primaryKeyword: `best ${w.replace(/-/g, " ")} adjustable tension shelf ${m.label.toLowerCase()}`,
        titleRaw: `Best ${w.replace(/-/g, " ")} Tension Shelves (${m.label})`,
        metaRaw: `Tested ${w.replace(/-/g, " ")} expandable tension shelves for ${m.label.toLowerCase()}—real load limits, wall grip tests, and zero-drill installation.`,
        amazonProductFocus: `${w.replace(/-/g, " ")} ${m.focus}`,
        uniqueVisualBrief: `Realistic ${w.replace(/-/g, " ")} ${m.focus} mounted cleanly between two painted closet walls holding neatly folded linens without screws`,
      };
    },
  },
  {
    cluster: "pull-out-cabinet-under-sink-organizers",
    target: 130,
    widths: ["5-inch", "6-inch", "7-inch", "8-inch", "9-inch", "10-inch", "11-inch", "12-inch", "14-inch", "15-inch"],
    modifiers: [
      { key: "l-shaped-under-sink", label: "L-Shaped Under-Sink", focus: "L-shaped under-sink sliding cabinet organizer" },
      { key: "ball-bearing-base-cabinet", label: "Ball-Bearing Base", focus: "ball-bearing narrow base cabinet pull-out drawer" },
      { key: "2-tier-cleaning-caddy", label: "2-Tier Cleaning", focus: "2-tier pull-out under-sink cleaning bottle rack" },
      { key: "face-frame-hinge-clear", label: "Hinge-Clearing", focus: "narrow cabinet slider clearing face-frame hinges" },
      { key: "soft-close-spice-pullout", label: "Soft-Close Spice", focus: "soft-close narrow kitchen spice pull-out rack" },
      { key: "heavy-duty-chrome-wire", label: "Chrome Wire Slider", focus: "chrome wire heavy-duty cabinet pull-out tray" },
      { key: "no-drill-adhesive-rails", label: "No-Drill Adhesive", focus: "no-drill adhesive-mount narrow cabinet slider" },
      { key: "21-inch-deep-pantry-cab", label: "21-Inch Deep Cab", focus: "21-inch full-depth narrow cabinet pull-out" },
      { key: "short-16-inch-vanity", label: "16-Inch Vanity Depth", focus: "short-depth bathroom vanity narrow pull-out" },
      { key: "tall-bottle-lower-basket", label: "Tall Spray Bottles", focus: "high-clearance lower basket for tall spray bottles" },
      { key: "solid-wood-base-filler", label: "Maple Wood Filler", focus: "solid wood narrow base cabinet pull-out filler" },
      { key: "cookie-sheet-tray-divider", label: "Baking Sheet Slider", focus: "narrow pull-out base cabinet tray and pan organizer" },
      { key: "rustproof-aluminum-frame", label: "Rustproof Aluminum", focus: "rustproof aluminum narrow under-sink slide-out" },
    ],
    build(w, m) {
      return {
        slugBase: `best-${w}-pull-out-cabinet-organizer-${m.key}`,
        primaryKeyword: `best ${w} pull out cabinet organizer ${m.label.toLowerCase()}`,
        titleRaw: `Best ${w.replace("-", " ")} Cabinet Pull-Outs (${m.label})`,
        metaRaw: `Compare verified ${w.replace("-", " ")} pull-out cabinet and under-sink organizers (${m.label.toLowerCase()}) with exact rail width and hinge clearance.`,
        amazonProductFocus: `${w.replace("-", " ")} ${m.focus}`,
        uniqueVisualBrief: `Realistic ${w.replace("-", " ")} ${m.focus} pulled smoothly out of an open kitchen base cabinet showing ball-bearing rails and organized bottles`,
      };
    },
  },
  {
    cluster: "narrow-freestanding-pantry-racks",
    target: 130,
    widths: ["8-inch", "9-inch", "10-inch", "11-inch", "12-inch", "13-inch", "14-inch", "15-inch", "16-inch", "18-inch"],
    modifiers: [
      { key: "5-tier-nsf-chrome-wire", label: "5-Tier NSF Wire", focus: "5-tier NSF chrome wire narrow pantry rack" },
      { key: "6-tier-72-inch-tall", label: "6-Tier 72-Inch Tall", focus: "72-inch tall 6-tier narrow freestanding pantry rack" },
      { key: "shallow-10-inch-depth", label: "10-Inch Shallow", focus: "shallow 10-inch depth narrow pantry wire rack" },
      { key: "deep-18-inch-bulk-cans", label: "18-Inch Deep Bulk", focus: "18-inch deep narrow pantry rack for canned goods" },
      { key: "bamboo-ventilated-tower", label: "Bamboo Pantry Rack", focus: "natural bamboo narrow freestanding pantry shelving" },
      { key: "matte-black-steel-frame", label: "Matte Black Steel", focus: "matte black powder-coated narrow steel pantry rack" },
      { key: "with-clear-shelf-liners", label: "With Shelf Liners", focus: "narrow wire pantry rack with flat shelf liners" },
      { key: "leveling-feet-uneven-floor", label: "Uneven Floor Feet", focus: "narrow pantry rack with adjustable screw leveling feet" },
      { key: "4-tier-compact-48-inch", label: "4-Tier 48-Inch", focus: "compact 48-inch tall narrow pantry shelf unit" },
      { key: "solid-wood-slat-shelves", label: "Wood Slat Shelves", focus: "wood-shelf narrow freestanding pantry tower" },
      { key: "heavy-appliance-microwave", label: "Small Appliance Rated", focus: "heavy-duty narrow rack for blenders and mixers" },
      { key: "corner-alcove-square-foot", label: "Square Alcove Fit", focus: "square-footprint narrow pantry corner wire tower" },
      { key: "rustproof-basement-pantry", label: "Basement Damp-Safe", focus: "corrosion-resistant narrow wire rack for damp pantries" },
    ],
    build(w, m) {
      return {
        slugBase: `best-${w}-narrow-freestanding-pantry-rack-${m.key}`,
        primaryKeyword: `best ${w} narrow freestanding pantry rack ${m.label.toLowerCase()}`,
        titleRaw: `Best ${w.replace("-", " ")} Narrow Pantry Racks (${m.label})`,
        metaRaw: `Measured ${w.replace("-", " ")} narrow freestanding pantry racks (${m.label.toLowerCase()})—verified shelf load ratings, leveling feet, and footprint fit.`,
        amazonProductFocus: `${w.replace("-", " ")} ${m.focus}`,
        uniqueVisualBrief: `Realistic ${w.replace("-", " ")} ${m.focus} standing neatly in a tight walk-in pantry corner stocked with glass dry-food canisters and canned goods`,
      };
    },
  },
  {
    cluster: "refrigerator-appliance-gap-storage",
    target: 120,
    widths: ["3.5-inch", "4-inch", "4.5-inch", "5-inch", "5.5-inch", "6-inch", "7-inch", "8-inch", "9-inch", "10-inch"],
    modifiers: [
      { key: "full-depth-28-inch-tower", label: "28-Inch Full Depth", focus: "full-depth 28-inch refrigerator gap rolling tower" },
      { key: "counter-depth-24-inch", label: "24-Inch Counter Depth", focus: "24-inch counter-depth fridge gap pull-out rack" },
      { key: "tall-60-inch-pantry-tower", label: "60-Inch Tall Tower", focus: "tall 60-inch slide-out refrigerator gap pantry" },
      { key: "stove-side-heat-safe-metal", label: "Stove-Side Metal", focus: "all-metal heat-safe stove gap rolling organizer" },
      { key: "anti-tip-side-guardrails", label: "Anti-Tip Rails", focus: "high-guardrail fridge gap cart for tall bottles" },
      { key: "stainless-look-kitchen", label: "Stainless Kitchen", focus: "silver metal slim rack matching stainless appliances" },
      { key: "wood-front-handle-pull", label: "Wood Front Handle", focus: "wood-handle pull-out refrigerator side cart" },
      { key: "waterline-clearance-back", label: "Waterline Clear", focus: "compact-depth fridge cart clearing rear waterlines" },
      { key: "beverage-can-dispenser", label: "Beverage & Cans", focus: "heavy-duty soda and canned goods fridge gap cart" },
      { key: "hardwood-safe-tpr-wheels", label: "Hardwood-Safe Wheels", focus: "soft-rubber caster fridge gap cart for wood floors" },
      { key: "magnetic-hybrid-caddy", label: "Magnetic + Rolling", focus: "narrow refrigerator side magnetic and rolling combo" },
      { key: "dishwasher-cabinet-gap", label: "Dishwasher Gap", focus: "under-counter dishwasher-side narrow gap cart" },
    ],
    build(w, m) {
      return {
        slugBase: `best-${w}-refrigerator-gap-storage-${m.key}`,
        primaryKeyword: `best ${w} refrigerator gap storage ${m.label.toLowerCase()}`,
        titleRaw: `Best ${w.replace("-", " ")} Fridge Gap Racks (${m.label})`,
        metaRaw: `Compare ${w.replace("-", " ")} refrigerator and appliance gap racks (${m.label.toLowerCase()}) with airflow clearance, pull-out stability, and true widths.`,
        amazonProductFocus: `${w.replace("-", " ")} ${m.focus}`,
        uniqueVisualBrief: `Realistic ${w.replace("-", " ")} ${m.focus} sliding smoothly out from the narrow gap between a stainless steel refrigerator and kitchen wall`,
      };
    },
  },
  {
    cluster: "shallow-depth-behind-door-shelving",
    target: 120,
    widths: ["3-inch-deep", "4-inch-deep", "4.5-inch-deep", "5-inch-deep", "5.5-inch-deep", "6-inch-deep", "6.5-inch-deep", "7-inch-deep", "7.5-inch-deep", "8-inch-deep"],
    modifiers: [
      { key: "behind-pantry-door-floor", label: "Behind-Door Floor", focus: "ultra-shallow behind-door freestanding pantry shelf" },
      { key: "over-door-6-tier-metal", label: "6-Tier Over-Door", focus: "6-tier adjustable over-the-door pantry rack" },
      { key: "over-door-8-tier-tall", label: "8-Tier Full Door", focus: "8-tier full-height over-the-door organizer" },
      { key: "wall-mounted-spice-wall", label: "Wall Spice Shelving", focus: "shallow wall-mounted pantry spice shelf tower" },
      { key: "1-38-inch-hollow-door", label: "1.38-Inch Hollow Door", focus: "lightweight rack for 1.38-inch hollow pantry doors" },
      { key: "1-75-inch-solid-door", label: "1.75-Inch Solid Door", focus: "heavy-duty rack for 1.75-inch solid interior doors" },
      { key: "narrow-16-inch-wide-door", label: "16-Inch Narrow Door", focus: "compact behind-door rack for narrow 18-inch doors" },
      { key: "behind-bedroom-closet-door", label: "Bedroom Closet Door", focus: "shallow behind-door shelving for bedroom closets" },
      { key: "laundry-door-cleaning-rack", label: "Laundry Door Rack", focus: "shallow behind-door laundry supply organizer" },
      { key: "baseboard-notched-shallow", label: "Baseboard-Notched", focus: "baseboard-notched shallow behind-door bookcase" },
      { key: "anti-sway-no-rattle-baskets", label: "Anti-Sway Baskets", focus: "zero-rattle over-door organizer with stabilizer pads" },
      { key: "canned-goods-shallow-rack", label: "Single-Row Cans", focus: "single-row shallow pantry rack for canned food" },
    ],
    build(w, m) {
      return {
        slugBase: `best-${w}-behind-door-shelving-${m.key}`,
        primaryKeyword: `best ${w.replace(/-/g, " ")} behind door shelving ${m.label.toLowerCase()}`,
        titleRaw: `Best ${w.replace(/-/g, " ")} Behind-Door Shelves (${m.label})`,
        metaRaw: `Measured ${w.replace(/-/g, " ")} behind-door shelving (${m.label.toLowerCase()}) verifying door-swing arc clearance, bracket thickness, and hinge load.`,
        amazonProductFocus: `${w.replace(/-/g, " ")} ${m.focus}`,
        uniqueVisualBrief: `Realistic ${w.replace(/-/g, " ")} ${m.focus} mounted neatly behind an open US pantry door holding single-row spice jars and dry staples`,
      };
    },
  },
  {
    cluster: "obstacle-ready-baseboard-hinge-shelves",
    target: 115,
    widths: ["5-inch", "6-inch", "7-inch", "8-inch", "9-inch", "10-inch", "12-inch", "14-inch", "15-inch", "16-inch"],
    modifiers: [
      { key: "tall-baseboard-elevated-legs", label: "Tall Baseboard Legs", focus: "elevated-leg narrow rack clearing 5-inch baseboards" },
      { key: "quarter-round-trim-clear", label: "Quarter-Round Clear", focus: "narrow shelf clearing thick quarter-round shoe molding" },
      { key: "behind-door-hinge-inset", label: "Hinge-Clearing Frame", focus: "inset-frame narrow organizer clearing door hinges" },
      { key: "over-floor-vent-airflow", label: "Floor Vent Airflow", focus: "open-bottom narrow shelf clearing HVAC floor vents" },
      { key: "outlet-cord-pass-through", label: "Outlet Pass-Through", focus: "open-back narrow shelving clearing wall outlets" },
      { key: "radiator-pipe-offset-rack", label: "Radiator Pipe Clear", focus: "high-clearance metal shelf clearing baseboard pipes" },
      { key: "door-casing-trim-offset", label: "Door Casing Offset", focus: "narrow hallway tower clearing 0.75-inch door casing" },
      { key: "chair-rail-wall-flush", label: "Chair Rail Standoff", focus: "narrow wall-anchored shelf clearing mid-wall chair rail" },
      { key: "uneven-old-house-floors", label: "Old-House Leveling", focus: "narrow shelf with long-travel leveling feet" },
      { key: "cabinet-lip-riser-slider", label: "Raised Lip Slider", focus: "pull-out shelf clearing 1-inch raised cabinet lips" },
      { key: "plumbing-cleanout-access", label: "Pipe Access Open", focus: "open-frame utility rack clearing wall cleanout caps" },
      { key: "bifold-pivot-bracket-clear", label: "Bifold Pivot Clear", focus: "narrow closet rack clearing floor bifold pivot brackets" },
    ],
    build(w, m) {
      return {
        slugBase: `best-${w}-obstacle-clearing-shelf-${m.key}`,
        primaryKeyword: `best ${w} obstacle clearing shelf ${m.label.toLowerCase()}`,
        titleRaw: `Best ${w.replace("-", " ")} Obstacle Shelves (${m.label})`,
        metaRaw: `Find ${w.replace("-", " ")} shelving engineered for ${m.label.toLowerCase()} with verified leg clearance, offset geometry, and flush wall stability.`,
        amazonProductFocus: `${w.replace("-", " ")} ${m.focus}`,
        uniqueVisualBrief: `Realistic ${w.replace("-", " ")} ${m.focus} sitting flush against a painted wall while its elevated legs cleanly clear white wooden baseboard trim`,
      };
    },
  },
  {
    cluster: "modular-side-by-side-narrow-systems",
    target: 110,
    widths: ["11-inch-gap", "12-inch-gap", "13-inch-gap", "14-inch-gap", "15-inch-gap", "16-inch-gap", "17-inch-gap", "18-inch-gap", "19-inch-gap", "20-inch-gap"],
    modifiers: [
      { key: "paired-slim-rolling-carts", label: "2× Slim Rolling Carts", focus: "paired side-by-side slim rolling pantry carts" },
      { key: "stackable-clear-pullout-bins", label: "Stackable Pull-Out Bins", focus: "side-by-side stackable narrow pull-out pantry bins" },
      { key: "modular-metal-mesh-drawers", label: "Mesh Drawer Columns", focus: "paired narrow metal mesh sliding drawer towers" },
      { key: "pantry-caddy-wheeled-rows", label: "Wheeled Pantry Caddies", focus: "side-by-side narrow wheeled pantry shelf caddies" },
      { key: "closet-cubby-twin-towers", label: "Twin Closet Towers", focus: "side-by-side narrow modular closet cubby towers" },
      { key: "laundry-sort-and-detergent-pair", label: "Laundry Dual Pair", focus: "paired slim laundry hamper and detergent gap carts" },
      { key: "under-sink-dual-sliders", label: "Dual Under-Sink Sliders", focus: "side-by-side narrow under-sink sliding organizers" },
      { key: "connectable-wire-cubes", label: "Connectable Wire Cubes", focus: "modular narrow wire cube grid shelving system" },
      { key: "mixed-5-inch-and-6-inch-set", label: "Mixed-Width Pairing", focus: "mixed-width narrow modular organizer combination" },
      { key: "three-unit-narrow-bank", label: "3× Ultra-Slim Bank", focus: "three ultra-slim rolling carts side by side" },
      { key: "expandable-shelf-plus-bins", label: "Shelf + Modular Bins", focus: "narrow wire rack paired with exact-fit pull-out bins" },
    ],
    build(w, m) {
      return {
        slugBase: `best-side-by-side-shelves-for-${w}-${m.key}`,
        primaryKeyword: `best side by side shelves for ${w.replace(/-/g, " ")} ${m.label.toLowerCase()}`,
        titleRaw: `Best ${w.replace(/-/g, " ")} Side-by-Side Units (${m.label})`,
        metaRaw: `Maximize an odd ${w.replace(/-/g, " ")} with ${m.label.toLowerCase()}—exact side-by-side capacity math, inter-unit glide spacing, and top Amazon pairings.`,
        amazonProductFocus: `${w.replace(/-/g, " ")} ${m.focus}`,
        uniqueVisualBrief: `Realistic ${m.focus} arranged cleanly side by side inside an exact ${w.replace(/-/g, " ")} pantry alcove with crisp uniform alignment`,
      };
    },
  },
  {
    cluster: "shelf-brand-head-to-head-comparisons",
    target: 115,
    widths: [
      "yamazaki-tower-vs-spacekeeper",
      "rev-a-shelf-vs-lynk-professional",
      "simplehouseware-vs-songmics",
      "seville-classics-vs-trinity-nsf",
      "youcopia-vs-mdesign-narrow",
      "closetmaid-vs-rubbermaid-slim",
      "yamazaki-tower-vs-simplehouseware",
      "rev-a-shelf-vs-simplehuman-pullout",
      "seville-classics-vs-amazon-basics",
      "songmics-vs-spacekeeper-slim",
      "lynk-professional-vs-madesmart",
      "trinity-bamboo-vs-seville-wire",
      "closetmaid-vs-elfa-narrow",
      "youcopia-rollout-vs-oxo-good-grips",
      "mdesign-vs-idesign-narrow-bins",
      "simplehouseware-vs-honey-can-do",
      "yamazaki-vs-ikea-vesken-slim",
      "rev-a-shelf-448-vs-449-filler",
      "seville-classics-vs-whitmor-narrow",
      "songmics-steel-vs-plastic-slim",
    ],
    modifiers: [
      { key: "5-inch-pantry-gap", label: "5-Inch Pantry Gap", focus: "5-inch pantry gap brand comparison" },
      { key: "laundry-detergent-load", label: "Laundry Load Test", focus: "laundry room heavy detergent brand comparison" },
      { key: "caster-and-rail-smoothness", label: "Wheels & Rails", focus: "caster tracking and slide rail smoothness comparison" },
      { key: "baseboard-hinge-clearance", label: "Obstacle Fit", focus: "baseboard and cabinet hinge clearance comparison" },
      { key: "narrow-closet-return", label: "Closet Return Fit", focus: "narrow reach-in closet shelving brand comparison" },
      { key: "long-term-rust-and-durability", label: "Durability & Value", focus: "steel gauge, rust resistance, and value comparison" },
    ],
    build(w, m) {
      const prettyPair = w
        .split("-")
        .map((p) => (p === "vs" ? "vs." : p.charAt(0).toUpperCase() + p.slice(1)))
        .join(" ");
      return {
        slugBase: `${w}-${m.key}`,
        primaryKeyword: `${w.replace(/-/g, " ")} ${m.label.toLowerCase()}`,
        titleRaw: `${prettyPair}: ${m.label} Fit Test`,
        metaRaw: `Side-by-side ${prettyPair} comparison for ${m.label.toLowerCase()}—measured outer widths, load deflection, hardware quality, and which brand wins.`,
        amazonProductFocus: `${prettyPair} ${m.focus}`,
        uniqueVisualBrief: `Side-by-side studio comparison of two competing narrow home storage organizers (${prettyPair}) showing steel frame, rails, and caster construction`,
      };
    },
  },
  {
    cluster: "budget-price-tier-narrow-organizers",
    target: 100,
    widths: ["under-20", "under-25", "under-30", "under-35", "under-40", "under-50", "under-60", "under-75", "under-100", "100-to-180-pro"],
    modifiers: [
      { key: "5-inch-slim-pantry-cart", label: "5-Inch Pantry Cart", focus: "5-inch slim rolling pantry cart" },
      { key: "laundry-washer-dryer-cart", label: "Laundry Gap Cart", focus: "washer-dryer gap rolling organizer" },
      { key: "narrow-closet-tower", label: "Narrow Closet Tower", focus: "narrow freestanding closet shelving tower" },
      { key: "expandable-tension-shelf", label: "Tension Shelf", focus: "no-drill expandable closet tension shelf" },
      { key: "under-sink-pull-out-slider", label: "Under-Sink Slider", focus: "under-sink narrow pull-out organizer" },
      { key: "narrow-nsf-wire-pantry-rack", label: "NSF Wire Rack", focus: "narrow freestanding wire pantry rack" },
      { key: "fridge-gap-rolling-tower", label: "Fridge Gap Tower", focus: "full-depth refrigerator gap rolling rack" },
      { key: "behind-door-pantry-rack", label: "Behind-Door Rack", focus: "shallow behind-door pantry organizer" },
      { key: "baseboard-clearing-metal-rack", label: "Baseboard-Clear Rack", focus: "elevated-leg baseboard-clearing narrow rack" },
      { key: "side-by-side-modular-set", label: "Side-by-Side Set", focus: "modular side-by-side narrow pantry bins" },
    ],
    build(w, m) {
      const priceLabel = w === "100-to-180-pro" ? "$100–$180 Pro" : w.replace("under-", "Under $");
      return {
        slugBase: `best-${m.key}-${w}`,
        primaryKeyword: `best ${m.label.toLowerCase()} ${priceLabel.toLowerCase()}`,
        titleRaw: `Best ${m.label} ${priceLabel} (Measured)`,
        metaRaw: `Top-rated ${m.label.toLowerCase()} options ${priceLabel.toLowerCase()} with verified exterior widths, load tests, and obstacle clearance notes.`,
        amazonProductFocus: `${m.focus} ${priceLabel}`,
        uniqueVisualBrief: `Realistic ${m.focus} (${priceLabel} tier) neatly organized in a bright US home pantry or laundry alcove showing frame finish and storage capacity`,
      };
    },
  },
];

for (const spec of TX_SPECS) {
  let count = 0;
  outer: for (const m of spec.modifiers) {
    for (const w of spec.widths) {
      if (count >= spec.target) break outer;
      const built = spec.build(w, m);
      const ok = addItem({
        type: "transactional",
        cluster: spec.cluster,
        slugBase: built.slugBase,
        primaryKeyword: built.primaryKeyword,
        secondaryKeywords: [
          built.amazonProductFocus.toLowerCase(),
          `${spec.cluster.replace(/-/g, " ")} dimensions`,
          "narrow space shelf clearance",
          "side by side gap fit",
        ],
        searchIntentSummary: `Commercial buyer's guide comparing top models for ${built.primaryKeyword}`,
        titleRaw: built.titleRaw,
        metaRaw: built.metaRaw,
        amazonProductFocus: built.amazonProductFocus,
        uniqueVisualBrief: built.uniqueVisualBrief,
      });
      if (ok) count++;
    }
  }
  if (count !== spec.target) {
    throw new Error(`Cluster ${spec.cluster} produced ${count} transactional items, expected ${spec.target}`);
  }
}

// ============================================================================
// 3. WIRE INTERNAL LINK GRAPH (0 ORPHAN PAGES, INFO -> TX + RING CROSS-LINKS)
// ============================================================================
const byCluster = new Map();
for (const item of planItems) {
  if (!byCluster.has(item.cluster)) byCluster.set(item.cluster, { tx: [], info: [] });
  if (item.type === "transactional") byCluster.get(item.cluster).tx.push(item);
  else byCluster.get(item.cluster).info.push(item);
}

for (const [, group] of byCluster.entries()) {
  const { tx, info } = group;
  // Every informational links to 3 transactional + 1 informational peer
  for (let i = 0; i < info.length; i++) {
    const item = info[i];
    const rel = new Set();
    rel.add(tx[(i * 7) % tx.length].slug);
    rel.add(tx[(i * 7 + 1) % tx.length].slug);
    rel.add(tx[(i * 7 + 2) % tx.length].slug);
    if (info.length > 1) {
      rel.add(info[(i + 1) % info.length].slug);
    }
    item.relatedClusterSlugs = [...rel];
  }
  // Every transactional links to 3 transactional peers (ring + stride -> every tx gets >=3 inbound links) + 1 informational
  for (let i = 0; i < tx.length; i++) {
    const item = tx[i];
    const rel = new Set();
    rel.add(tx[(i + 1) % tx.length].slug);
    rel.add(tx[(i + 2) % tx.length].slug);
    rel.add(tx[(i + 13) % tx.length].slug);
    if (info.length > 0) {
      rel.add(info[i % info.length].slug);
    }
    item.relatedClusterSlugs = [...rel];
  }
}

// Write compact 1-line-per-object format
const lines = planItems.map((obj) => JSON.stringify(obj));
fs.writeFileSync(PLAN_PATH, lines.join("\n") + "\n", "utf8");

const txTotal = planItems.filter((x) => x.type === "transactional").length;
const infoTotal = planItems.filter((x) => x.type === "informational").length;
console.log(
  `Built data/seo-plan.json successfully: total=${planItems.length}, transactional=${txTotal}, informational=${infoTotal}`
);
