"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "./AmazonButton";
import { SPACE_PRESETS, STANDARD_NARROW_WIDTHS } from "@/data/spacePresets";

function toCm(inches: number): string {
  return (inches * 2.54).toFixed(1);
}

function fmtIn(inches: number): string {
  return Math.max(0, inches).toFixed(2).replace(/\.00$/, "");
}

export default function ShelfFitCalculator() {
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const [room, setRoom] = useState("Pantry");
  const [rawWidthIn, setRawWidthIn] = useState(6.5);
  const [rawHeightIn, setRawHeightIn] = useState(60);
  const [rawDepthIn, setRawDepthIn] = useState(24);

  const [baseboardSides, setBaseboardSides] = useState<0 | 1 | 2>(1);
  const [baseboardThicknessIn, setBaseboardThicknessIn] = useState(0.75);
  const [elevatedLegsClearBaseboard, setElevatedLegsClearBaseboard] =
    useState(false);
  const [hingeIntrusionIn, setHingeIntrusionIn] = useState(0);
  const [rearOffsetIn, setRearOffsetIn] = useState(0.5);
  const [unitStyle, setUnitStyle] = useState<"rolling" | "fixed">("rolling");

  const factor = unit === "cm" ? 2.54 : 1;

  function applyPreset(presetId: string) {
    const p = SPACE_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setRoom(p.room);
    setRawWidthIn(p.rawWidthIn);
    setRawHeightIn(p.rawHeightIn);
    setRawDepthIn(p.rawDepthIn);
    setBaseboardSides(p.baseboardIn > 0 ? 1 : 0);
    setBaseboardThicknessIn(p.baseboardIn || 0.75);
    setElevatedLegsClearBaseboard(p.elevatedLegsClearBaseboard);
    setHingeIntrusionIn(p.hingeIntrusionIn);
    setRearOffsetIn(p.rearOffsetIn);
    setUnitStyle(p.slideBufferIn >= 0.5 ? "rolling" : "fixed");
  }

  const calc = useMemo(() => {
    const baseboardDeduction = elevatedLegsClearBaseboard
      ? 0
      : baseboardSides * baseboardThicknessIn;
    const glideBuffer = unitStyle === "rolling" ? 0.5 : 0.25;
    const totalWidthDeduction =
      baseboardDeduction + hingeIntrusionIn + glideBuffer;

    const maxNetWidth = Math.max(0, rawWidthIn - totalWidthDeduction);
    const maxNetHeight = Math.max(0, rawHeightIn - 0.5);
    const maxNetDepth = Math.max(0, rawDepthIn - rearOffsetIn - 0.25);

    const interUnitGap = unitStyle === "rolling" ? 0.35 : 0.15;

    const sideBySideOptions = STANDARD_NARROW_WIDTHS.map((std) => {
      const count = Math.floor(
        (maxNetWidth + interUnitGap) / (std.widthIn + interUnitGap)
      );
      if (count < 1) return null;
      const usedWidth = count * std.widthIn + (count - 1) * interUnitGap;
      const spareIn = Math.max(0, maxNetWidth - usedWidth);
      return {
        ...std,
        count,
        usedWidth,
        spareIn,
      };
    })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.spareIn - b.spareIn)
      .slice(0, 4);

    let recommendedType = "Slim Rolling Pull-Out Cart";
    let recommendedCluster = "slim-rolling-pantry-carts";

    if (maxNetWidth < 3.25) {
      recommendedType = "Ultra-Shallow Behind-Door or Magnetic Wall Rack";
      recommendedCluster = "shallow-depth-behind-door-shelving";
    } else if (room === "Laundry Room" && maxNetWidth <= 9.5) {
      recommendedType = "Rust-Proof Laundry Washer–Dryer Pull-Out Cart";
      recommendedCluster = "laundry-washer-dryer-gap-organizers";
    } else if (room === "Under-Sink Cabinet") {
      recommendedType = "L-Shaped Pull-Out Under-Sink Slider";
      recommendedCluster = "pull-out-cabinet-under-sink-organizers";
    } else if (elevatedLegsClearBaseboard) {
      recommendedType = "Elevated-Leg Baseboard-Clearing Slim Rack";
      recommendedCluster = "obstacle-ready-baseboard-hinge-shelves";
    } else if (maxNetDepth <= 7.5) {
      recommendedType = "Ultra-Shallow Behind-Door / Narrow Wall Tower";
      recommendedCluster = "shallow-depth-behind-door-shelving";
    } else if (maxNetWidth >= 11 && room === "Closet") {
      recommendedType = "Narrow Freestanding Closet Tower or Tension Shelf";
      recommendedCluster = "narrow-closet-shelving-towers";
    } else if (maxNetWidth >= 10 && unitStyle === "fixed") {
      recommendedType = "Narrow Freestanding NSF Wire or Adjustable Rack";
      recommendedCluster = "narrow-freestanding-pantry-racks";
    }

    const searchWidthBucket =
      maxNetWidth < 4
        ? "3.5 inch"
        : maxNetWidth < 5
        ? "4 inch"
        : maxNetWidth < 6
        ? "5 inch"
        : maxNetWidth < 8
        ? "6 inch"
        : maxNetWidth < 10
        ? "8 inch"
        : maxNetWidth < 12
        ? "10 inch"
        : `${Math.floor(maxNetWidth)} inch`;

    const dynamicQueryUS = `${searchWidthBucket} narrow ${
      unitStyle === "rolling" ? "rolling pull out cart" : "shelving rack"
    } ${room.toLowerCase()} organizer`;
    const dynamicQueryES = `estanteria estrecha ${Math.round(
      maxNetWidth * 2.54
    )} cm ${unitStyle === "rolling" ? "carrito extraible ruedas" : "organizador"}`;

    return {
      baseboardDeduction,
      glideBuffer,
      totalWidthDeduction,
      maxNetWidth,
      maxNetHeight,
      maxNetDepth,
      sideBySideOptions,
      recommendedType,
      recommendedCluster,
      dynamicQueryUS,
      dynamicQueryES,
    };
  }, [
    rawWidthIn,
    rawHeightIn,
    rawDepthIn,
    baseboardSides,
    baseboardThicknessIn,
    elevatedLegsClearBaseboard,
    hingeIntrusionIn,
    rearOffsetIn,
    unitStyle,
    room,
  ]);

  function displayVal(inches: number): string {
    return Number((inches * factor).toFixed(2)).toString();
  }

  function handleDimChange(
    val: string,
    setter: (v: number) => void
  ) {
    const parsed = parseFloat(val);
    if (Number.isNaN(parsed) || parsed < 0) return;
    setter(unit === "cm" ? parsed / 2.54 : parsed);
  }

  return (
    <section
      id="calculator"
      className="rounded-3xl border border-[#e5e2db] bg-white p-6 shadow-md sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0ede6] pb-5">
        <div>
          <span className="inline-block rounded-full bg-[#e6f3ef] px-3 py-1 text-xs font-semibold text-[#1f6f5b]">
            Free Engineering Clearance Tool
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#0f2744] sm:text-3xl">
            Narrow Gap &amp; Shelf Fit Calculator
          </h2>
          <p className="mt-1 text-sm text-[#4b5563]">
            Enter your raw opening and obstacles (baseboards, hinges, rear vents) to get
            exact maximum outer shelf dimensions and side-by-side capacity.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#d6d3cb] bg-[#faf9f6] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setUnit("in")}
            className={`rounded-md px-3 py-1.5 transition ${
              unit === "in"
                ? "bg-[#0f2744] text-white"
                : "text-[#4b5563] hover:text-[#0f2744]"
            }`}
          >
            Inches (in)
          </button>
          <button
            type="button"
            onClick={() => setUnit("cm")}
            className={`rounded-md px-3 py-1.5 transition ${
              unit === "cm"
                ? "bg-[#0f2744] text-white"
                : "text-[#4b5563] hover:text-[#0f2744]"
            }`}
          >
            Centimeters (cm)
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="mt-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">
          Quick-Load Common Tight Spaces:
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {SPACE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="rounded-lg border border-[#e5e2db] bg-[#faf9f6] px-3 py-1.5 text-xs font-medium text-[#1f2937] transition hover:border-[#c26a19] hover:bg-[#fdf3e7]"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Inputs */}
        <div className="space-y-5 lg:col-span-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                Room / Zone
              </label>
              <select
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#d6d3cb] bg-white px-3 py-2 text-sm text-[#14181f] focus:border-[#0f2744] focus:outline-none"
              >
                <option value="Pantry">Pantry</option>
                <option value="Closet">Closet</option>
                <option value="Laundry Room">Laundry Room</option>
                <option value="Kitchen / Fridge Gap">Kitchen / Fridge Gap</option>
                <option value="Under-Sink Cabinet">Under-Sink Cabinet</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                Shelving Mechanism
              </label>
              <select
                value={unitStyle}
                onChange={(e) =>
                  setUnitStyle(e.target.value as "rolling" | "fixed")
                }
                className="mt-1.5 w-full rounded-lg border border-[#d6d3cb] bg-white px-3 py-2 text-sm text-[#14181f] focus:border-[#0f2744] focus:outline-none"
              >
                <option value="rolling">Rolling / Pull-Out Cart (+0.50 in glide buffer)</option>
                <option value="fixed">Fixed / Freestanding Shelf (+0.25 in plumb buffer)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                Available Width ({unit})
              </label>
              <input
                type="number"
                step="0.25"
                min="2"
                max="120"
                value={displayVal(rawWidthIn)}
                onChange={(e) => handleDimChange(e.target.value, setRawWidthIn)}
                className="mt-1.5 w-full rounded-lg border border-[#d6d3cb] px-3 py-2 text-sm font-semibold text-[#0f2744] focus:border-[#0f2744] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                Available Height ({unit})
              </label>
              <input
                type="number"
                step="0.5"
                min="10"
                max="120"
                value={displayVal(rawHeightIn)}
                onChange={(e) => handleDimChange(e.target.value, setRawHeightIn)}
                className="mt-1.5 w-full rounded-lg border border-[#d6d3cb] px-3 py-2 text-sm font-semibold text-[#0f2744] focus:border-[#0f2744] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                Available Depth ({unit})
              </label>
              <input
                type="number"
                step="0.5"
                min="3"
                max="60"
                value={displayVal(rawDepthIn)}
                onChange={(e) => handleDimChange(e.target.value, setRawDepthIn)}
                className="mt-1.5 w-full rounded-lg border border-[#d6d3cb] px-3 py-2 text-sm font-semibold text-[#0f2744] focus:border-[#0f2744] focus:outline-none"
              />
            </div>
          </div>

          {/* Obstacles */}
          <div className="rounded-2xl border border-[#e5e2db] bg-[#faf9f6] p-4 space-y-3.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#0f2744]">
              Obstacles &amp; Trim Deductions
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#374151]">
                  Baseboard / Quarter-Round Walls
                </label>
                <select
                  value={baseboardSides}
                  onChange={(e) =>
                    setBaseboardSides(Number(e.target.value) as 0 | 1 | 2)
                  }
                  className="mt-1 w-full rounded-lg border border-[#d6d3cb] bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value={0}>No baseboard trim (0 walls)</option>
                  <option value={1}>Baseboard on 1 side wall</option>
                  <option value={2}>Baseboards on both side walls</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#374151]">
                  Trim Thickness Each ({unit})
                </label>
                <input
                  type="number"
                  step="0.125"
                  min="0"
                  max="3"
                  value={displayVal(baseboardThicknessIn)}
                  onChange={(e) =>
                    handleDimChange(e.target.value, setBaseboardThicknessIn)
                  }
                  disabled={baseboardSides === 0}
                  className="mt-1 w-full rounded-lg border border-[#d6d3cb] bg-white px-2.5 py-1.5 text-xs disabled:opacity-50"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#374151]">
              <input
                type="checkbox"
                checked={elevatedLegsClearBaseboard}
                onChange={(e) => setElevatedLegsClearBaseboard(e.target.checked)}
                className="h-4 w-4 rounded border-[#d6d3cb] text-[#0f2744]"
              />
              <span>
                Shelf uses elevated legs taller than baseboard (0 in width penalty)
              </span>
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#374151]">
                  Door Hinge / Swing Intrusion ({unit})
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  max="4"
                  value={displayVal(hingeIntrusionIn)}
                  onChange={(e) =>
                    handleDimChange(e.target.value, setHingeIntrusionIn)
                  }
                  className="mt-1 w-full rounded-lg border border-[#d6d3cb] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#374151]">
                  Rear Hose / Vent / Outlet Offset ({unit})
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  max="8"
                  value={displayVal(rearOffsetIn)}
                  onChange={(e) => handleDimChange(e.target.value, setRearOffsetIn)}
                  className="mt-1 w-full rounded-lg border border-[#d6d3cb] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#0f2744]/15 bg-[#0f2744] p-6 text-white lg:col-span-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#e2a45b]">
              Maximum Outer Shelf Dimensions to Search
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-white/10 p-3.5 text-center">
                <div className="text-[11px] text-[#cbd5e1]">Max Width</div>
                <div className="mt-1 font-display text-2xl font-bold text-white">
                  {fmtIn(calc.maxNetWidth)}&quot;
                </div>
                <div className="text-[11px] text-[#e2a45b]">
                  {toCm(calc.maxNetWidth)} cm
                </div>
              </div>
              <div className="rounded-xl bg-white/10 p-3.5 text-center">
                <div className="text-[11px] text-[#cbd5e1]">Max Height</div>
                <div className="mt-1 font-display text-2xl font-bold text-white">
                  {fmtIn(calc.maxNetHeight)}&quot;
                </div>
                <div className="text-[11px] text-[#e2a45b]">
                  {toCm(calc.maxNetHeight)} cm
                </div>
              </div>
              <div className="rounded-xl bg-white/10 p-3.5 text-center">
                <div className="text-[11px] text-[#cbd5e1]">Max Depth</div>
                <div className="mt-1 font-display text-2xl font-bold text-white">
                  {fmtIn(calc.maxNetDepth)}&quot;
                </div>
                <div className="text-[11px] text-[#e2a45b]">
                  {toCm(calc.maxNetDepth)} cm
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-white/5 px-3.5 py-2.5 text-xs text-[#cbd5e1]">
              Width deductions applied:{" "}
              <strong className="text-white">
                -{fmtIn(calc.totalWidthDeduction)} in
              </strong>{" "}
              (Baseboards -{fmtIn(calc.baseboardDeduction)}&quot;, Hinges -
              {fmtIn(hingeIntrusionIn)}&quot;, Glide/Plumb -{fmtIn(calc.glideBuffer)}
              &quot;).
            </div>

            {/* Side-by-Side Capacity */}
            <div className="mt-5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#e2a45b]">
                How Many Units Fit Side by Side
              </div>
              {calc.sideBySideOptions.length > 0 ? (
                <ul className="mt-2.5 space-y-2 text-xs">
                  {calc.sideBySideOptions.map((opt) => (
                    <li
                      key={opt.widthIn}
                      className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2"
                    >
                      <span>
                        <strong className="text-[#e2a45b]">{opt.count}×</strong>{" "}
                        {opt.label}
                      </span>
                      <span className="text-[11px] text-[#cbd5e1]">
                        {fmtIn(opt.spareIn)}&quot; spare
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-[#fca5a5]">
                  Net width under 3.5 in — consider an over-the-door organizer or
                  magnetic side rack instead of a floor unit.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 border-t border-white/15 pt-4">
            <div className="text-xs text-[#cbd5e1]">Recommended Form Factor:</div>
            <div className="mt-0.5 font-display text-lg font-bold text-white">
              {calc.recommendedType}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <AmazonButton
                queryUS={calc.dynamicQueryUS}
                queryES={calc.dynamicQueryES}
                label="Shop Exact Size on Amazon"
                className="!bg-[#c26a19] hover:!bg-[#a65712]"
                size="sm"
              />
              <Link
                href={`/${calc.recommendedCluster}/`}
                className="text-xs font-semibold text-[#e2a45b] underline underline-offset-2 hover:text-white"
              >
                Browse Matching Guides →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
