<script setup lang="ts">
import { useHead } from "@unhead/vue";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import frames from "virtual:frames";
import { filterEntries, searchEntries } from "../data/search.ts";

useHead({ title: "Velobase – frame data for maintenance and upgrades" });

const route = useRoute();
const router = useRouter();

// Search text lives in the URL (?q=…) so results can be linked and survive "back"
const query = ref(typeof route.query.q === "string" ? route.query.q : "");
watch(query, (q) => {
  void router.replace({ query: q.trim() ? { q } : {} });
});

const entries = searchEntries(frames);
const results = computed(() => filterEntries(entries, query.value));

// Results grouped by series again, keeping the original order
const groups = computed(() =>
  frames
    .map((series) => ({ series, items: results.value.filter((r) => r.series === series) }))
    .filter((g) => g.items.length > 0),
);

// "/" jumps to the search field, like on many developer sites
const input = ref<HTMLInputElement>();
const onKey = (e: KeyboardEvent) => {
  if (e.key === "/" && document.activeElement !== input.value) {
    e.preventDefault();
    input.value?.focus();
  }
};
onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <main>
    <div class="search">
      <input
        ref="input"
        v-model="query"
        type="search"
        placeholder="Search frames – brand, model, year …"
        aria-label="Search frames"
        autocomplete="off"
        spellcheck="false"
      />
    </div>

    <h1>Frames</h1>
    <p class="muted">
      Frame data for maintenance and upgrades.
      <span v-if="query.trim()" class="data">{{ results.length }} of {{ entries.length }}</span>
    </p>

    <section v-for="group in groups" :key="group.series.file">
      <h2>{{ group.series.brand }} {{ group.series.series }}</h2>
      <ul class="frame-list">
        <li v-for="item in group.items" :key="item.variant.path">
          <RouterLink :to="item.variant.path">
            {{ item.series.brand }} {{ item.generation.name }}
            <span class="data muted">{{ item.variant.label }}</span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <p v-if="results.length === 0" class="muted">
      No frame matches “{{ query }}”. Missing a frame? A request form is coming soon.
    </p>
  </main>
</template>

<style scoped>
.search {
  margin-bottom: 1.5rem;
}

.search input {
  width: 100%;
  padding: 0.7rem 0.9rem;
  font-family: var(--mono);
  font-size: 1rem;
  color: var(--fg);
  background: transparent;
  border: 1px solid var(--line);
  border-radius: 6px;
}

.search input:focus {
  outline: none;
  border-color: var(--accent);
}
</style>
