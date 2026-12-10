import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vite-plus/test";
import { FRAMES_DIR, loadFrames, parseSeries, slugify } from "./frames.ts";

const sample = readFileSync(join(FRAMES_DIR, "cannondale-supersix-evo.yaml"), "utf8");

describe("frame data", () => {
  test("all data files pass the schema check", () => {
    expect(() => loadFrames()).not.toThrow();
  });

  test("builds page paths from brand, generation, material and years", () => {
    const series = parseSeries(sample, "sample.yaml");
    expect(series.generations[0]!.variants[0]!.label).toBe("Carbon, 2021");
    expect(series.generations[0]!.variants[0]!.path).toBe(
      "/cannondale/supersix-evo-cx-se/carbon-2021",
    );
  });

  test("leaves years out of path and label when show_years is false", () => {
    const versioned = sample.replace("category: gravel", "category: gravel\n    show_years: false");
    const variant = parseSeries(versioned, "sample.yaml").generations[0]!.variants[0]!;
    expect(variant.path).toBe("/cannondale/supersix-evo-cx-se/carbon");
    expect(variant.label).toBe("Carbon");
  });

  test("puts the frame level into path and name", () => {
    const leveled = sample.replace(
      "      - material: carbon",
      "      - level: Hi-Mod\n        material: carbon",
    );
    const variant = parseSeries(leveled, "sample.yaml").generations[0]!.variants[0]!;
    expect(variant.path).toBe("/cannondale/supersix-evo-cx-se/hi-mod-carbon-2021");
    expect(variant.name).toBe("SuperSix EVO CX/SE Hi-Mod");
    expect(variant.label).toBe("Carbon, 2021");
  });

  test("rejects values outside the standard lists", () => {
    const bad = sample.replace("value: pf30-83", "value: pf31");
    expect(() => parseSeries(bad, "bad.yaml")).toThrow(/bottom_bracket/);
  });

  test("rejects references to undeclared sources", () => {
    const bad = sample.replace(
      "chainline: { value: 47.5, source: own }",
      "chainline: { value: 47.5, source: nope }",
    );
    expect(() => parseSeries(bad, "bad.yaml")).toThrow(/unknown source "nope"/);
  });

  test("requires every data point (missing ones must be explicit)", () => {
    const bad = sample.replace(/^\s+chainline:.*\n/m, "");
    expect(() => parseSeries(bad, "bad.yaml")).toThrow(/chainline/);
  });
});

test("slugify", () => {
  expect(slugify("SuperSix EVO SE")).toBe("supersix-evo-se");
  expect(slugify("Émonda SLR")).toBe("emonda-slr");
});
