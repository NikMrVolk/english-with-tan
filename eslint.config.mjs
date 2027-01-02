import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import {
  colocatePageComponents,
  noComments,
  noEnglishForceImports,
  noBarrelReexport,
  noCssModules,
  noNestedTernary,
  noNextLink,
  noRawClassName,
  noRawControls,
  noRawTypography,
  simpleEventHandlers,
} from "./eslint-rules/guardrails.mjs";

const productFiles = [
  "app/**/*.{ts,tsx}",
  "components/**/*.{ts,tsx}",
  "lib/**/*.{ts,tsx}",
];

const uiLayerFiles = ["components/ui/**/*.{ts,tsx}"];

const guardrailsPlugin = {
  guardrails: {
    rules: {
      "no-comments": noComments,
      "colocate-page-components": colocatePageComponents,
      "no-english-force-imports": noEnglishForceImports,
      "no-raw-class-name": noRawClassName,
      "no-raw-controls": noRawControls,
      "no-next-link": noNextLink,
      "simple-event-handlers": simpleEventHandlers,
      "no-raw-typography": noRawTypography,
      "no-nested-ternary": noNestedTernary,
      "no-barrel-reexport": noBarrelReexport,
      "no-css-modules": noCssModules,
    },
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: guardrailsPlugin,
    rules: {
      "guardrails/no-nested-ternary": "error",
      "guardrails/no-barrel-reexport": "error",
      "guardrails/no-css-modules": "error",
    },
  },
  {
    files: productFiles,
    ignores: ["lib/use-replace-path.ts", ...uiLayerFiles],
    plugins: guardrailsPlugin,
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "react",
              importNames: ["useEffect", "useLayoutEffect"],
              message:
                "useEffect и useLayoutEffect запрещены в продуктовом коде. Считай значение во время рендера или вынеси синхронизацию в lib/use-replace-path.ts.",
            },
          ],
        },
      ],
      "guardrails/no-comments": "error",
      "guardrails/colocate-page-components": "error",
      "guardrails/no-english-force-imports": "error",
      "guardrails/no-raw-class-name": "error",
      "guardrails/no-raw-controls": "error",
      "guardrails/no-next-link": "error",
      "guardrails/simple-event-handlers": "error",
      "guardrails/no-raw-typography": "error",
    },
  },
  {
    files: uiLayerFiles,
    plugins: guardrailsPlugin,
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "react",
              importNames: ["useEffect", "useLayoutEffect"],
              message:
                "useEffect и useLayoutEffect запрещены в продуктовом коде. Считай значение во время рендера или вынеси синхронизацию в lib/use-replace-path.ts.",
            },
          ],
        },
      ],
      "guardrails/no-comments": "error",
      "guardrails/colocate-page-components": "error",
      "guardrails/no-english-force-imports": "error",
      "guardrails/simple-event-handlers": "error",
    },
  },
  {
    files: ["lib/use-replace-path.ts"],
    plugins: guardrailsPlugin,
    rules: {
      "guardrails/no-comments": "error",
      "guardrails/colocate-page-components": "error",
      "guardrails/no-english-force-imports": "error",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
