import { z } from "zod";
import { fields, type FieldKind } from "./fields.ts";
import { standards } from "./standards.ts";

// Schema for one frame file (= one generation, e.g. data/frames/trek/madone-gen-8.yaml).
// Runs at build time only.

// Leave out an item if the sources don't say; it is then shown as unknown.
const mountsSchema = z
  .object({
    bottle_cages: z.number().int().min(0).optional(),
    fender: z.boolean().optional(),
    rack: z.boolean().optional(),
    top_tube_bag: z.boolean().optional(),
  })
  .strict();

function kindSchema(kind: FieldKind): z.ZodType {
  switch (kind.type) {
    case "mm":
      return z.number().nonnegative();
    case "teeth":
      return z.number().int().positive();
    case "text":
      return z.string().min(1);
    case "mounts":
      return mountsSchema;
    case "standard": {
      const ids: string[] = standards[kind.list].map((s) => s.id);
      return z.string().refine((v) => ids.includes(v), {
        message: `must be one of: ${ids.join(", ")}`,
      });
    }
  }
}

const meta = { source: z.string(), note: z.string().optional() };

function specEntrySchema(kind: FieldKind) {
  const value = kindSchema(kind);
  return z.union([
    z.literal("unknown"),
    z.literal("n/a"),
    z.object({ value, ...meta }).strict(),
    z.object({ by_size: z.record(z.string(), value), ...meta }).strict(),
    // values that depend on the drivetrain, e.g. chainline for Shimano and SRAM
    z.object({ by_drivetrain: z.record(z.string(), value), ...meta }).strict(),
  ]);
}

const sourceSchema = z
  .object({
    type: z.enum(["manufacturer", "measured", "community", "third-party", "assumed"]),
    label: z.string(),
    url: z.url().optional(),
  })
  .strict();

const variantBase = {
  // Frame level within a generation, e.g. "CFR" / "CF SLX" or "9 Series" (different carbon layup)
  level: z.string().optional(),
  // Frame name if it differs from the generation's (e.g. an aluminium frame in a carbon family)
  frame: z.string().optional(),
  material: z.enum(["carbon", "aluminium", "steel", "titanium"]),
  years: z.array(z.number().int().min(1950).max(2100)).min(1),
  note: z.string().optional(),
};

const generationBase = {
  name: z.string(),
  frame: z.string().optional(),
  category: z.enum(["road", "gravel"]),
  // false: the name already identifies the frame (e.g. Tarmac SL7), so years stay out of URL and title
  show_years: z.boolean().optional(),
  note: z.string().optional(),
};

// Data points that are left out are unknown. Specs at the top apply to every variant;
// a variant only lists what differs.

const partialSpecsSchema = z
  .object(Object.fromEntries(fields.map((f) => [f.key, specEntrySchema(f.kind).optional()])))
  .strict();

// Geometry is a CSV table next to the frame file, <name>.geometry.csv by default.
const geometryRef = {
  geometry_source: z.string().optional(),
  // other table file in the same folder, if a variant has its own geometry
  geometry_table: z
    .string()
    .regex(/^[a-z0-9.-]+\.geometry\.csv$/, "must be a file name ending in .geometry.csv")
    .optional(),
};

const frameVariantSchema = z
  .object({ ...variantBase, specs: partialSpecsSchema.optional(), ...geometryRef })
  .strict();

export const frameSchema = z
  .object({
    brand: z.string(),
    series: z.string(),
    ...generationBase,
    sources: z.record(z.string(), sourceSchema).default({}),
    specs: partialSpecsSchema.optional(),
    variants: z.array(frameVariantSchema).min(1),
    ...geometryRef,
  })
  .strict()
  .superRefine((data, ctx) => {
    const known = new Set(Object.keys(data.sources));
    const check = (source: string, path: (string | number)[]) => {
      if (!known.has(source)) {
        ctx.addIssue({ code: "custom", message: `unknown source "${source}"`, path });
      }
    };
    const checkSpecs = (specs: Record<string, unknown> | undefined, path: (string | number)[]) => {
      for (const [key, entry] of Object.entries(specs ?? {})) {
        if (entry && typeof entry === "object" && "source" in entry) {
          check(entry.source as string, [...path, key, "source"]);
        }
      }
    };
    checkSpecs(data.specs, ["specs"]);
    if (data.geometry_source) check(data.geometry_source, ["geometry_source"]);
    data.variants.forEach((v, i) => {
      checkSpecs(v.specs, ["variants", i, "specs"]);
      if (v.geometry_source) check(v.geometry_source, ["variants", i, "geometry_source"]);
    });
  });

export type FrameData = z.infer<typeof frameSchema>;
