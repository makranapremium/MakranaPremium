import { FlatCompat } from "@eslint/eslintrc";

// ESLint 9 ignores .eslintrc.json, so the same rules are loaded here
export default new FlatCompat({ baseDirectory: import.meta.dirname }).extends("next/core-web-vitals");
