# Учебно съдържание

Тук се намират авторските файлове за граматика и тестове. По време на build Node скриптът открива, валидира и компилира съдържанието в `catalog.generated.json`. Angular зарежда готовия каталог; браузърът не сканира директории и не парсва Markdown/JSON.

## Структура

```text
assets/content/
  lessons/<LEVEL>/*.md
  tests/<LEVEL>/*.md
  levels/<LEVEL>.json       # незадължителни display метаданни
  catalog.generated.json   # генерира се; не се редактира ръчно
```

Файловете трябва да са директно в папката на нивото — поддиректории не се откриват. Нивото се определя от името на папката и се появява в каталога, когато има поне един валиден файл.

## Граматичен материал

Всеки файл в `lessons/<LEVEL>/` започва с JSON front matter:

```md
---
{
  "id": "a1-ser-identidad",
  "title": "SER: идентичност и произход",
  "unitId": "unidad-1",
  "order": 20,
  "description": "Кратко описание."
}
---

# SER: идентичност и произход

Обяснение и примери...
```

Задължителни полета: `id`, `title`, `unitId`. `order` е незадължително неотрицателно цяло число, а `description` — незадължително описание. ID трябва да е стабилно и глобално уникално. Тялото трябва да съдържа H1.

## Тест

Всеки файл в `tests/<LEVEL>/` трябва да съдържа точно един fenced `json` блок. Задължителни полета: `schemaVersion: 1`, `id`, `level` (съвпада с папката), `title` и непразен масив `questions`. `unitId` се задава само за тест към конкретна единица; пропуска се за общ тест за ниво.

Всеки въпрос има уникално `id`, `type`, `prompt`, положителни `points` и `feedback`. Поддържаните типове са:

| Тип | Основни полета |
|---|---|
| `single-choice` | `options`, `correctOptionId` |
| `dropdown` | `options`, `correctOptionId` |
| `multiple-choice` | `options`, `correctOptionIds` |
| `short-answer` | `acceptedAnswers` |
| `fill-in-the-blanks` | `text`, `blanks` |
| `matching` | `pairs` |
| `ordering` | `items`, `correctOrder` |
| `true-false` | `correctValue` |
| `categorization` | `categories`, `items` |

## Генериране и проверка

```bash
npm run validate:content
npm run content:generate
npm run build
```

`npm start`, `npm run watch` и `npm run build` генерират каталога предварително. Валидаторът проверява метаданните, уникалността на ID-тата, референциите и структурата на деветте типа въпроси.

Подробният технически договор е в [CONTENT-CONTRACT.md](../../docs/CONTENT-CONTRACT.md). Инструкциите и шаблоните за работа с AI са в [AI-CONTENT-AUTHORING.md](../../docs/AI-CONTENT-AUTHORING.md), а готовите prompt-и са в [docs/prompts](../../docs/prompts/).
