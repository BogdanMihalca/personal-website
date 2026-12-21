import { defineConfig, globalIgnores } from "eslint/config";
import vitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

export default defineConfig([
  ...vitals,
  ...typescript,
  {
    // These prepare code for the React Compiler, which this site does not use.
    // They also flag event handlers and lazy loading that work as intended.
    rules: {
      "react-hooks/immutability": "off",
      "react-hooks/purity": "off",
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/static-components": "off",
    },
  },
  // Build output, and design mockups that are not app code
  globalIgnores([".next/**", "next-env.d.ts", "docs/**", "paprika3d/**"]),
]);
