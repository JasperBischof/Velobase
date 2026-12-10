import type { Generation, Series, Variant } from "./types.ts";

export interface SearchEntry {
  series: Series;
  generation: Generation;
  variant: Variant;
  searchText: string;
}

/** Lowercase and strip accents, so "emonda" finds "Émonda". */
export const normalize = (text: string) =>
  text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();

/** One entry per frame page, with all the text it can be found by. */
export function searchEntries(frames: Series[]): SearchEntry[] {
  const entries: SearchEntry[] = [];
  for (const series of frames) {
    for (const generation of series.generations) {
      for (const variant of generation.variants) {
        const words = [
          series.brand,
          series.series,
          generation.name,
          variant.level ?? "",
          variant.frame ?? generation.frame ?? "",
          generation.category,
          variant.material,
          ...variant.years,
        ];
        entries.push({ series, generation, variant, searchText: normalize(words.join(" ")) });
      }
    }
  }
  return entries;
}

/** Every word of the query must match somewhere ("trek gen 8"). */
export function filterEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return entries.filter((e) => words.every((w) => e.searchText.includes(w)));
}
