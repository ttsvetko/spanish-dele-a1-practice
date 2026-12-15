# Content contract

**Schema version:** 1  
**Source of truth:** authored files under `assets/content/`. The generated catalogue is a build artifact and must not be edited manually.

## Directory layout and discovery

```text
assets/content/
  grammar/<LEVEL>/*.md
  tests/<LEVEL>/*.md
  levels/<LEVEL>.json
  catalog.generated.json
```

The level ID comes from the directory name and must match `[A-Z][A-Z0-9-]*`. Discovery scans Markdown files directly inside each level directory; nested directories are not supported. Symlinks are rejected. A level is discovered when at least one grammar or test Markdown file exists. Empty folders are ignored.

Optional level metadata is stored at `assets/content/levels/<LEVEL>.json` and may contain `title`, `subtitle` and integer `order`. It does not enumerate content.

## Grammar Markdown

Every grammar file starts with a JSON front matter block, followed by Markdown:

```md
---
{
  "id": "a1-ser-identidad",
  "title": "SER: идентичност, произход, националност и професия",
  "unitId": "unidad-1",
  "order": 20,
  "description": "Кратко описание."
}
---

# SER: идентичност, произход, националност и професия

Lesson content...
```

Required fields:
- `id`: stable, globally unique lowercase kebab-case content ID.
- `title`: non-empty display title.
- `unitId`: stable lowercase kebab-case unit ID.

Optional fields:
- `order`: non-negative integer.
- `description`: short display description.

The body must contain an H1. The build renderer supports H1–H4, paragraphs, hyphen unordered lists, Markdown tables, bold, italic and inline code. HTML is escaped rather than executed. Do not rely on images, links, embedded HTML or other unsupported Markdown features.

Several grammar files may share a `unitId`. Unit records are derived from the grammar files in that level.

## Test Markdown

A test file must contain exactly one fenced `json` block:

```md
# Test title

Short description.

\`\`\`json
{
  "schemaVersion": 1,
  "id": "a1-general-easy",
  "level": "A1",
  "title": "Старт на A1",
  "questions": []
}
\`\`\`
```

Required fields:
- `schemaVersion`: integer `1`.
- `id`: stable, globally unique lowercase kebab-case test ID.
- `level`: must match the parent directory.
- `title`: non-empty display title.
- `questions`: non-empty array.

Optional fields:
- `unitId`: references a unit derived from grammar files in the same level. Omit for level-wide tests.
- `order`: non-negative integer.
- `description`: short display description.

Every question requires a unique `id`, supported `type`, non-empty `prompt`, positive numeric `points` and non-empty `feedback`. `hint` is optional.

## Supported question types

| Type | Required type-specific fields |
|---|---|
| `single-choice` | `options[]` with unique IDs and text; `correctOptionId` referencing an option |
| `dropdown` | `options[]` with unique IDs and text; `correctOptionId` referencing an option |
| `multiple-choice` | `options[]`; non-empty `correctOptionIds[]` referencing unique option IDs |
| `short-answer` | non-empty `acceptedAnswers[]` |
| `fill-in-the-blanks` | non-empty `text`; `blanks[]` with unique IDs and non-empty `acceptedAnswers[]`; each blank ID appears once as a `{{blankId}}` placeholder |
| `matching` | `pairs[]` with unique IDs and non-empty `left` and `right` |
| `ordering` | `items[]` with unique IDs and text; `correctOrder[]` contains every item ID exactly once |
| `true-false` | boolean `correctValue` |
| `categorization` | `categories[]` with unique IDs and labels; `items[]` with unique IDs, text and a valid `correctCategoryId` |

Question IDs must be unique within a test. Persisted results must be scoped by test ID as well as question ID.

## IDs, ordering and compatibility

- Grammar and test IDs share a global uniqueness namespace.
- Question IDs are unique within each test.
- `order` is optional; ties and missing values are sorted deterministically by ID and then path.
- Changing a published content ID or unit ID can break saved progress and deep links; treat such changes as migrations.
- Do not invent A2/B1/B2 content merely to populate the catalogue.

## Commands

```bash
npm run validate:content
npm run content:generate
npm run build
npm run test:regression
```

The authoritative implementation is `scripts/content-discovery.mjs` and `scripts/validate-learning-content.mjs`. Update this document when either implementation or the supported schema changes.
