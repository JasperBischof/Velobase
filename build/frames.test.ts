import { describe, expect, test } from "vite-plus/test";
import { loadFrames, parseFrame, parseGeometryCsv, slugify } from "./frames.ts";

const frame = `
brand: Trek
series: Madone
name: Madone Gen 8
category: road
sources:
  faq: { type: manufacturer, label: Trek FAQ }
  other: { type: third-party, label: Other }
specs:
  bottom_bracket: { value: t47, source: faq }
  seatpost_diameter: n/a
variants:
  - material: carbon
    years: [2024]
  - level: SL
    material: carbon
    years: [2025, 2026]
    specs:
      bottom_bracket: { value: bsa-68, source: faq }
geometry_source: faq
`;
const file = "trek/madone-gen-8.yaml";
const tables: Record<string, string> = {
  "madone-gen-8.geometry.csv": "size,stack,reach\nS,530,378\nM,546,\n",
  "madone-gen-8-sl.geometry.csv": "size,stack\nS,600\n",
};
const readTable = (name: string) => tables[name];
const variants = (text = frame) => parseFrame(text, file, readTable).generation.variants;

describe("frame data", () => {
  test("all data files pass the check", () => {
    expect(() => loadFrames()).not.toThrow();
  });

  test("every source used on a page is declared", () => {
    for (const series of loadFrames()) {
      for (const variant of series.generations.flatMap((g) => g.variants)) {
        const used = Object.values(variant.specs).flatMap((e) =>
          typeof e === "object" ? [e.source] : [],
        );
        if (variant.geometry !== "unknown") used.push(variant.geometry.source);
        for (const id of used)
          expect(series.sources, `${variant.path}: ${id}`).toHaveProperty([id]);
      }
    }
  });
});

describe("frame files", () => {
  test("left-out data points are unknown, specs at the top apply to all variants", () => {
    const [a, b] = variants();
    expect(a!.specs.chainline).toBe("unknown");
    expect(a!.specs.seatpost_diameter).toBe("n/a");
    expect(a!.specs.bottom_bracket).toEqual({ value: "t47", source: "trek/madone-gen-8:faq" });
    expect(b!.specs.bottom_bracket).toEqual({ value: "bsa-68", source: "trek/madone-gen-8:faq" });
    expect(b!.specs.seatpost_diameter).toBe("n/a");
  });

  test("reads geometry from the CSV table", () => {
    expect(variants()[0]!.geometry).toEqual({
      source: "trek/madone-gen-8:faq",
      sizes: { S: { stack: 530, reach: 378 }, M: { stack: 546 } },
    });
  });

  test("a variant can have its own geometry table and source", () => {
    const own = frame.replace(
      "      bottom_bracket: { value: bsa-68, source: faq }",
      "      bottom_bracket: { value: bsa-68, source: faq }\n" +
        "    geometry_source: other\n    geometry_table: madone-gen-8-sl.geometry.csv",
    );
    const [a, b] = variants(own);
    expect(a!.geometry).toMatchObject({ source: "trek/madone-gen-8:faq" });
    expect(b!.geometry).toEqual({
      source: "trek/madone-gen-8:other",
      sizes: { S: { stack: 600 } },
    });
  });

  test("without geometry_source the geometry is unknown", () => {
    expect(variants(frame.replace("geometry_source: faq", ""))[0]!.geometry).toBe("unknown");
  });

  test("rejects unknown sources", () => {
    expect(() => variants(frame.replace("source: faq }", "source: nope }"))).toThrow(
      /unknown source "nope"/,
    );
    expect(() => variants(frame.replace("geometry_source: faq", "geometry_source: nope"))).toThrow(
      /unknown source "nope"/,
    );
  });

  test("values can depend on the drivetrain", () => {
    const text = frame.replace(
      "  seatpost_diameter: n/a",
      '  seatpost_diameter: n/a\n  chainline:\n    by_drivetrain: { "Shimano 2×12": 44.5, "SRAM 2×12": 45 }\n    source: faq',
    );
    expect(variants(text)[0]!.specs.chainline).toEqual({
      by_drivetrain: { "Shimano 2×12": 44.5, "SRAM 2×12": 45 },
      source: "trek/madone-gen-8:faq",
    });
    expect(() => variants(text.replace("44.5", '"wide"'))).toThrow(/chainline/);
  });

  test("rejects values outside the standard lists", () => {
    expect(() => variants(frame.replace("value: t47", "value: t48"))).toThrow(/bottom_bracket/);
  });

  test("rejects misspelled data points", () => {
    expect(() => variants(frame.replace("seatpost_diameter:", "seatpost_diametre:"))).toThrow(
      /seatpost_diametre/,
    );
  });

  test("file name must match brand and frame name", () => {
    expect(() => parseFrame(frame, "trek/madone.yaml", readTable)).toThrow(
      /trek\/madone-gen-8\.yaml/,
    );
  });

  test("a missing geometry table fails", () => {
    expect(() => parseFrame(frame, file)).toThrow(/madone-gen-8\.geometry\.csv is missing/);
  });
});

describe("page paths", () => {
  test("built from brand, frame, material and years", () => {
    const series = loadFrames().find((s) => s.series === "SuperSix EVO")!;
    const variant = series.generations[0]!.variants[0]!;
    expect(variant.label).toBe("Carbon, 2021");
    expect(variant.path).toBe("/cannondale/supersix-evo-cx-se/carbon-2021");
  });

  test("years are left out when show_years is false, the level goes into path and name", () => {
    const madone = loadFrames().find((s) => s.series === "Madone")!;
    expect(madone.generations[1]!.variants[0]!.path).toBe("/trek/madone-gen-8/carbon");
    const aeroad = loadFrames().find((s) => s.series === "Aeroad")!;
    const cfr = aeroad.generations[0]!.variants[0]!;
    expect(cfr.path).toBe("/canyon/aeroad/cfr-carbon-2026-2027");
    expect(cfr.name).toBe("Aeroad CFR");
    expect(cfr.label).toBe("Carbon, 2026–2027");
  });
});

describe("geometry tables", () => {
  test("rejects bad tables", () => {
    expect(() => parseGeometryCsv("size,stak\nS,1\n", "g.csv")).toThrow(/unknown column "stak"/);
    expect(() => parseGeometryCsv("size,stack\nS,abc\n", "g.csv")).toThrow(/line 2.*not a number/);
    expect(() => parseGeometryCsv("size,stack\nS,1\nS,2\n", "g.csv")).toThrow(/appears twice/);
  });
});

test("slugify", () => {
  expect(slugify("SuperSix EVO SE")).toBe("supersix-evo-se");
  expect(slugify("Émonda SLR")).toBe("emonda-slr");
});
