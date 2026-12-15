# Content authoring contract

**Schema version:** 1  
**Source of truth:** files under `assets/content/`. The generated catalogue is not edited manually.

## Directory layout

```text
assets/content/
  grammar/<LEVEL>/*.md
  tests/<LEVEL>/*.md
  catalog.generated.json  # build output only
```

The folder name is the `levelId`. Discovery is based on actual files, not a hard-coded list of A1/A2/B1/B2. The initial implementation scans files directly inside each level directory; nested folders are not supported until their URL and ordering rules are explicitly added.

A level is available when at least one valid grammar or test file is discovered. Empty directories are ignored. A level may initially contain only grammar or only tests; the UI must show only the content types that exist.

## Grammar Markdown metadata

Grammar files use a JSON front matter block. JSON is intentionally chosen over YAML so the Node build script can parse it without adding a dependency or implementing a partial YAML parser.

```markdown
---
{
  "id": "a1-ser-identidad",
  "title": "SER: идентичност, произход, националност и професия",
  "unitId": "unidad-1",
  "order": 20
}
---

# SER: идентичност, произход, националност и професия

Markdown lesson content...
```

Required fields:
- `id`: globally unique, stable content identifier. Do not derive it from a translated title.
- `title`: display title.
- `unitId`: stable unit identifier within the level.

Optional fields:
- `order`: non-negative integer used for deterministic ordering. When omitted, the generator sorts by unitId and filename.
- `description`: short display description.
- `tags`: array of non-empty strings.

The Markdown body remains unchanged and is rendered by the existing restricted renderer. The H1 should agree with the metadata title; mismatch is a validation warning initially, not a build failure, to avoid unnecessary content breakage.

Several grammar files may share a `unitId`. Their `id` values must remain unique.

## Test Markdown metadata

Test files keep the existing format: exactly one fenced JSON block. No conversion of the question content is required.

```markdown
# Test title

Short description.

\`\`\`json
{
  "schemaVersion": 1,
  "id": "a1-general-easy",
  "level": "A1",
  "title": "Старт на A1",
  "description": "Основни думи и конструкции.",
  "order": 10,
  "questions": []
}
\`\`\`
```

Required:
- `schemaVersion`: currently 1.
- `id`: globally unique test ID.
- `level`: must match the parent directory.
- `title`: display title.
- `questions`: non-empty array validated against the existing nine question types.

Optional:
- `unitId`: if present, references a unit in the same level. Omit for general/cumulative tests.
- `order`: non-negative integer for sorting.
- `description`: short display description.

Question IDs must be unique within a test. Any persisted test result must be keyed by test ID as well as question ID, so different tests may reuse local question IDs safely.

## Level metadata

A `level.json` file is optional and may contain:
- `title`
- `subtitle`
- `order`

It must not enumerate lessons or tests. Without it, the UI uses the folder ID as the title and a neutral subtitle. A valid content file is sufficient to discover a level.

## IDs and ordering

- `levelId` comes from the folder name.
- `unitId` groups materials within a level and is stable across file renames.
- Grammar and test IDs are globally unique across the catalogue.
- `order` sorts within each collection; ties are broken by ID and then path for deterministic output.
- The generator derives the unit list from discovered `unitId` values. No manual unit count or lesson list is maintained.
- Removing or renaming an ID is a content migration because saved progress and deep links may refer to it.

## Path and safety rules

- Only supported Markdown files are discovered.
- Paths in the generated catalogue are project-relative asset paths.
- Absolute paths, URL schemes, backslashes, traversal segments and symlinks escaping the content root are rejected.
- The browser loads only paths included in the generated catalogue.
- Browser fetches resolve paths against `document.baseURI` to support the GitHub Pages base path.

## Migration policy

The current `assets/content/manifest.json` is used only as a migration reference while front matter and test metadata are added. The migration must preserve every existing grammar ID, title, unitId, test ID, description, path and ordering. After parity is verified, the manifest is removed from runtime and then deleted or retained only as a historical migration artifact outside the runtime content tree.

A2/B1/B2 content is not fabricated. A folder becomes available only when it contains valid authored material.
