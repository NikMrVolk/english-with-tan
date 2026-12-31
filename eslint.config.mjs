import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import {
  colocatePageComponents,
  noComments,
  noEnglishForceImports,
} from "./eslint-rules/guardrails.mjs";

const productFiles = [
  "app/**/*.{ts,tsx}",
  "components/**/*.{ts,tsx}",
  "lib/**/*.{ts,tsx}",
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: productFiles,
    ignores: ["lib/use-replace-path.ts"],
    plugins: {
      guardrails: {
        rules: {
          "no-comments": noComments,
          "colocate-page-components": colocatePageComponents,
          "no-english-force-imports": noEnglishForceImports,
        },
      },
    },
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
    },
  },
  {
    files: ["lib/use-replace-path.ts"],
    plugins: {
      guardrails: {
        rules: {
          "no-comments": noComments,
          "colocate-page-components": colocatePageComponents,
          "no-english-force-imports": noEnglishForceImports,
        },
      },
    },
    rules: {
      "guardrails/no-comments": "error",
      "guardrails/colocate-page-components": "error",
      "guardrails/no-english-force-imports": "error",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
