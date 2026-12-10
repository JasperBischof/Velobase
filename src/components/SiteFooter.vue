<script setup lang="ts">
// Fixed at build time, so pre-rendered HTML and the hydrated page always agree
const year = __BUILD_YEAR__;
</script>

<template>
  <footer class="site-footer">
    <div class="inner">
      <span>© {{ year }} Jasper Bischof · Velobase</span>
      <span>Brand and model names are trademarks of their respective owners.</span>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: auto;
  border-top: 1px solid var(--line);
  font-family: var(--mono);
  font-size: 0.8rem;
  color: var(--muted);
}

.inner {
  padding: 1rem clamp(1rem, 3vw, 2rem);
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  justify-content: space-between;
}

@media (max-width: 36rem) {
  .inner {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}
</style>
