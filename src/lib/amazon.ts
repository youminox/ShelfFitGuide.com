export const AMAZON_TAG_US = "shelffitguide-20";
export const AMAZON_TAG_ES = "shelffitguide-21";

export type AmazonStoreRegion = "US" | "ES";

export interface AmazonGearItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  specs: string[];
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

/**
 * Automatic geolocation routing replicated from viniloretro.com:
 * - Spain & Europe -> amazon.es with tag=shelffitguide-21
 * - USA, Americas & Rest of World -> amazon.com with tag=shelffitguide-20
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "US";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      lang === "es-es" ||
      tz.startsWith("Europe/")
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "US";
  }
}

export function buildAmazonSearchUrl(
  queryUS: string,
  queryES: string | undefined,
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    const q = encodeURIComponent(queryES || queryUS);
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }
  const q = encodeURIComponent(queryUS);
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

export function buildAmazonProductUrl(
  item: { queryUS: string; queryES?: string; asinUS?: string; asinES?: string },
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (item.asinES) {
      return `https://www.amazon.es/dp/${item.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    return buildAmazonSearchUrl(item.queryUS, item.queryES, "ES");
  }
  if (item.asinUS) {
    return `https://www.amazon.com/dp/${item.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  return buildAmazonSearchUrl(item.queryUS, item.queryES, "US");
}

export const CLUSTER_GEAR: Record<string, AmazonGearItem[]> = {
  "slim-rolling-pantry-carts": [
    {
      id: "yamazaki-tower-slim",
      badge: "Best Steel Slim Cart",
      title: "Yamazaki Home Tower 5.1-Inch Rolling Slim Pantry Cart",
      subtitle:
        "Powder-coated steel frame with wood top handle sized for 5.5–6.5 inch kitchen and pantry gaps.",
      specs: [
        "Outer footprint: 5.12 × 18.7 × 31.7 in",
        "Guardrail lip prevents tall oil bottles from tipping",
        "Directional casters track straight out of tight slots",
      ],
      queryUS: "Yamazaki Home Tower slim rolling storage cart 5 inch",
      queryES: "Yamazaki Home Tower carrito estrecho cocina ruedas",
      ctaLabel: "Check Price on Amazon",
    },
    {
      id: "spacekeeper-slim-4tier",
      badge: "Top Value Slide-Out",
      title: "SPACEKEEPER 4-Tier 5.1-Inch Slim Slide-Out Pantry Cart",
      subtitle:
        "Lightweight polypropylene shelves with snap-fit assembly and removable side hooks for narrow slots.",
      specs: [
        "Outer footprint: 5.1 × 15.75 × 34.0 in",
        "Tool-free assembly with drainage slots",
        "Ideal for 5.5-inch or wider dry-goods and condiment gaps",
      ],
      queryUS: "SPACEKEEPER 4 tier slim rolling storage cart narrow pantry",
      queryES: "carrito estrecho 4 niveles despensa cocina ruedas",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "laundry-washer-dryer-gap-organizers": [
    {
      id: "simplehouseware-laundry-slim",
      badge: "Heavy Detergent Rated",
      title: "SimpleHouseware 6-Inch Heavy-Duty Steel Laundry Gap Cart",
      subtitle:
        "All-metal frame with lockable casters engineered for 150-oz detergent jugs between washer and dryer.",
      specs: [
        "Outer footprint: 6.0 × 21.5 × 31.5 in",
        "Powder-coated steel resists laundry room humidity",
        "High bottom-tier clearance fits tall bleach and detergent bottles",
      ],
      queryUS: "SimpleHouseware narrow rolling laundry cart between washer dryer",
      queryES: "carrito estrecho lavanderia entre lavadora y secadora metal",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "narrow-closet-shelving-towers": [
    {
      id: "closetmaid-12in-tower",
      badge: "Best Closet Return Fit",
      title: "ClosetMaid 12-Inch Narrow Stackable Closet Shelving Tower",
      subtitle:
        "Compact vertical cubby tower built to reclaim narrow 12.5-inch to 15-inch reach-in closet side returns.",
      specs: [
        "Outer footprint: 12.1 × 11.6 × 31.5 in (stackable to 63 in)",
        "Adjustable interior shelves for folded denim or shoes",
        "Clean square profile clears standard closet door frames",
      ],
      queryUS: "ClosetMaid narrow 12 inch closet shelving tower organizer",
      queryES: "estanteria estrecha armario 30 cm torre modular",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "adjustable-width-tension-shelves": [
    {
      id: "expandable-tension-shelf",
      badge: "No-Drill Rental Pick",
      title: "Heavy-Duty Expandable Tension Shelf (15 to 26 Inch Span)",
      subtitle:
        "Steel telescoping tubes with high-friction silicone end pads that lock securely between irregular walls.",
      specs: [
        "Adjustable span: 15.0–26.0 in × 9.5 in depth",
        "Holds up to 35 lbs without screws or wall anchors",
        "Removable deck plates fit around vertical closet pipes",
      ],
      queryUS: "heavy duty expandable tension shelf closet pantry no drill",
      queryES: "estante extensible tension sin taladro armario despensa",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "pull-out-cabinet-under-sink-organizers": [
    {
      id: "lynk-professional-slider",
      badge: "Commercial Ball-Bearing Rails",
      title: "Lynk Professional Narrow Pull-Out Base Cabinet Organizer",
      subtitle:
        "Chrome-plated steel glide-out drawer with smooth ball-bearing tracks for narrow 11-inch base cabinets.",
      specs: [
        "Fits 12-inch minimum cabinet opening (11.0 × 21.0 in tray)",
        "Heavy-gauge steel holds 50+ lbs without rail bind",
        "Clears face-frame cabinet hinges with low-profile brackets",
      ],
      queryUS: "Lynk Professional pull out cabinet organizer narrow slide out",
      queryES: "organizador extraible bajo fregadero rieles metalicos estrecho",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "narrow-freestanding-pantry-racks": [
    {
      id: "seville-14in-wire",
      badge: "NSF Certified Wire",
      title: "Seville Classics 14-Inch Narrow 5-Tier NSF Wire Pantry Rack",
      subtitle:
        "Industrial chrome-plated steel wire shelving with 1-inch shelf height increments and screw leveling feet.",
      specs: [
        "Outer footprint: 14.0 × 14.0 × 60.0 in (narrow square alcove)",
        "Leveling feet compensate for sloped pantry floors up to 0.75 in",
        "Up to 150 lbs per shelf for bulk canned goods",
      ],
      queryUS: "Seville Classics narrow wire shelving rack 14 inch pantry",
      queryES: "estanteria metalica estrecha despensa 35 cm regulable",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "refrigerator-appliance-gap-storage": [
    {
      id: "fridge-gap-pullout-tower",
      badge: "Full Fridge-Depth Tower",
      title: "5-Tier Full-Depth Refrigerator Gap Rolling Pantry Tower",
      subtitle:
        "Extra-deep 24-inch slide-out metal organizer engineered to maximize narrow 5–7 inch fridge-to-wall slots.",
      specs: [
        "Outer footprint: 5.5 × 24.0 × 52.0 in",
        "Tall anti-tip side bars stabilize bottles during full pull-out",
        "Swivel/fixed caster combo prevents sideways drift",
      ],
      queryUS: "narrow rolling refrigerator gap pantry storage tower 5 inch",
      queryES: "torre extraible estrecha hueco nevera cocina ruedas",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "shallow-depth-behind-door-shelving": [
    {
      id: "over-door-6tier-rack",
      badge: "Zero Floor Space",
      title: "Heavy-Gauge 6-Tier Behind-Door Adjustable Pantry Organizer",
      subtitle:
        "Ultra-shallow 5.2-inch depth door rack with dual brackets for 1.38-inch and 1.75-inch interior doors.",
      specs: [
        "Projection depth: 5.2 in (clears tight behind-door swing arcs)",
        "Adjustable basket heights accommodate cereal boxes and jars",
        "Anti-sway adhesive/screw stabilizer pads included",
      ],
      queryUS: "heavy duty over the door pantry organizer adjustable metal 6 tier",
      queryES: "organizador puerta despensa 6 niveles estrecho metal",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "obstacle-ready-baseboard-hinge-shelves": [
    {
      id: "elevated-leg-narrow-rack",
      badge: "Baseboard-Clearing Design",
      title: "Elevated-Leg Slim Metal Rack (6-Inch Bottom Baseboard Clearance)",
      subtitle:
        "Open lower-frame geometry clears tall colonial baseboards, quarter-round shoe molding, and radiator pipes.",
      specs: [
        "6.25 in under-shelf leg clearance clears standard 4–5.5 in trim",
        "Adjustable rubber leveling glides protect hardwood floors",
        "Slim 7.5-inch width fits behind standard door hinges",
      ],
      queryUS: "narrow metal shelving rack tall legs baseboard clearance",
      queryES: "estanteria estrecha patas altas zocalo organizador",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "modular-side-by-side-narrow-systems": [
    {
      id: "youcopia-rollout-pair",
      badge: "Side-by-Side Modular",
      title: "YouCopia RollOut Narrow Caddy & Stackable Drawer System",
      subtitle:
        "Precision-width 5-inch and 6-inch modular caddies designed to pair 2 or 3 units side by side in odd gaps.",
      specs: [
        "Exact 5.0 in & 6.0 in modular widths with zero wasted trim",
        "Smooth recessed wheels glide straight on pantry shelves",
        "Adjustable interior dividers separate cans, pouches, and bottles",
      ],
      queryUS: "YouCopia RollOut fridge pantry caddy narrow modular organizer",
      queryES: "organizador estrecho modular ruedas despensa apilable",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "shelf-brand-head-to-head-comparisons": [
    {
      id: "rev-a-shelf-vs-lynk",
      badge: "Pro Cabinet Upgrade",
      title: "Rev-A-Shelf 448 Series Narrow Base Cabinet Pull-Out Organizer",
      subtitle:
        "Solid maple wood pull-out with full-extension soft-close slides for 5-inch to 11-inch kitchen cabinets.",
      specs: [
        "Full-extension 100-lb rated ball-bearing slides",
        "Adjustable rub-rail shelves prevent tall bottles from shifting",
        "Mounts directly to cabinet floor and door front",
      ],
      queryUS: "Rev-A-Shelf narrow base cabinet pull out organizer 448",
      queryES: "organizador extraible armario cocina estrecho madera rieles",
      ctaLabel: "Check Price on Amazon",
    },
  ],
  "budget-price-tier-narrow-organizers": [
    {
      id: "mdesign-narrow-budget",
      badge: "Best Under $30",
      title: "mDesign Slim Pull-Out Pantry & Closet Organizer Bins (Set of 2)",
      subtitle:
        "Affordable BPA-free clear narrow organizer bins with integrated handles for budget-friendly gap storage.",
      specs: [
        "4.0 in and 6.0 in narrow widths pair easily side by side",
        "Clear walls let you inventory pantry items at a glance",
        "Zero assembly required—ready out of the box",
      ],
      queryUS: "mDesign narrow pantry organizer bin slim pull out set",
      queryES: "cajas organizadoras estrechas despensa transparentes pack",
      ctaLabel: "Check Price on Amazon",
    },
  ],
};

export function getClusterGear(cluster: string): AmazonGearItem[] {
  return CLUSTER_GEAR[cluster] || CLUSTER_GEAR["slim-rolling-pantry-carts"];
}
