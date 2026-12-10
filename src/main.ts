import { ViteSSG } from "vite-ssg";
import "./style.css";
import App from "./App.vue";
import { routes } from "./routes";

// vite-ssg renders every route to static HTML at build time
export const createApp = ViteSSG(App, { routes, base: import.meta.env.BASE_URL });
