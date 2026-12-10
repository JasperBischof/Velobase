import { z } from "zod";
import { fields, geometryFields, type FieldKind } from "./fields.ts";
import { standards } from "./standards.ts";

// Schema for one data file (= one model series). Runs at build time only.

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
  ]);
}

const specsSchema = z
  .object(Object.fromEntries(fields.map((f) => [f.key, specEntrySchema(f.kind)])))
  .strict();

const geometrySizeSchema = z
  .object(Object.fromEntries(geometryFields.map((f) => [f.key, z.number().optional()])))
  .strict();

const sourceSchema = z
  .object({
    type: z.enum(["manufacturer", "measured", "community", "third-party"]),
    label: z.string(),
    url: z.url().optional(),
  })
  .strict();

const variantSchema = z
  .object({
    // Frame level within a generation, e.g. "CFR" / "CF SLX" or "9 Series" (different carbon layup)
    level: z.string().optional(),
    // Frame name if it differs from the generation's (e.g. an aluminium frame in a carbon family)
    frame: z.string().optional(),
    material: z.enum(["carbon", "aluminium", "steel", "titanium"]),
    years: z.array(z.number().int().min(1950).max(2100)).min(1),
    note: z.string().optional(),
    specs: specsSchema,
    // "unknown" until a geometry table has been found
    geometry: z.union([
      z.literal("unknown"),
      z
        .object({
          source: z.string(),
          sizes: z.record(z.string(), geometrySizeSchema),
        })
        .strict(),
    ]),
  })
  .strict();

// A generation is one frame design (e.g. Madone Gen 8). Frame levels and materials of the
// same design are variants, not generations.
const generationSchema = z
  .object({
    name: z.string(),
    frame: z.string().optional(),
    category: z.enum(["road", "gravel"]),
    // false: the name already identifies the frame (e.g. Tarmac SL7), so years stay out of URL and title
    show_years: z.boolean().optional(),
    note: z.string().optional(),
    variants: z.array(variantSchema).min(1),
  })
  .strict();

export const seriesSchema = z
  .object({
    brand: z.string(),
    series: z.string(),
    sources: z.record(z.string(), sourceSchema),
    generations: z.array(generationSchema).min(1),
  })
  .strict()
  .superRefine((data, ctx) => {
    // every referenced source must be declared at the top
    const known = new Set(Object.keys(data.sources));
    const check = (source: string, path: (string | number)[]) => {
      if (!known.has(source)) {
        ctx.addIssue({ code: "custom", message: `unknown source "${source}"`, path });
      }
    };
    data.generations.forEach((gen, g) =>
      gen.variants.forEach((variant, v) => {
        const base = ["generations", g, "variants", v];
        if (variant.geometry !== "unknown") {
          check(variant.geometry.source, [...base, "geometry", "source"]);
        }
        for (const [key, entry] of Object.entries(variant.specs)) {
          if (typeof entry === "object") check(entry.source, [...base, "specs", key, "source"]);
        }
      }),
    );
  });

export type SeriesData = z.infer<typeof seriesSchema>;
