<script setup lang="ts">
import { useHead } from "@unhead/vue";
import frames from "virtual:frames";
import { formatYears, materialLabel } from "../data/format.ts";

useHead({ title: "Velobase – frame data for maintenance and upgrades" });
</script>

<template>
  <main>
    <h1>Velobase</h1>
    <p>Frame data for maintenance and upgrades.</p>

    <section v-for="series in frames" :key="series.file">
      <h2>{{ series.brand }} {{ series.series }}</h2>
      <ul class="frame-list">
        <template v-for="generation in series.generations" :key="generation.slug">
          <li v-for="variant in generation.variants" :key="variant.path">
            <RouterLink :to="variant.path">
              {{ series.brand }} {{ generation.name }}
              <span class="data muted">
                {{ materialLabel[variant.material] }} · {{ formatYears(variant.years) }}
              </span>
            </RouterLink>
          </li>
        </template>
      </ul>
    </section>
  </main>
</template>
