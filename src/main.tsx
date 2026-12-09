import { ViteReactSSG } from "vite-react-ssg";
import { routes } from "./App";
// Outfit autoalojada (variable, 100-900, font-display: swap): sin peticiones a Google Fonts.
import "@fontsource-variable/outfit/wght.css";
import "./index.css";

export const createRoot = ViteReactSSG({ routes, basename: "/" });
