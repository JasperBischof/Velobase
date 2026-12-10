<script setup lang="ts">
import { useHead } from "@unhead/vue";
import { computed, ref } from "vue";
import { normalize } from "../data/search.ts";
import { standards, type StandardList } from "../data/standards.ts";

useHead({ title: "Wiki – bike standards explained | Velobase" });

const listTitles: Record<StandardList, string> = {
  bottom_bracket: "Bottom bracket",
  axle: "Axles",
  rear_offset: "Rear offset",
  brake_mount: "Brake mounts",
  steerer: "Steerer",
  headset: "Headset (S.H.I.S.)",
  seatpost_shape: "Seatpost shape",
  derailleur_hanger: "Derailleur hanger",
  front_derailleur_mount: "Front derailleur mount",
  cable_routing: "Cable routing",
};

const lists = Object.keys(standards) as StandardList[];
const total = lists.reduce((n, list) => n + standards[list].length, 0);

// Every word must appear in the standard's label, id or list title
const query = ref("");
const sections = computed(() => {
  const words = normalize(query.value).split(/\s+/).filter(Boolean);
  return lists
    .map((list) => ({
      list,
      items: standards[list].filter((s) => {
        const text = normalize(`${s.label} ${s.id} ${listTitles[list]}`);
        return words.every((w) => text.includes(w));
      }),
    }))
    .filter((section) => section.items.length > 0);
});
const matches = computed(() => sections.value.reduce((n, s) => n + s.items.length, 0));
</script>

<template>
  <main>
    <h1>Wiki</h1>
    <p class="muted">All standards used on Velobase. Explanations are coming soon.</p>

    <div class="search">
      <input
        v-model="query"
        type="search"
        placeholder="Search standards – e.g. T47, ZS44, flat mount …"
        aria-label="Search standards"
        autocomplete="off"
        spellcheck="false"
      />
      <span v-if="query.trim()" class="data muted count">{{ matches }} of {{ total }}</span>
    </div>

    <section v-for="{ list, items } in sections" :id="list" :key="list">
      <h2>{{ listTitles[list] }}</h2>
      <ul class="frame-list">
        <li v-for="s in items" :id="`${list}-${s.id}`" :key="s.id" class="data">
          {{ s.label }}
        </li>
      </ul>
    </section>

    <p v-if="matches === 0" class="muted">No standard matches “{{ query }}”.</p>
  </main>
</template>

<style scoped>
/* Stays visible below the sticky site header while scrolling the list */
.search {
  position: sticky;
  top: var(--header-h);
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
  padding: 0.75rem 0;
  background: var(--bg);
  border-bottom: 1px solid var(--line);
}

.search input {
  flex: 1;
  padding: 0.5rem 0.7rem;
  font-family: var(--mono);
  font-size: 0.95rem;
  color: var(--fg);
  background: transparent;
  border: 1px solid var(--line);
  border-radius: 6px;
}

.search input:focus {
  outline: none;
  border-color: var(--accent);
}

.count {
  white-space: nowrap;
  font-size: 0.8rem;
}
</style>
