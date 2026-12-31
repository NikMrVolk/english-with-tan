# Локальный снимок макета Learn E

Визуальный образец оболочки. Каталог не раздаётся Next.js: он лежит вне `public/`. Тексты Community, имя автора и учебные примеры из файла в интерфейс приложения не копируются.

Снято 31 декабря 2026, Europe/Minsk. Файл Figma: `Leaning English Education App (Community)`, ключ `gH8mlTJl7186XMRDRvk4wc`. Временные ссылки Figma в git не лежат.

## Состав

| Файл | Что это |
| --- | --- |
| `document.json` | Ответ `GET /v1/files/:key?geometry=paths` без временной ссылки превью |
| `images.json`, `images/` | Локальные image fills после `core-design images` |
| `frames/*.png` | PNG кадров оболочки, `scale=2`, 750×1624 |
| `screens.json` | Карта маршрутов приложения, имён слоёв и node id |

`variables.json` нет. `GET /v1/files/:key/variables/local` ответил 403: нужен scope `file_variables:read`.

В секции Onboarding три кадра, не четыре. Главная — слой `iPhone 13 mini - 58`, node `1:6976`, с нижней навигацией.

## Проверка

```bash
npm run validate:design
```

Команда гоняет `core-design validate design/learn-e`. Пакет `@siberiacancode/design` стоит в devDependencies. Экраны приложения этот снимок не меняет.
