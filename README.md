# BookLoom / 书脉

BookLoom is a private DeepSeek Harness plugin for structural reading. It imports one EPUB, Markdown, TXT, or text-based PDF and creates chapter, concept, keyword, and relationship views whose visible elements link back to source paragraphs.

## Scope

- EPUB: package, spine, nav/NCX, and XHTML text extraction.
- Markdown: AST-based heading structure.
- TXT: encoding detection and heuristic chapter splitting.
- PDF: text-layer extraction with page anchors; scanned PDFs return `OCR_REQUIRED`.
- Local-only storage under `$DSH_HOME/.dsh_book_loom`; original uploads are not retained by default.
- No OCR, multi-book merge, external publishing, or outside-knowledge graph augmentation.

## Install from a tarball

```powershell
npm install
npm run verify
npm pack
dsh plugin --profile desktop add .\local-dsh-book-loom-0.2.4.tgz
```

Fully exit and restart DSH after installing or changing Host code. For release validation, set a fresh `DSH_HOME` and never use a daily profile.

## Use

1. Open **书脉** from the DSH sidebar.
2. Choose **导入书籍** and select an EPUB, Markdown, TXT, or PDF file.
3. Review the chapter tree, rename levels, merge adjacent chapters, or split at paragraph boundaries, then confirm.
4. Open the structure map immediately while concepts and relationships finish in the background.
5. Switch views recommended by the book profile: chapter graph, tree, relationship network, timeline, cluster, radial arc, concept network, and word cloud. Path mode finds a typed shortest path; word-cloud mode compares up to three chapters.
6. Use **回到原文** to inspect the source paragraph behind every graph element, or select text to highlight, underline, comment, and create a concept.

## Book profile / 书型画像

The fixed shell (workspace layout, data model, selection linkage, source traceback, progressive reveal) is identical for every book. A profile layer then chooses the recommended primary view, the ordered view list, and which relation types to emphasize or de-emphasize. Coordinates still come from deterministic layout algorithms plus a force-directed fallback; the profile never emits pixel coordinates.

Five presets are defined in `lib/profile.js`:

| Key | Genre | Primary view | Layout |
|---|---|---|---|
| `theory` | 理论 / 社科 / 哲学 | 章节图 `chapters` | force |
| `textbook` | 技术 / 教材 / 工具书 | 层级树 `tree` | tree |
| `fiction` | 小说 / 叙事 | 人物 / 关系网络 `graph` | graph |
| `history` | 历史 / 传记 | 时间轴 `timeline` | timeline |
| `essay` | 诗歌 / 散文 / 随笔 | 主题簇 `cluster` | cluster |

Profile detection is model-first: a model session callback may return one preset key; if it is unavailable, fails, or returns an illegal key, a local heuristic based on title cues and chapter/concept density falls back. The resolved profile is persisted on the book (`profile`, `profileSource`).

## Project layout

```
index.js              # cordis host plugin: tools, web routes, runtime wiring
lib/
  profile.js          # profile presets, view registry, heuristic + model-first detection
  runtime.js          # import jobs, previews, annotations, progress, profile inference
  indexer.js          # keywords, extractive summary, concept extraction
  relations.js        # four relation types: structure / theme / concept / argument
  store.js            # local-only book.json persistence
  parsers/            # epub / markdown / txt / pdf text-layer parsers
src/
  client-app.jsx      # React client: views, reader, annotations, selection linkage
  graph-utils.js      # shortest path, multi-chapter keyword comparison
  styles.js           # DSH design-token styles (no hex colors)
test/                 # unit, client-contract, integration, performance
legacy-shell/         # archived earlier manifest-panel prototype; not packaged
```

The deterministic Host capability can also be checked through the `bookloom_status` tool. It returns health, import counts, and supported formats without invoking a model.

## Data and removal

Deleting a book from the panel requires explicit confirmation and removes that book's extracted text, graph, and annotations. Uninstalling the plugin does not silently delete user data. To roll back the package:

```powershell
dsh plugin --profile desktop remove @local/dsh-book-loom
```

Restart DSH afterward. Remove `$DSH_HOME/.dsh_book_loom` separately only when the stored books are no longer needed.
