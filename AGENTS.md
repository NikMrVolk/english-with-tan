# Правила для агентов

- Читай `REQUIREMENTS.md` и `START.md` до правок.
- Делай только текущую волну и не заходи в чужие файлы параллельной задачи.
- Не считай задачу закрытой без запуска и доказательства: тест, скриншот или проход сценария в браузере.
- Если требование нельзя проверить, сначала уточни контракт.
- После приёмки задачи закрой браузер, который открывал для проверки, и останови только тот localhost, который сам поднял для этой правки. Чужие процессы не трогай.
- Стили пиши Tailwind-классами только в `components/ui`. CSS-модули запрещены.

## Шаблон поручения агенту

```text
Задача: одно предложение.
Репозиторий: english-with-tan
Старт: ветка или SHA
Своя ветка: cursor/<имя>-<суффикс>
Не мержить в main.

Читай только: REQUIREMENTS.md, START.md, AGENTS.md и файлы, которые названы в задаче.

Граница файлов: можно эти пути, нельзя чужие пути параллельной задачи.

Сделай: шаги задачи.

Готово, когда: проверки задачи; команды npm run lint; npx next typegen && npm run typecheck; npm test; npm run build; браузер: сценарий, мобилка и десктоп если менялась вёрстка.

Верни коротко: ветка и SHA, результаты команд, что проверил, блокеры. Подробности пиши в файл, в чат не копируй. Скриншоты клади в media/, в ответе только пути.
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
