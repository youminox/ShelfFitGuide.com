export interface SpacePreset {
  id: string;
  label: string;
  room: string;
  rawWidthIn: number;
  rawHeightIn: number;
  rawDepthIn: number;
  baseboardIn: number;
  hingeIntrusionIn: number;
  rearOffsetIn: number;
  slideBufferIn: number;
  elevatedLegsClearBaseboard: boolean;
  note: string;
}

export const SPACE_PRESETS: SpacePreset[] = [
  {
    id: "pantry-alcove",
    label: "Pantry Alcove (6.5\" × 60\" × 24\")",
    room: "Pantry",
    rawWidthIn: 6.5,
    rawHeightIn: 60,
    rawDepthIn: 24,
    baseboardIn: 0.75,
    hingeIntrusionIn: 0,
    rearOffsetIn: 0.5,
    slideBufferIn: 0.5,
    elevatedLegsClearBaseboard: false,
    note: "Classic reach-in pantry side slot with standard 3/4-inch baseboard trim.",
  },
  {
    id: "washer-dryer-gap",
    label: "Washer–Dryer Gap (5.5\" × 38\" × 28\")",
    room: "Laundry Room",
    rawWidthIn: 5.5,
    rawHeightIn: 38,
    rawDepthIn: 28,
    baseboardIn: 0,
    hingeIntrusionIn: 0,
    rearOffsetIn: 4.0,
    slideBufferIn: 0.5,
    elevatedLegsClearBaseboard: false,
    note: "Accounts for 4-inch rear dryer vent duct and washer vibration buffer.",
  },
  {
    id: "closet-return",
    label: "Reach-In Closet Return (11.5\" × 72\" × 16\")",
    room: "Closet",
    rawWidthIn: 11.5,
    rawHeightIn: 72,
    rawDepthIn: 16,
    baseboardIn: 0.75,
    hingeIntrusionIn: 1.25,
    rearOffsetIn: 0.25,
    slideBufferIn: 0.25,
    elevatedLegsClearBaseboard: false,
    note: "Includes bifold/hinged closet door intrusion on the entry side.",
  },
  {
    id: "fridge-wall-gap",
    label: "Fridge-to-Wall Gap (4.75\" × 66\" × 30\")",
    room: "Kitchen / Fridge Gap",
    rawWidthIn: 4.75,
    rawHeightIn: 66,
    rawDepthIn: 30,
    baseboardIn: 0.5,
    hingeIntrusionIn: 0,
    rearOffsetIn: 2.0,
    slideBufferIn: 0.5,
    elevatedLegsClearBaseboard: false,
    note: "Leaves airflow & waterline clearance behind the refrigerator.",
  },
  {
    id: "under-sink-bay",
    label: "Under-Sink Bay (9.5\" × 22\" × 18\")",
    room: "Under-Sink Cabinet",
    rawWidthIn: 9.5,
    rawHeightIn: 22,
    rawDepthIn: 18,
    baseboardIn: 0,
    hingeIntrusionIn: 1.0,
    rearOffsetIn: 2.5,
    slideBufferIn: 0.5,
    elevatedLegsClearBaseboard: false,
    note: "Deducts European cup-hinge overhang and rear shut-off valve depth.",
  },
];

export interface StandardUnitWidth {
  widthIn: number;
  label: string;
  cluster: string;
  queryUS: string;
  queryES: string;
}

export const STANDARD_NARROW_WIDTHS: StandardUnitWidth[] = [
  {
    widthIn: 3.5,
    label: "3.5 in Ultra-Slim Gap Cart",
    cluster: "slim-rolling-pantry-carts",
    queryUS: "3.5 inch ultra slim rolling storage cart",
    queryES: "carrito estrecho 9 cm cocina ruedas",
  },
  {
    widthIn: 4.0,
    label: "4.0 in Micro Pull-Out Organizer",
    cluster: "slim-rolling-pantry-carts",
    queryUS: "4 inch narrow rolling pantry cart",
    queryES: "carrito estrecho 10 cm despensa",
  },
  {
    widthIn: 5.0,
    label: "5.0 in Slim Rolling Cart",
    cluster: "slim-rolling-pantry-carts",
    queryUS: "5 inch slim rolling storage cart pantry laundry",
    queryES: "carrito estrecho 13 cm cocina lavanderia",
  },
  {
    widthIn: 6.0,
    label: "6.0 in Narrow Utility Cart / Slider",
    cluster: "laundry-washer-dryer-gap-organizers",
    queryUS: "6 inch narrow rolling storage cart metal",
    queryES: "carrito estrecho 15 cm metal ruedas",
  },
  {
    widthIn: 8.0,
    label: "8.0 in Narrow Pantry / Laundry Tower",
    cluster: "narrow-freestanding-pantry-racks",
    queryUS: "8 inch narrow shelving rack pantry laundry",
    queryES: "estanteria estrecha 20 cm despensa",
  },
  {
    widthIn: 10.0,
    label: "10.0 in Slim Shelving Column",
    cluster: "narrow-closet-shelving-towers",
    queryUS: "10 inch narrow closet shelving tower",
    queryES: "estanteria estrecha 25 cm armario",
  },
  {
    widthIn: 12.0,
    label: "12.0 in Closet / Pantry Wire Tower",
    cluster: "narrow-closet-shelving-towers",
    queryUS: "12 inch narrow freestanding shelving tower",
    queryES: "estanteria estrecha 30 cm torre",
  },
  {
    widthIn: 14.0,
    label: "14.0 in NSF Narrow Wire Rack",
    cluster: "narrow-freestanding-pantry-racks",
    queryUS: "14 inch narrow wire shelving rack pantry",
    queryES: "estanteria metalica estrecha 35 cm",
  },
];
