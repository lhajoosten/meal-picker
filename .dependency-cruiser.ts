import type { IConfiguration } from "dependency-cruiser";

const config: IConfiguration = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      comment: "Circular dependencies make modules harder to reason about and bundle.",
      from: {},
      to: {
        circular: true,
      },
    },
    {
      name: "no-cross-feature-internals",
      severity: "error",
      comment: "Features must only import from another feature via its public index.ts barrel.",
      from: {
        path: "^src/features/([^/]+)/",
      },
      to: {
        path: "^src/features/([^/]+)/",
        pathNot: ["^src/features/$1/", "^src/features/[^/]+/index\\.ts$"],
      },
    },
    {
      name: "no-server-in-components",
      severity: "error",
      comment: "UI components must not import server-only infrastructure directly.",
      from: {
        path: "^src/(components/|features/[^/]+/components/)",
      },
      to: {
        path: "^src/server/",
      },
    },
  ],
  options: {
    doNotFollow: {
      path: "node_modules",
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: "tsconfig.json",
    },
    exclude: {
      path: ["^dist/", "^src/routeTree\\.gen\\.ts$"],
    },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
    },
  },
};

export default config;
