import type { Field } from "./fields.ts";
import { standardLabel } from "./standards.ts";
import type { Mounts, SpecValue } from "./types.ts";

function formatMounts(m: Mounts): string {
  const parts: string[] = [];
  if (m.bottle_cages > 0) parts.push(`${m.bottle_cages}× bottle cage`);
  if (m.fender) parts.push("fender");
  if (m.rack) parts.push("rack");
  if (m.top_tube_bag) parts.push("top tube bag");
  return parts.length ? parts.join(", ") : "none";
}

export function formatValue(field: Field, value: SpecValue): string {
  const { kind } = field;
  if (typeof value === "object") return formatMounts(value);
  switch (kind.type) {
    case "mm":
      return `${value} mm`;
    case "teeth":
      return `${value}T`;
    case "standard":
      return standardLabel(kind.list, String(value));
    default:
      return String(value);
  }
}

export const materialLabel: Record<string, string> = {
  carbon: "Carbon",
  aluminium: "Aluminium",
  steel: "Steel",
  titanium: "Titanium",
};

export const sourceTypeLabel: Record<string, string> = {
  manufacturer: "Manufacturer",
  measured: "Measured",
  community: "Community",
  "third-party": "Third party",
};

export function formatYears(years: number[]): string {
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? `${min}` : `${min}–${max}`;
}

/** Sort sizes numerically if possible ("51" < "54"), else keep given order (S, M, L). */
export function sortSizes(sizes: string[]): string[] {
  return sizes.every((s) => !Number.isNaN(Number(s)))
    ? [...sizes].sort((a, b) => Number(a) - Number(b))
    : sizes;
}
