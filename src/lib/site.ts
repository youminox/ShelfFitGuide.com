export const SITE_DOMAIN = "ShelfFitGuide.com";
export const SITE_NAME = "ShelfFitGuide";
export const SITE_URL = "https://shelffitguide.com";
export const SITE_TAGLINE =
  "Narrow Gap & Irregular Space Shelf Fit Calculator & Buyer's Guide";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const OWNER_NAME = "CARLOS LINGAN BORJA";
export const OWNER_LOCATION = "Lima, Peru";
export const OWNER_EMAIL = "info@charlielingan.com";
export const LAST_DATA_VERIFIED = "2026-12-09";
export const LAST_DATA_VERIFIED_LABEL = "December 9, 2026";

export interface ClusterMeta {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  targetTransactional: number;
  targetInformational: number;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    slug: "slim-rolling-pantry-carts",
    name: "Slim Slide-Out & Rolling Pantry Carts",
    shortName: "Slim Pantry Carts",
    description:
      "Narrow 3.5-inch to 10-inch slide-out rolling carts engineered for tight kitchen, pantry, and counter-side gaps with lockable casters and guardrails.",
    icon: "🛒",
    targetTransactional: 150,
    targetInformational: 90,
  },
  {
    slug: "laundry-washer-dryer-gap-organizers",
    name: "Laundry Room & Washer-Dryer Gap Shelving",
    shortName: "Laundry Gap Racks",
    description:
      "Rust-resistant narrow organizers and pull-out towers sized for washer-dryer gaps, utility sink alcoves, and heavy liquid detergent jugs.",
    icon: "🧺",
    targetTransactional: 140,
    targetInformational: 90,
  },
  {
    slug: "narrow-closet-shelving-towers",
    name: "Narrow Closet Shelving Towers & Vertical Cubbies",
    shortName: "Closet Towers",
    description:
      "6-inch to 16-inch freestanding and modular closet towers that turn dead reach-in closet returns and narrow side alcoves into structured storage.",
    icon: "🚪",
    targetTransactional: 140,
    targetInformational: 90,
  },
  {
    slug: "adjustable-width-tension-shelves",
    name: "Adjustable-Width & Expandable Tension Shelves",
    shortName: "Tension Shelves",
    description:
      "No-drill expandable tension shelves and telescoping rods that bridge irregular 11-inch to 38-inch pantry, closet, and laundry spans without wall damage.",
    icon: "↔️",
    targetTransactional: 130,
    targetInformational: 85,
  },
  {
    slug: "pull-out-cabinet-under-sink-organizers",
    name: "Pull-Out Base Cabinet & Under-Sink Narrow Sliders",
    shortName: "Cabinet Sliders",
    description:
      "Ball-bearing slide-out drawers and L-shaped under-sink organizers designed to clear P-trap plumbing, disposal housings, and cabinet face-frame hinges.",
    icon: "🗄️",
    targetTransactional: 130,
    targetInformational: 85,
  },
  {
    slug: "narrow-freestanding-pantry-racks",
    name: "Narrow Freestanding Pantry Wire, Wood & Metal Racks",
    shortName: "Pantry Wire Racks",
    description:
      "Slim 8-inch to 18-inch NSF chrome wire, bamboo, and powder-coated steel shelving towers with leveling feet for uneven pantry floors.",
    icon: "🥫",
    targetTransactional: 130,
    targetInformational: 85,
  },
  {
    slug: "refrigerator-appliance-gap-storage",
    name: "Refrigerator, Stove & Appliance Alcove Gap Racks",
    shortName: "Fridge Gap Racks",
    description:
      "Full-depth 24-inch to 34-inch slide-out pantry towers and magnetic-hybrid racks built for narrow gaps next to refrigerators and kitchen ranges.",
    icon: "❄️",
    targetTransactional: 120,
    targetInformational: 80,
  },
  {
    slug: "shallow-depth-behind-door-shelving",
    name: "Shallow-Depth & Behind-Door Wall & Floor Shelving",
    shortName: "Behind-Door Shelves",
    description:
      "Ultra-shallow 3-inch to 7-inch floor towers and over-the-door heavy-gauge racks engineered to clear door-swing arcs and standard 1.38–1.75 in doors.",
    icon: "📏",
    targetTransactional: 120,
    targetInformational: 80,
  },
  {
    slug: "obstacle-ready-baseboard-hinge-shelves",
    name: "Baseboard, Hinge & Pipe-Clearing Specialty Shelving",
    shortName: "Obstacle-Ready",
    description:
      "Elevated-leg, inset-frame, and notched-base shelving units that sit flush against walls while clearing tall baseboards, hinges, vents, and pipes.",
    icon: "🧱",
    targetTransactional: 115,
    targetInformational: 80,
  },
  {
    slug: "modular-side-by-side-narrow-systems",
    name: "Modular Side-by-Side & Stackable Narrow Storage Units",
    shortName: "Side-by-Side Systems",
    description:
      "Matched multi-unit pairs (2×5 in, 2×6 in, 3×5 in) and stackable narrow drawer columns that maximize odd 11-inch to 19-inch alcove openings.",
    icon: "🧩",
    targetTransactional: 110,
    targetInformational: 80,
  },
  {
    slug: "shelf-brand-head-to-head-comparisons",
    name: "Shelf & Organizer Brand Head-to-Head Comparisons",
    shortName: "Brand vs Brand",
    description:
      "Side-by-side exterior dimension, rail smoothness, steel gauge, and load-deflection comparisons between top narrow shelving brands.",
    icon: "⚖️",
    targetTransactional: 115,
    targetInformational: 75,
  },
  {
    slug: "budget-price-tier-narrow-organizers",
    name: "Narrow Shelves & Pull-Out Organizers by Budget Tier",
    shortName: "By Price Tier",
    description:
      "Measured narrow shelving and slide-out organizers ranked by strict budget brackets—from under $25 slim caddies to pro-grade $100+ pull-out systems.",
    icon: "💵",
    targetTransactional: 100,
    targetInformational: 80,
  },
];

export const CLUSTER_MAP: Record<string, ClusterMeta> = Object.fromEntries(
  CLUSTERS.map((c) => [c.slug, c])
);
