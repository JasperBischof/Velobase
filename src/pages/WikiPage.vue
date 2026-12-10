<script setup lang="ts">
import { useHead } from "@unhead/vue";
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
</script>

<template>
  <main>
    <h1>Wiki</h1>
    <p class="muted">All standards used on Velobase. Explanations are coming soon.</p>

    <section v-for="list in lists" :id="list" :key="list">
      <h2>{{ listTitles[list] }}</h2>
      <ul class="frame-list">
        <li v-for="s in standards[list]" :id="`${list}-${s.id}`" :key="s.id" class="data">
          {{ s.label }}
        </li>
      </ul>
    </section>
  </main>
</template>
