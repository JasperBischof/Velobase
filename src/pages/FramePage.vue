<script setup lang="ts">
import { useHead } from "@unhead/vue";
import { computed } from "vue";
import { useRoute } from "vue-router";
import frames from "virtual:frames";
import { fieldGroups, geometryFields } from "../data/fields.ts";
import { formatValue, formatYears, sortSizes, sourceTypeLabel } from "../data/format.ts";

const route = useRoute();

const found = computed(() => {
  for (const series of frames) {
    for (const generation of series.generations) {
      for (const variant of generation.variants) {
        if (variant.path === route.path.replace(/\/$/, "")) {
          return { series, generation, variant };
        }
      }
    }
  }
  return undefined;
});

const title = computed(() => {
  if (!found.value) return "Frame not found";
  const { series, variant } = found.value;
  return `${series.brand} ${variant.name} (${variant.label})`;
});

// Footnote numbers for the sources, in order of first use on the page.
const usedSources = computed(() => {
  if (!found.value) return [];
  const { variant } = found.value;
  const ids: string[] = [];
  const add = (id: string) => ids.includes(id) || ids.push(id);
  for (const group of fieldGroups) {
    for (const field of group.fields) {
      const entry = variant.specs[field.key];
      if (typeof entry === "object") add(entry.source);
    }
  }
  if (variant.geometry !== "unknown") add(variant.geometry.source);
  return ids;
});

const formatGeometry = (value: number | undefined, unit: string) =>
  value === undefined
    ? "–"
    : unit === "°"
      ? `${Number.isInteger(value) ? value.toFixed(1) : value}°`
      : `${value}`;

const sourceNumber = (id: string) => usedSources.value.indexOf(id) + 1;

const geometry = computed(() => {
  const g = found.value?.variant.geometry;
  return g && g !== "unknown" ? g : undefined;
});

const sizes = computed(() => (geometry.value ? sortSizes(Object.keys(geometry.value.sizes)) : []));

useHead({
  title: () => `${title.value} – frame specs | Velobase`,
  meta: [
    {
      name: "description",
      content: () =>
        `${title.value}: bottom bracket, axles, brake mount, headset, seatpost, tire clearance and geometry.`,
    },
  ],
});
</script>

<template>
  <main v-if="found" class="frame">
    <p class="crumbs"><RouterLink to="/">Frames</RouterLink> / {{ found.series.brand }}</p>
    <h1>{{ title }}</h1>
    <p class="meta">
      <template v-if="found.variant.frame ?? found.generation.frame">
        Frame: <span class="data">{{ found.variant.frame ?? found.generation.frame }}</span> ·
      </template>
      {{ found.generation.category }} · Model years:
      <span class="data">{{ formatYears(found.variant.years) }}</span>
    </p>
    <p v-if="found.generation.note" class="note">{{ found.generation.note }}</p>
    <p v-if="found.variant.note" class="note">{{ found.variant.note }}</p>

    <section v-for="group in fieldGroups" :key="group.title">
      <h2>{{ group.title }}</h2>
      <dl class="specs">
        <div v-for="field in group.fields" :key="field.key" class="row">
          <dt>{{ field.label }}</dt>
          <dd>
            <template v-for="entry in [found.variant.specs[field.key]]" :key="field.key">
              <span v-if="entry === 'unknown'" class="data unknown">unknown</span>
              <span v-else-if="entry === 'n/a'" class="data muted">n/a</span>
              <template v-else-if="entry">
                <span v-if="'value' in entry" class="data">{{
                  formatValue(field, entry.value)
                }}</span>
                <span v-else-if="'by_drivetrain' in entry" class="data">
                  <span v-for="(v, drivetrain) in entry.by_drivetrain" :key="drivetrain">
                    {{ drivetrain }}: {{ formatValue(field, v) }}<br />
                  </span>
                </span>
                <span v-else class="data">
                  <span v-for="size in sortSizes(Object.keys(entry.by_size))" :key="size">
                    {{ size }}: {{ formatValue(field, entry.by_size[size]!) }}<br />
                  </span>
                </span>
                <a
                  class="ref"
                  :href="`#source-${sourceNumber(entry.source)}`"
                  :title="found.series.sources[entry.source]?.label"
                  >[{{ sourceNumber(entry.source) }}]</a
                >
                <span v-if="entry.note" class="note">{{ entry.note }}</span>
              </template>
            </template>
          </dd>
        </div>
      </dl>
    </section>

    <section>
      <h2>
        Geometry
        <a v-if="geometry" class="ref" :href="`#source-${sourceNumber(geometry.source)}`"
          >[{{ sourceNumber(geometry.source) }}]</a
        >
      </h2>
      <p v-if="!geometry"><span class="data unknown">unknown</span></p>
      <div v-else class="table-scroll">
        <table class="geometry">
          <thead>
            <tr>
              <th>Size</th>
              <th v-for="size in sizes" :key="size" class="data">{{ size }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="g in geometryFields" :key="g.key">
              <th>{{ g.label }}</th>
              <td v-for="size in sizes" :key="size" class="data">
                {{ formatGeometry(geometry.sizes[size]?.[g.key], g.unit) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="geometry" class="muted">Lengths in mm.</p>
    </section>

    <section>
      <h2>Sources</h2>
      <ol v-if="usedSources.length" class="sources">
        <li v-for="(id, i) in usedSources" :id="`source-${i + 1}`" :key="id">
          <span class="data">{{ sourceTypeLabel[found.series.sources[id]!.type] }}</span> –
          <a
            v-if="found.series.sources[id]!.url"
            :href="found.series.sources[id]!.url"
            target="_blank"
            rel="noopener noreferrer"
            >{{ found.series.sources[id]!.label }} ↗</a
          >
          <span v-else>{{ found.series.sources[id]!.label }}</span>
        </li>
      </ol>
      <p class="muted">
        Values marked <span class="data unknown">unknown</span> are still missing. Know one? A
        submission form is coming soon.
      </p>
    </section>
  </main>

  <main v-else>
    <h1>Frame not found</h1>
    <p><RouterLink to="/">Back to all frames</RouterLink></p>
  </main>
</template>
