function normalize(filename) {
  return filename.replaceAll("\\", "/");
}

function pageComponentOwner(filename) {
  const normalized = normalize(filename);
  const marker = "/(components)/";
  const index = normalized.lastIndexOf(marker);
  if (index === -1 || !normalized.includes("/app/")) {
    return null;
  }
  return normalized.slice(0, index);
}

function repoRoot(filename) {
  const normalized = normalize(filename);
  for (const marker of ["/app/", "/components/", "/lib/"]) {
    const index = normalized.indexOf(marker);
    if (index !== -1) {
      return normalized.slice(0, index);
    }
  }
  return null;
}

function resolveImport(fromFile, specifier) {
  if (specifier.startsWith("@/")) {
    const root = repoRoot(fromFile);
    return root ? `${root}/${specifier.slice(2)}` : null;
  }
  if (!specifier.startsWith(".")) {
    return null;
  }
  const base = normalize(fromFile).split("/").slice(0, -1);
  for (const part of specifier.split("/")) {
    if (part === "." || part === "") {
      continue;
    }
    if (part === "..") {
      base.pop();
      continue;
    }
    base.push(part);
  }
  return base.join("/");
}

export const noComments = {
  meta: {
    type: "problem",
    docs: {
      description: "Ban comments in product code",
    },
    messages: {
      banned:
        "Комментарии в продуктовом коде запрещены. Исправь код, а не объясняй обход в комментарии.",
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({ loc: comment.loc, messageId: "banned" });
        }
      },
    };
  },
};

const BANNED_ENGLISH_FORCE_MODULES = [
  "app/session",
  "app/dictionary",
  "app/progress",
  "components/app-nav",
  "components/screen-shell",
  "components/quota-guard",
  "lib/app-store",
  "lib/app-state",
  "lib/dictionary",
  "lib/schedule",
  "lib/session-queue",
  "lib/check-answer",
  "lib/storage",
  "lib/today",
  "lib/types",
  "lib/quota",
  "data/starter-words",
];

function stripModuleExtension(value) {
  return value.replace(/\.(tsx?|jsx?|mjs|cjs|json)$/, "");
}

function isBannedEnglishForceModule(resolved) {
  const normalized = stripModuleExtension(normalize(resolved));
  return BANNED_ENGLISH_FORCE_MODULES.some(
    (modulePath) =>
      normalized === modulePath ||
      normalized.endsWith(`/${modulePath}`) ||
      normalized.includes(`/${modulePath}/`),
  );
}

function reportBannedImport(context, node, specifier) {
  if (typeof specifier !== "string") {
    return;
  }
  const resolved = resolveImport(context.filename, specifier);
  const candidate = resolved ?? specifier;
  if (!isBannedEnglishForceModule(candidate) && !isBannedEnglishForceModule(specifier)) {
    return;
  }
  context.report({ node, messageId: "banned" });
}

export const noEnglishForceImports = {
  meta: {
    type: "problem",
    docs: {
      description: "Ban imports of removed English Force modules",
    },
    messages: {
      banned:
        "Модули English Force удалены. Не импортируй старую сессию, словарь, прогресс и хранилище english-force:v1.",
    },
    schema: [],
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        reportBannedImport(context, node, node.source.value);
      },
      ExportNamedDeclaration(node) {
        if (node.source) {
          reportBannedImport(context, node, node.source.value);
        }
      },
      ExportAllDeclaration(node) {
        reportBannedImport(context, node, node.source.value);
      },
      ImportExpression(node) {
        if (node.source.type === "Literal") {
          reportBannedImport(context, node, node.source.value);
        }
      },
    };
  },
};

function isUiLayer(filename) {
  return normalize(filename).includes("/components/ui/");
}

function jsxName(node) {
  if (!node || node.type !== "JSXIdentifier") {
    return null;
  }
  return node.name;
}

function isEventHandlerName(name) {
  return typeof name === "string" && /^on[A-Z]/.test(name);
}

function isMultiStatementHandler(node) {
  if (!node) {
    return false;
  }
  if (
    node.type !== "ArrowFunctionExpression" &&
    node.type !== "FunctionExpression"
  ) {
    return false;
  }
  if (node.body.type === "BlockStatement") {
    return node.body.body.length > 1;
  }
  return node.body.type === "SequenceExpression";
}

const RAW_CONTROLS = new Set(["button", "input", "textarea", "select", "label"]);
const RAW_TYPOGRAPHY = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "p"]);

export const noRawClassName = {
  meta: {
    type: "problem",
    docs: {
      description: "Ban className and style outside the UI layer",
    },
    messages: {
      banned:
        "className и style можно писать только в components/ui. Собери экран из UI-компонентов.",
    },
    schema: [],
  },
  create(context) {
    if (isUiLayer(context.filename)) {
      return {};
    }
    return {
      JSXAttribute(node) {
        const name = node.name?.name;
        if (name === "className" || name === "style" || name === "class") {
          context.report({ node, messageId: "banned" });
        }
      },
    };
  },
};

export const noRawControls = {
  meta: {
    type: "problem",
    docs: {
      description: "Ban raw form controls outside the UI layer",
    },
    messages: {
      banned:
        "Сырые button, input, textarea, select и label можно писать только в components/ui. Используй Button, Input, Textarea или Label.",
    },
    schema: [],
  },
  create(context) {
    if (isUiLayer(context.filename)) {
      return {};
    }
    return {
      JSXOpeningElement(node) {
        const name = jsxName(node.name);
        if (name && RAW_CONTROLS.has(name)) {
          context.report({ node, messageId: "banned" });
        }
      },
    };
  },
};

export const noNextLink = {
  meta: {
    type: "problem",
    docs: {
      description: "Ban next/link outside the UI layer",
    },
    messages: {
      banned:
        "Link из next/link можно импортировать только в components/ui. Для переходов используй AppLink.",
    },
    schema: [],
  },
  create(context) {
    if (isUiLayer(context.filename)) {
      return {};
    }
    const localLinkNames = new Set();
    return {
      ImportDeclaration(node) {
        if (node.source.value !== "next/link") {
          return;
        }
        context.report({ node, messageId: "banned" });
        for (const specifier of node.specifiers) {
          localLinkNames.add(specifier.local.name);
        }
      },
      JSXOpeningElement(node) {
        const name = jsxName(node.name);
        if (name === "Link" || (name && localLinkNames.has(name))) {
          context.report({ node, messageId: "banned" });
        }
      },
    };
  },
};

export const simpleEventHandlers = {
  meta: {
    type: "problem",
    docs: {
      description: "Ban multi-statement JSX event handlers",
    },
    messages: {
      banned:
        "В обработчике события оставь одно короткое действие или вынеси логику в именованную функцию.",
    },
    schema: [],
  },
  create(context) {
    return {
      JSXAttribute(node) {
        const name = node.name?.name;
        if (!isEventHandlerName(name)) {
          return;
        }
        if (node.value?.type !== "JSXExpressionContainer") {
          return;
        }
        if (isMultiStatementHandler(node.value.expression)) {
          context.report({ node, messageId: "banned" });
        }
      },
    };
  },
};

export const noRawTypography = {
  meta: {
    type: "problem",
    docs: {
      description: "Ban raw headings and paragraphs outside the UI layer",
    },
    messages: {
      banned:
        "Сырые h1–h6 и p можно писать только в components/ui. Используй Typography.",
    },
    schema: [],
  },
  create(context) {
    if (isUiLayer(context.filename)) {
      return {};
    }
    return {
      JSXOpeningElement(node) {
        const name = jsxName(node.name);
        if (name && RAW_TYPOGRAPHY.has(name)) {
          context.report({ node, messageId: "banned" });
        }
      },
    };
  },
};

export const noNestedTernary = {
  meta: {
    type: "problem",
    docs: {
      description: "Allow only one ternary in an expression",
    },
    messages: {
      nested:
        "В выражении может быть только один тернарник. Вложенный тернарник запрещён в условии и в обеих ветках.",
    },
    schema: [],
  },
  create(context) {
    return {
      ConditionalExpression(node) {
        let current = node.parent;
        while (current) {
          if (current.type === "ConditionalExpression") {
            context.report({ node, messageId: "nested" });
            return;
          }
          current = current.parent;
        }
      },
    };
  },
};

function isIndexFile(filename) {
  return /\/index\.(tsx?|jsx?)$/.test(normalize(filename));
}

function parentDirectoryName(filename) {
  const parts = normalize(filename).split("/");
  return parts[parts.length - 2] ?? "";
}

function sameFolderExportName(specifier) {
  if (typeof specifier !== "string") {
    return null;
  }
  if (!specifier.startsWith("./") || specifier.startsWith("../")) {
    return null;
  }
  const rest = specifier.slice(2);
  if (rest.includes("/")) {
    return null;
  }
  return stripModuleExtension(rest);
}

function isAllowedComponentFolderIndex(filename, specifier, node) {
  if (!isIndexFile(filename)) {
    return false;
  }
  if (node?.type === "ExportAllDeclaration") {
    return false;
  }
  if (!node?.specifiers || node.specifiers.length !== 1) {
    return false;
  }
  const exportName = sameFolderExportName(specifier);
  if (!exportName) {
    return false;
  }
  return parentDirectoryName(filename) === exportName;
}

function isSharedUiBarrelSpecifier(fromFile, specifier) {
  if (typeof specifier !== "string") {
    return false;
  }
  const stripped = stripModuleExtension(specifier);
  if (
    stripped === "@/components/ui" ||
    stripped === "@/components/ui/index"
  ) {
    return true;
  }
  const resolved = resolveImport(fromFile, specifier);
  if (!resolved) {
    return false;
  }
  const normalized = stripModuleExtension(normalize(resolved));
  return (
    normalized.endsWith("/components/ui") ||
    normalized.endsWith("/components/ui/index")
  );
}

export const noCssModules = {
  meta: {
    type: "problem",
    docs: {
      description: "Ban CSS modules",
    },
    messages: {
      banned:
        "CSS-модули запрещены. Стили пиши Tailwind-классами в components/ui.",
    },
    schema: [],
  },
  create(context) {
    function reportIfCssModule(node, specifier) {
      if (typeof specifier === "string" && specifier.endsWith(".module.css")) {
        context.report({ node, messageId: "banned" });
      }
    }
    return {
      ImportDeclaration(node) {
        reportIfCssModule(node, node.source.value);
      },
      ExportNamedDeclaration(node) {
        if (node.source) {
          reportIfCssModule(node, node.source.value);
        }
      },
      ExportAllDeclaration(node) {
        reportIfCssModule(node, node.source.value);
      },
    };
  },
};

export const noBarrelReexport = {
  meta: {
    type: "problem",
    docs: {
      description: "Ban barrel files that re-export other components",
    },
    messages: {
      barrel:
        "Barrel-реэкспорт чужих компонентов запрещён. Импортируй компонент из его собственного модуля.",
      barrelImport:
        "Не импортируй из общего barrel. Импортируй компонент из его собственного модуля.",
    },
    schema: [],
  },
  create(context) {
    let indexReexportCount = 0;

    function reportReexport(node, specifier) {
      if (isIndexFile(context.filename)) {
        indexReexportCount += 1;
        if (indexReexportCount > 1) {
          context.report({ node, messageId: "barrel" });
          return;
        }
      }
      if (isAllowedComponentFolderIndex(context.filename, specifier, node)) {
        return;
      }
      context.report({ node, messageId: "barrel" });
    }

    return {
      ExportNamedDeclaration(node) {
        if (!node.source) {
          return;
        }
        reportReexport(node, node.source.value);
      },
      ExportAllDeclaration(node) {
        reportReexport(node, node.source.value);
      },
      ImportDeclaration(node) {
        if (isSharedUiBarrelSpecifier(context.filename, node.source.value)) {
          context.report({ node, messageId: "barrelImport" });
        }
      },
    };
  },
};

export const colocatePageComponents = {
  meta: {
    type: "problem",
    docs: {
      description: "Keep page components inside their own route",
    },
    messages: {
      foreign:
        "Компонент страницы можно импортировать только внутри своей страницы. Общий компонент положи вне app.",
    },
    schema: [],
  },
  create(context) {
    const filename = normalize(context.filename);
    return {
      ImportDeclaration(node) {
        const specifier = node.source.value;
        if (typeof specifier !== "string") {
          return;
        }
        const resolved = resolveImport(filename, specifier);
        if (!resolved) {
          return;
        }
        const owner = pageComponentOwner(resolved);
        if (!owner) {
          return;
        }
        if (filename === owner || filename.startsWith(`${owner}/`)) {
          return;
        }
        context.report({ node, messageId: "foreign" });
      },
    };
  },
};
