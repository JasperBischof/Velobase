import { describe, expect, test } from "vite-plus/test";
import { filterEntries, searchEntries } from "../src/data/search.ts";
import { loadFrames } from "./frames.ts";

const entries = searchEntries(loadFrames());
const names = (query: string) =>
  filterEntries(entries, query).map((e) => `${e.series.brand} ${e.generation.name}`);

describe("frame search", () => {
  test("empty query shows everything", () => {
    expect(filterEntries(entries, "  ")).toHaveLength(entries.length);
  });

  test("ignores case and accents", () => {
    expect(names("EMONDA")).toEqual(["Trek Émonda"]);
  });

  test("all words must match", () => {
    expect(names("trek gen 8")).toEqual(["Trek Madone Gen 8"]);
  });

  test("finds by model year and frame name", () => {
    expect(names("2021")).toContain("Cannondale SuperSix EVO CX/SE");
    expect(names("supersix cx")).toEqual(["Cannondale SuperSix EVO CX/SE"]);
  });

  test("no match gives an empty list", () => {
    expect(names("colnago")).toEqual([]);
  });
});
