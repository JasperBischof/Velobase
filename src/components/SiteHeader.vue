<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
// "Frames" covers the frame list and every frame page
const inWiki = computed(() => route.path.startsWith("/wiki"));
</script>

<template>
  <header class="site-header">
    <div class="inner">
      <RouterLink to="/" class="logo">Velobase</RouterLink>
      <nav>
        <RouterLink to="/" :class="{ active: !inWiki }">Frames</RouterLink>
        <RouterLink to="/wiki" :class="{ active: inWiki }">Wiki</RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  border-bottom: 1px solid var(--line);
  background: var(--bg);
  position: sticky;
  top: 0;
  z-index: 10;
}

.inner {
  max-width: 52rem;
  margin: 0 auto;
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  font-family: var(--mono);
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--fg);
  letter-spacing: -0.02em;
}

nav {
  display: flex;
  gap: 1.25rem;
  font-family: var(--mono);
  font-size: 0.9rem;
}

nav a {
  color: var(--muted);
}

nav a.active {
  color: var(--fg);
  text-decoration: underline;
  text-underline-offset: 0.3em;
}

a:hover {
  color: var(--accent);
  text-decoration: none;
}
</style>
