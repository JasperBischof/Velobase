import vue from "@vitejs/plugin-vue";
import { defineConfig, lazyPlugins } from "vite-plus";
import { framePaths, framesPlugin } from "./build/frames.ts";

// https://vite.dev/config/
export default defineConfig({
  // Served from https://jasperbischof.github.io/Velobase/
  base: "/Velobase/",
  define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
  plugins: lazyPlugins(() => [vue(), framesPlugin()]),
  ssgOptions: {
    // pre-render one page per frame variant from the data files
    includedRoutes: (paths: string[]) => [
      ...paths.filter((p) => !p.includes(":")),
      ...framePaths(),
    ],
  },
});
