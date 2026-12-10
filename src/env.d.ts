declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, unknown>;
  export default component;
}

declare module "virtual:frames" {
  import type { Series } from "./data/types.ts";
  const frames: Series[];
  export default frames;
}
