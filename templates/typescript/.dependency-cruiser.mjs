const layers = [
  ["entities", "entities"],
  ["services", "services?"],
  ["hooks", "hooks"],
  ["context", "(?:context|store)"],
  ["components", "components"],
  ["pages", "pages"],
  ["routes", "routes"],
];
const inLayer = (pattern) => `^src/features/[^/]+/(?:${pattern})(?:/|\\.tsx?$)`;

export default {
  forbidden: [
    { name: "no-cycles", severity: "error", from: {}, to: { circular: true } },
    { name: "no-unresolved", severity: "error", from: { path: "^src/" }, to: { couldNotResolve: true } },
    {
      name: "no-cross-feature-imports", severity: "error",
      from: { path: "^src/features/([^/]+)/" },
      to: { path: "^src/features/", pathNot: "^src/features/(?:$1|shared)/" },
    },
    ...layers.slice(0, -1).map(([layer, pattern], i) => ({
      name: `no-outward-imports-from-${layer}`,
      severity: "error",
      from: { path: inLayer(pattern) },
      to: { path: inLayer(layers.slice(i + 1).map(([, outer]) => outer).join("|")) },
    })),
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
  },
};
