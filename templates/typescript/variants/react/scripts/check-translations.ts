import { readFileSync } from "node:fs";
import { lintCatalogs } from "./catalog-rules.ts";

const catalogs = Object.fromEntries(["en", "es", "pt-BR"].map((locale) => {
  const content = readFileSync(new URL(`../translations/${locale}.json`, import.meta.url), "utf8");
  return [locale, JSON.parse(content) as unknown];
}));
const errors = lintCatalogs(catalogs);
if (errors.length > 0) {
  process.stderr.write(errors.join("\n") + "\n");
  process.exitCode = 1;
}
