import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Plugin } from "vite-plus";
import { parse } from "yaml";
import { fields, geometryFields } from "../src/data/fields.ts";
import { formatYears, materialLabel } from "../src/data/format.ts";
import { frameSchema } from "../src/data/schema.ts";
import type { Generation, Series, SpecEntry, Variant } from "../src/data/types.ts";

// Frame data: one folder per brand, one YAML file per frame (= generation), e.g.
// data/frames/trek/madone-gen-8.yaml, with its geometry table in madone-gen-8.geometry.csv.
export const FRAMES_DIR = resolve(import.meta.dirname, "../data/frames");

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function yearsSlug(years: number[]): string {
  const min = Math.min(...years);
  const max = Math.max(...years);
  return min === max ? `${min}` : `${min}-${max}`;
}

/** A variant before slugs, names and paths are added. */
type VariantData = Omit<Variant, "slug" | "path" | "name" | "label">;
type GenerationData = Omit<Generation, "slug" | "variants"> & { variants: VariantData[] };
type SeriesData = Omit<Series, "brandSlug" | "file" | "generations"> & {
  generations: GenerationData[];
};

/** Adds slugs, names, labels and page paths. */
function enrichSeries(data: SeriesData, file: string): Series {
  const brandSlug = slugify(data.brand);
  return {
    ...data,
    brandSlug,
    file,
    generations: data.generations.map((gen) => {
      const slug = slugify(gen.name);
      return {
        ...gen,
        slug,
        variants: gen.variants.map((v) => {
          const showYears = gen.show_years !== false;
          const variantSlug = [
            v.level && slugify(v.level),
            v.material,
            showYears && yearsSlug(v.years),
          ]
            .filter(Boolean)
            .join("-");
          const label = showYears
            ? `${materialLabel[v.material]}, ${formatYears(v.years)}`
            : materialLabel[v.material];
          return {
            ...v,
            slug: variantSlug,
            name: v.level ? `${gen.name} ${v.level}` : gen.name,
            label,
            path: `/${brandSlug}/${slug}/${variantSlug}`,
          };
        }),
      };
    }),
  };
}

/** Parse a geometry table: a "size" column, then one column per measurement. Empty = missing. */
export function parseGeometryCsv(
  text: string,
  file: string,
): Record<string, Record<string, number>> {
  const fail = (line: number, message: string): never => {
    throw new Error(`Invalid geometry in ${file}, line ${line}: ${message}`);
  };
  const rows = text
    .split(/\r?\n/)
    .map((line, i) => ({ line: i + 1, cells: line.split(",").map((c) => c.trim()) }))
    .filter((r) => r.cells.some(Boolean));
  const [header, ...body] = rows;
  if (!header || header.cells[0] !== "size") return fail(1, 'first column must be "size"');
  const keys = header.cells.slice(1);
  const known = geometryFields.map((f) => f.key);
  for (const key of keys) {
    if (!known.includes(key)) fail(1, `unknown column "${key}" (allowed: ${known.join(", ")})`);
  }
  if (body.length === 0) fail(2, "no sizes");
  const sizes: Record<string, Record<string, number>> = {};
  for (const { line, cells } of body) {
    const [size, ...values] = cells;
    if (!size) return fail(line, "size is missing");
    if (sizes[size]) fail(line, `size "${size}" appears twice`);
    if (values.length > keys.length) fail(line, "more values than columns");
    const row: Record<string, number> = {};
    values.forEach((cell, i) => {
      if (cell === "") return;
      const n = Number(cell);
      if (!Number.isFinite(n)) fail(line, `${keys[i]} "${cell}" is not a number`);
      row[keys[i]!] = n;
    });
    sizes[size] = row;
  }
  return sizes;
}

/** One frame file, as a generation of its series. */
export interface FrameFile {
  brand: string;
  series: string;
  sources: Series["sources"];
  generation: GenerationData;
  /** geometry table files the frame uses */
  tables: string[];
}

/**
 * Parse and check one frame file, e.g. "trek/madone-gen-8.yaml". `readTable` returns the
 * content of a geometry table in the same folder, or undefined if there is none.
 */
export function parseFrame(
  text: string,
  file: string,
  readTable: (name: string) => string | undefined = () => undefined,
): FrameFile {
  const result = frameSchema.safeParse(parse(text));
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid frame data in ${file}:\n${issues}`);
  }
  const data = result.data;
  const fail = (message: string): never => {
    throw new Error(`Invalid frame data in ${file}: ${message}`);
  };

  // File and folder names follow the data, so a frame is easy to find
  const expected = `${slugify(data.brand)}/${slugify(data.name)}.yaml`;
  if (file !== expected) fail(`file must be named ${expected}`);

  // Source ids only need to be unique within one file
  const prefix = file.replace(/\.yaml$/, "");
  const folder = file.slice(0, file.indexOf("/") + 1);
  const sources = Object.fromEntries(
    Object.entries(data.sources).map(([id, source]) => [`${prefix}:${id}`, source]),
  );

  const tables = new Set<string>();
  const geometry = (v: (typeof data.variants)[number], i: number): VariantData["geometry"] => {
    const source = v.geometry_source ?? data.geometry_source;
    const table = v.geometry_table ?? data.geometry_table ?? `${slugify(data.name)}.geometry.csv`;
    if (!source) {
      if (v.geometry_table ?? data.geometry_table) fail(`variant ${i + 1} needs a geometry_source`);
      return "unknown";
    }
    const csv = readTable(table) ?? fail(`geometry table ${folder}${table} is missing`);
    tables.add(table);
    return { source: `${prefix}:${source}`, sizes: parseGeometryCsv(csv, `${folder}${table}`) };
  };

  // The schema has checked the values; zod only types them loosely
  type Specs = Partial<Record<string, SpecEntry>>;
  const shared = (data.specs ?? {}) as Specs;
  const specs = (own: Specs = {}): Record<string, SpecEntry> =>
    Object.fromEntries(
      fields.map((f) => {
        const entry = own[f.key] ?? shared[f.key] ?? "unknown";
        return [
          f.key,
          typeof entry === "object" ? { ...entry, source: `${prefix}:${entry.source}` } : entry,
        ];
      }),
    );

  const { brand, series, sources: _sources, specs: _specs, variants, ...rest } = data;
  const { geometry_source: _gs, geometry_table: _gt, ...gen } = rest;
  const generation: GenerationData = {
    ...gen,
    variants: variants.map((v, i) => {
      const { specs: own, geometry_source: _vgs, geometry_table: _vgt, ...variant } = v;
      return {
        ...variant,
        specs: specs(own as Specs),
        geometry: geometry(v, i),
      };
    }),
  };
  return { brand, series, sources, generation, tables: [...tables] };
}

/** Load all frame files. Frames of the same series become one series, in file name order. */
export function loadFrames(dir = FRAMES_DIR): Series[] {
  const grouped = new Map<string, SeriesData & { file: string }>();
  const folders = readdirSync(dir, { withFileTypes: true });
  const stray = folders.filter((e) => e.isFile() && !e.name.startsWith("."));
  if (stray.length) {
    throw new Error(`Files must be in a brand folder: ${stray.map((e) => e.name).join(", ")}`);
  }

  for (const folder of folders.filter((e) => e.isDirectory()).map((e) => e.name)) {
    const files = readdirSync(join(dir, folder)).sort();
    const unused = new Set(files.filter((f) => f.endsWith(".geometry.csv")));
    const readTable = (name: string) => {
      const path = join(dir, folder, name);
      return existsSync(path) ? readFileSync(path, "utf8") : undefined;
    };

    for (const name of files.filter((f) => f.endsWith(".yaml"))) {
      const file = `${folder}/${name}`;
      const frame = parseFrame(readFileSync(join(dir, file), "utf8"), file, readTable);
      for (const table of frame.tables) unused.delete(table);

      const key = `${folder}-${slugify(frame.series)}`;
      const series = grouped.get(key) ?? {
        brand: frame.brand,
        series: frame.series,
        file: `${folder}/${slugify(frame.series)}`,
        sources: {},
        generations: [],
      };
      if (series.series !== frame.series) {
        throw new Error(`${file}: series "${frame.series}" vs. "${series.series}" in other files`);
      }
      Object.assign(series.sources, frame.sources);
      series.generations.push(frame.generation);
      grouped.set(key, series);
    }

    for (const table of unused) {
      throw new Error(`${folder}/${table} is not used: no frame has a geometry_source for it`);
    }
  }

  const all = [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, { file, ...data }]) => enrichSeries(data, file));

  const paths = new Set<string>();
  for (const v of all.flatMap((s) => s.generations.flatMap((g) => g.variants))) {
    if (paths.has(v.path)) throw new Error(`Duplicate frame page: ${v.path}`);
    paths.add(v.path);
  }
  return all;
}

export function framePaths(): string[] {
  return loadFrames().flatMap((s) => s.generations.flatMap((g) => g.variants.map((v) => v.path)));
}

const VIRTUAL_ID = "virtual:frames";
const RESOLVED_ID = "\0" + VIRTUAL_ID;

/** Exposes the checked data as `import frames from "virtual:frames"`. */
export function framesPlugin(): Plugin {
  return {
    name: "velobase-frames",
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
    },
    load(id) {
      if (id !== RESOLVED_ID) return;
      return `export default ${JSON.stringify(loadFrames())};`;
    },
    configureServer(server) {
      server.watcher.add(FRAMES_DIR);
      server.watcher.on("all", (_event, file) => {
        if (!file.startsWith(FRAMES_DIR)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      });
    },
  };
}
