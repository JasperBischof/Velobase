// Shape of the frame data as the website receives it (after the build-time
// check). Kept free of zod so nothing of the schema ends up in the browser.

/** Missing items are unknown. */
export interface Mounts {
  bottle_cages?: number;
  fender?: boolean;
  rack?: boolean;
  top_tube_bag?: boolean;
}

export type SpecValue = number | string | Mounts;

export type SpecEntry =
  | "unknown"
  | "n/a"
  | { value: SpecValue; source: string; note?: string }
  | { by_size: Record<string, SpecValue>; source: string; note?: string }
  /** e.g. chainline: { "Shimano 2×12": 44.5, "SRAM 2×12": 45 }, shown in this order */
  | { by_drivetrain: Record<string, SpecValue>; source: string; note?: string };

export interface Source {
  type: "manufacturer" | "measured" | "community" | "third-party" | "assumed";
  label: string;
  url?: string;
}

export interface Variant {
  slug: string;
  path: string;
  /** Generation name plus level, e.g. "Aeroad CFR" */
  name: string;
  level?: string;
  frame?: string;
  /** e.g. "Carbon, 2021", or just "Carbon" when the generation hides years */
  label: string;
  material: "carbon" | "aluminium" | "steel" | "titanium";
  years: number[];
  note?: string;
  specs: Record<string, SpecEntry>;
  geometry:
    | "unknown"
    | {
        source: string;
        sizes: Record<string, Record<string, number | undefined>>;
      };
}

export interface Generation {
  slug: string;
  name: string;
  frame?: string;
  category: "road" | "gravel";
  show_years?: boolean;
  note?: string;
  variants: Variant[];
}

export interface Series {
  brand: string;
  brandSlug: string;
  series: string;
  file: string;
  sources: Record<string, Source>;
  generations: Generation[];
}
