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

// Landing state until the user types (or chooses to browse everything)
const browsing = ref(false);
const active = computed(() => browsing.value || query.value.trim() !== "");
const results = computed(() => filterEntries(entries, query.value));

// Quick search buttons below the search field: common brands. Terms that find nothing yet
// (brands without data) are hidden and appear on their own once frames are added.
const quickSearches = ["Specialized", "Scott", "Canyon", "Trek", "Orbea", "Rose"];
const quickButtons = quickSearches.filter((term) => filterEntries(entries, term).length > 0);
const isCurrent = (term: string) => query.value.trim().toLowerCase() === term.toLowerCase();
// Clicking the active button again clears the search
const toggleQuick = (term: string) => {
  query.value = isCurrent(term) ? "" : term;
};

// Results grouped by brand, then by series (e.g. Canyon → Aeroad, Endurace), keeping the
// original order (brands and series by file name)
const brands = [...new Set(frames.map((s) => s.brand))];
const groups = computed(() =>
  brands
    .map((brand) => ({
      brand,
      series: frames
        .filter((s) => s.brand === brand)
        .map((series) => ({ series, items: results.value.filter((r) => r.series === series) }))
        .filter((g) => g.items.length > 0),
    }))
    .filter((g) => g.series.length > 0),
);

// "/" jumps to the search field, like on many developer sites
const input = ref<HTMLInputElement>();
const onKey = (e: KeyboardEvent) => {
  if (e.key === "/" && document.activeElement !== input.value) {
    e.preventDefault();
    input.value?.focus();
  }
};
onMounted(() => {
  window.addEventListener("keydown", onKey);
  input.value?.focus();
});
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <main :class="['home', { active }]">
    <div class="hero">
      <div class="collapse" :inert="active">
        <div>
          <h1>Frame specs for maintenance and upgrades.</h1>
          <p class="lead muted">Road and gravel frames, every value with its source.</p>
        </div>
      </div>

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
        <div v-if="quickButtons.length" class="quick" role="group" aria-label="Quick search">
          <button
            v-for="term in quickButtons"
            :key="term"
            type="button"
            :aria-pressed="isCurrent(term)"
            @click="toggleQuick(term)"
          >
            {{ term }}
          </button>
        </div>
      </div>

      <div class="collapse" :inert="active">
        <div>
          <p class="intro muted">
            Look up bottom bracket, axles, brake mount, headset, seatpost and geometry before you
            order parts. Values we couldn't find online or measure ourselves are marked
            <span class="data unknown">unknown</span> instead of guessed.
          </p>
          <p class="intro muted data">
            {{ entries.length }} frames · {{ brands.length }} brands ·
            <button type="button" class="link" @click="browsing = true">browse all</button>
            · press <kbd>/</kbd> to search
          </p>
        </div>
      </div>
    </div>

    <Transition name="fade">
      <div v-if="active" class="results">
        <p class="muted data count">
          <template v-if="query.trim()"
            >{{ results.length }} of {{ entries.length }} frames</template
          >
          <template v-else>All {{ entries.length }} frames</template>
        </p>

        <section v-for="group in groups" :key="group.brand">
          <h2>{{ group.brand }}</h2>
          <section v-for="sub in group.series" :key="sub.series.file" class="series">
            <h3>{{ sub.series.series }}</h3>
            <ul class="frame-list">
              <li v-for="item in sub.items" :key="item.variant.path">
                <RouterLink :to="item.variant.path">
                  {{ item.variant.name }}
                  <span class="data muted">{{ item.variant.label }}</span>
                </RouterLink>
              </li>
            </ul>
          </section>
        </section>

        <p v-if="results.length === 0" class="muted">
          No frame matches “{{ query }}”. Missing a frame? A request form is coming soon.
        </p>
      </div>
    </Transition>
  </main>
</template>

<style scoped>
/* Landing: search sits in the middle of the screen. Once active it slides
   to the top and the headline/intro collapse away. */
.hero {
  padding-top: calc(50vh - 15rem);
  text-align: center;
  transition: padding-top 0.35s ease;
}

.active .hero {
  padding-top: 0;
}

.collapse {
  display: grid;
  grid-template-rows: 1fr;
  opacity: 1;
  transition:
    grid-template-rows 0.35s ease,
    opacity 0.25s ease;
}

.collapse > div {
  overflow: hidden;
}

.active .collapse {
  grid-template-rows: 0fr;
  opacity: 0;
}

h1 {
  font-size: clamp(1.8rem, 5vw, 2.8rem);
  letter-spacing: -0.02em;
  margin: 0 0 0.5rem;
}

.lead {
  margin: 0 0 2rem;
  font-size: 1.1rem;
}

.search input {
  width: 100%;
  padding: 0.9rem 1.1rem;
  font-family: var(--mono);
  font-size: 1.05rem;
  color: var(--fg);
  background: color-mix(in srgb, var(--fg) 3%, transparent);
  border: 1px solid var(--line);
  border-radius: 8px;
  transition: border-color 0.15s ease;
}

.search input:focus {
  outline: none;
  border-color: var(--accent);
}

.quick {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.quick button {
  padding: 0.3rem 0.75rem;
  font-family: var(--mono);
  font-size: 0.8rem;
  color: var(--muted);
  background: none;
  border: 1px solid var(--line);
  border-radius: 999px;
  cursor: pointer;
  transition:
    color 0.15s ease,
    border-color 0.15s ease;
}

.quick button:hover,
.quick button:focus-visible {
  color: var(--fg);
  border-color: var(--accent);
  outline: none;
}

.quick button[aria-pressed="true"] {
  color: var(--accent);
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
}

.intro {
  max-width: 36rem;
  margin: 1.25rem auto 0;
  font-size: 0.95rem;
}

.intro.data {
  margin-top: 0.75rem;
  font-size: 0.8rem;
}

kbd {
  padding: 0 0.35rem;
  border: 1px solid var(--line);
  border-radius: 4px;
  font-family: var(--mono);
}

.link {
  padding: 0;
  font: inherit;
  color: var(--accent);
  background: none;
  border: none;
  cursor: pointer;
}

.link:hover {
  text-decoration: underline;
}

/* Brand headers are the prominent level, series headers the small label below */
.results h2 {
  font-size: 1.15rem;
  text-transform: none;
  letter-spacing: normal;
  color: var(--fg);
}

.series h3 {
  margin: 1.25rem 0 0;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
}

.series .frame-list {
  margin: 0.25rem 0 0;
}

.count {
  margin: 0.75rem 0 0;
  font-size: 0.8rem;
}

.fade-enter-active {
  transition: opacity 0.3s ease 0.1s;
}

.fade-enter-from {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .hero,
  .collapse,
  .fade-enter-active {
    transition: none;
  }
}
</style>
