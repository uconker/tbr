import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// IMPORTANT: replace 'tbr' below with your actual GitHub repo name.
// This must match exactly, including case, or assets will 404 on GitHub Pages.
export default defineConfig({
  plugins: [react()],
  base: "/tbr/",
});
