import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Plugin } from "vite-plus";
import { parse } from "yaml";
import { formatYears, materialLabel } from "../src/data/format.ts";
import { seriesSchema } from "../src/data/schema.ts";
import type { Series } from "../src/data/types.ts";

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

/** Parse and check one data file. Throws with a readable message on errors. */
export function parseSeries(text: string, file: string): Series {
  const result = seriesSchema.safeParse(parse(text));
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid frame data in ${file}:\n${issues}`);
  }
  const data = result.data;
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
  } as Series;
}

/** Load all data files from data/frames. */
export function loadFrames(dir = FRAMES_DIR): Series[] {
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".yaml"))
    .sort();
  const all = files.map((f) => parseSeries(readFileSync(join(dir, f), "utf8"), f));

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
