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
