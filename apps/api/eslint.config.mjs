import tseslint from "typescript-eslint";

const config=tseslint.config(
  ...tseslint.configs.recommended,
  {files:["src/**/*.ts"],rules:{"@typescript-eslint/no-explicit-any":"warn","@typescript-eslint/no-unused-vars":["error",{argsIgnorePattern:"^_",varsIgnorePattern:"^_"}]}}
);
export default config;

