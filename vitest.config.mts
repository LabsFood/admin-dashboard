import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/* Les calculs et les saisies, sans navigateur. L'horloge est à New York : une date qui
   oublierait l'heure de Paris se voit tout de suite. */
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: { include: ["tests/**/*.test.ts"], env: { TZ: "America/New_York" } },
});
