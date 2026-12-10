<script setup lang="ts">
// Self-hosted handwriting font (bundled from npm, no CDN), latin subset only
import "@fontsource/caveat/latin-500.css";
import { useHead } from "@unhead/vue";

useHead({ title: "About | Velobase" });
</script>

<template>
  <main class="prose">
    <h1>About</h1>

    <p>
      Hi, I'm Jasper, a bike enthusiast. Whenever I wanted to upgrade my bike or replace a part, I
      ended up searching for the same details again and again: which bottom bracket, which axle
      standard, which headset bearings, how much tire clearance.
    </p>

    <p>
      My first road bike was a Cannondale SuperSix EVO SE2, so I learned early on how weird
      proprietary frames and parts can be. The information exists somewhere, but it is spread across
      pages of manuals and the deepest corners of websites that may no longer be maintained.
    </p>

    <p>
      Velobase collects these frame details in one place and makes them accessible to everyone.
      Every value shows where it comes from, and anything I couldn't find online or measure myself
      is marked <span class="data unknown">unknown</span> instead of guessed.
    </p>

    <h2>Please keep in mind</h2>
    <p>
      This is a one-person project. Not everything is correct or complete, and there is always an
      open to-do. Check the source of a value before you order parts, and if something is wrong or
      missing, I'd love to hear about it.
    </p>

    <p>Thank you!</p>
    <p class="signature" aria-label="Signed, Jasper">Jasper</p>
  </main>
</template>

<style scoped>
.prose p {
  max-width: 38rem;
}

.signature {
  margin-top: 0.5rem;
  font-family: "Caveat", cursive;
  font-weight: 500;
  font-size: 2.6rem;
  line-height: 1;
  transform: rotate(-4deg);
  transform-origin: left center;
}
</style>
