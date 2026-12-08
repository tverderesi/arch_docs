export type Catalog = Record<string, unknown>;

function isObject(value: unknown): value is Catalog {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function placeholders(value: string) {
  return [...new Set([...value.matchAll(/{{\s*-?\s*([\w.]+)(?:\s*,[^}]+)?\s*}}/g)]
    .flatMap((match) => match[1] === undefined ? [] : [match[1]]))].sort().join(",");
}

export function lintCatalogs(catalogs: Record<string, unknown>): string[] {
  const errors: string[] = [];
  const byLocale = new Map<string, Map<string, string>>();
  for (const [locale, catalog] of Object.entries(catalogs)) {
    const entries = new Map<string, string>();
    byLocale.set(locale, entries);
    function visit(node: unknown, path: string[]) {
      const location = path.join(".") || "(root)";
      if (!isObject(node)) {
        if (path.length === 0 || typeof node !== "string" || node.trim() === "") {
          errors.push(`${locale}: ${location} must be a non-empty text leaf or object`);
        } else {
          entries.set(location, placeholders(node));
        }
        return;
      }
      const keys = Object.keys(node);
      if (keys.join("\0") !== [...keys].sort().join("\0")) {
        errors.push(`${locale}: ${location} keys must be alphabetized`);
      }
      for (const key of keys) {
        if (key.length === 0 || key.includes(".")) {
          errors.push(`${locale}: ${location} has an invalid key "${key}"`);
        }
        visit(node[key], [...path, key]);
      }
    }
    visit(catalog, []);
  }
  const baseline = byLocale.get("en");
  if (!baseline) return [...errors, "English catalog missing"];

  for (const [locale, entries] of byLocale) {
    if (locale === "en") continue;
    for (const [key, expected] of baseline) {
      if (!entries.has(key)) errors.push(`${locale}: missing ${key}`);
      else if (entries.get(key) !== expected) errors.push(`${locale}: placeholders differ for ${key}`);
    }
    for (const key of entries.keys()) {
      if (!baseline.has(key)) errors.push(`${locale}: unexpected ${key}`);
    }
  }
  return errors;
}
