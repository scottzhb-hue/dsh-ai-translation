<p align="center">
  <img src="icon.svg" width="76" alt="dsh-ai-translation icon" />
</p>

<h1 align="center">dsh-ai-translation</h1>

<p align="center">
  <strong>Computer-aided translation, inside DeepSeek Harness.</strong><br/>
  Translation memory · glossary · segment editor · AI translation · document tabs · Office / subtitle / localization formats<br/>
  <sub>A fork of <a href="https://github.com/JoviLecca/dsh-CAIT">CAIT</a> by Jovi Lecca — see <a href="#provenance-and-credits">Provenance and credits</a>.</sub>
</p>
<p align="center">
  <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.md">English</a>
</p>


<p align="center">
  <a href="https://github.com/scottzhb-hue/dsh-ai-translation/releases"><img alt="release" src="https://img.shields.io/github/v/tag/scottzhb-hue/dsh-ai-translation.svg" /></a>
  <img alt="DSH 0.2.x" src="https://img.shields.io/badge/DSH-0.2.x-4d6bfe.svg" />
  <img alt="Tests: 13 suites" src="https://img.shields.io/badge/tests-13%20suites-brightgreen.svg" />
  <img alt="No API key required" src="https://img.shields.io/badge/API%20key-not%20required-6b7280.svg" />
</p>

<p align="center">
  <img src="docs/preview.svg" width="640" alt="AI Translation workbench: English source on the left, Chinese target on the right, with bidirectional linking, AI suggestions and term hits in between" />
</p>

**AI Translation** (the sidebar entry and the workbench header use this name; the upstream project is called CAIT) adds a CAT workbench to the DSH Web UI and Desktop. It opens from a
left-sidebar entry, keeps one shared store behind the workbench and twenty-one MCP
tools, and covers the practical path from importing a source file to exporting a
translated document.

> **Tested with DSH `0.2.2-rc.1`.** AI Translation uses DSH's own model routes and
> credentials; it never asks for an API key. The internal fallback provider is
> still called `mock`, but the UI labels it **Glossary substitution (offline)**.

## Provenance and credits

This repository is a **modified fork of CAIT**, not an original project:

- **Upstream**: CAIT (`dsh-cait`) by **Jovi Lecca** — <https://github.com/JoviLecca/dsh-CAIT>, Apache-2.0.
- **This fork**: `@scottzhb-hue/dsh-ai-translation`, developed on top of upstream `1.1.8`; [OPTIMIZATIONS.md](OPTIMIZATIONS.md) lists 71 numbered changes (01–71, plus 45b), each marked with its source — "upstream baseline" means a change to a capability inherited from CAIT, everything else is new in this fork. Most notable: a **project layer** (multi-file briefs, shared TM/glossaries, project-level analysis / quote / report / delivery / time tracking), a delivery and business workflow (pre-delivery checks, batch actions, quotes, post-editing metrics, local endpoints), and a reworked, task-oriented UI.
- **Naming**: this fork shows up in DSH as **AI Translation** (Chinese 「AI辅助翻译」, Japanese 「AI翻訳」) — sidebar entry, workbench header and in-app hints all use that name; `CAIT` / `dsh-cait` appear only as the upstream project name.
- **License and attribution**: still Apache-2.0. [LICENSE](LICENSE) is kept verbatim; [NOTICE](NOTICE) keeps the upstream notice and adds this fork's information. Any redistribution must keep both files.
- **Thanks**: the vast majority of this code base is upstream work — the CAT workbench, translation memory, glossary, multi-format import/export and the 21 MCP tools are all Jovi Lecca's design and implementation. The upstream project's documentation and full release history are maintained in its own repository: <https://github.com/JoviLecca/dsh-CAIT>.


## Why AI Translation

Upstream CAIT gives you a solid CAT core: translation memory, glossary, multi-format import/export and a segment editor. This fork keeps that core and adds the layer a working translator actually bills for — plus fixes for the things that made it hard to use day to day.

| | |
|---|---|
| **A project layer (new)** | One client, one batch, one brief, one set of term bases = one project: shared brief and shared TM/glossary (documents can override), project-level analysis / quote / report / delivery package, a project stopwatch, document reordering, «Unfiled» and a cross-project «All documents» table. |
| **Delivery and business (new)** | Pre-delivery checks + one-click ZIP (targets, bilingual copies, term list, QA, analysis, comments, delivery note), batch actions filtered by state and risk, quotes priced by match band, post-editing keep-ratios, and a local OpenAI-compatible endpoint. |
| **Translation core fixes** | Same-paragraph merges unlocked (Shift forces cross-paragraph), DOCX splits that stay inside one paragraph, no more broken sentences at `Aug.` / `St.`, no stray spaces when joining CJK, select-to-create-term, and automatic draft recovery for unconfirmed targets. |
| **AI and cost** | Brief guidance after creating a document, instruction confirmation before pre-translation, conversations distilled into the project brief, vision-wrapper routes skipped with the real error surfaced, and token usage/cost at official peak and off-peak prices. |
| **A UI organised by task** | Opens on a home screen (paste / import / resume / continue working); New and Import appear on the project page only; the editor keeps Usage · Pre-translate · Find & replace · Deliver · More; a render error boundary and library loading with timeout and retry. |
| **Native to DSH** | A real sidebar panel, a main workbench, DSH theme tokens, and the same store for humans and the AI assistant. No iframe, no separate app. |
| **TM that explains itself** | Multiple TM libraries, mounted-only lookup, 101% context (ICE) matches, exact / near-exact / high / medium / low fuzzy grades, and automatic write-back on confirm. |
| **Real format coverage** | TXT, Markdown, DOCX, EPUB, TMX, CSV, SRT/VTT, PO, XLIFF 1.2/2.0/SDLXLIFF, HTML, JSON, XLSX, PPTX, and RTF. Legacy `.doc` / `.xls` / `.ppt` are converted to OOXML first, using the Microsoft Office installed on the machine that runs DSH — with macros forcibly disabled. |
| **Assistant-ready** | Twenty-one MCP tools share the open document and store, so the AI assistant (or any agent) can translate alongside you. |

## Quick start

1. Install it and open it from the **AI辅助翻译** row in the left sidebar.
2. On the home screen choose **Paste text** or **Import file**, then paste text or drop a source file.
3. Set the source and target languages.
4. Translate the current segment; the CAT assistant shows translation-memory matches, glossary hits,
   and an AI translation suggestion.
5. **Confirm & next** writes the pair to the default mounted TM.
6. Export target-only, bilingual, or a format-preserving document.

Typing in the editor is a draft and stays in memory. Confirming a segment (or an
explicit structural change) writes the snapshot. The open workbench polls the
Host revision every two seconds, so changes made by the AI assistant or an agent appear without a
manual reload.

## Features

The CAT capabilities listed below — translation memory, glossary, library workspace, alignment, the workbench, preprocessing and AI translation — are inherited from upstream CAIT 1.1.8. This fork adds the project layer, the delivery and business workflow, the AI workspace and a reworked UI. The upstream project's documentation and full release history live at <https://github.com/JoviLecca/dsh-CAIT>.

### This fork's recent releases

#### 1.2.60 — compatibility with DSH 0.3.0 (workbench failed to load)

- DSH 0.3.0 removed the old `connection.requestRejection` hook, so every server endpoint threw and the workbench showed "failed to load". Older DSH keeps the original same-origin check; from 0.3.0 on, the plugin relies on DSH's own web authentication. No translation data or UI features change.

#### 1.2.59 — pre-translation restart queue, project report naming, wide-sheet import

- Pre-translation: clicking Continue right after Stop is no longer swallowed — the request in flight finishes, then a new pass starts automatically.
- Project-level reports now follow the same naming rule as batch reports (project-document-Report-date.csv).
- XLSX import: a sheet without source/target headers is read cell by cell instead of only the first two columns; two-column sheets behave as before.

#### 1.2.55–1.2.58 — batch operations, undo import, collapsible CAT rail and source editing

Four releases folded into one (1.2.55–1.2.58 were packaged and installed but never published separately).

- Batch operations on the project detail, Transit and All documents tables: move / finalize / report / export / delete in bulk; reports merge into one file, exports into one zip.
- Undo this import: available on the home screen and the project page; only removes documents created by that import that are still unassigned, skipping any with translations.
- Row actions collapse to rename / order / finalize / ⋯; order includes move-to-top and move-to-bottom, and the ⋯ menu nests move and export.
- The CAT assistant can collapse to a narrow rail; clicking an entry expands it and switches to that tab.
- Every CSV now carries a UTF-8 BOM, so Excel on Chinese Windows stops garbling them; reports, finalize and export bundles follow "project-first-document-verb-date" naming.
- Import and assignment compare language pairs by language family (en ≡ en-GB ≡ en-US); the editor can edit the source text of a segment, locked segments are refused, and confirmed ones go back to translated with TM rows migrated.
- Server scripts changed, so restart DSH after upgrading.

#### 1.2.54 — finer dedupe, cleaner language lists, duplicate check

- **Sharper duplicate detection**: the same source text translated into British and American English can now coexist; an identical pair, or a pair that differs only in source-language variant (en / en-GB / en-US) with the same target, is still blocked by default and can be imported by force.
- **No more "General" language entries**: English, French, Portuguese and Spanish list only regional variants; Japanese, Korean, German, Russian, Arabic and Italian keep their base codes; a base code stored in older data still shows up as the current value.
- **Duplicate import dialog**: states which project holds the existing document and that the copy stays independent, with no translation merging.
- **"All documents" gains a Find duplicates button**: lists groups that share the same source text and target language — it never merges them.

#### 1.2.53 — Transit rename, format tags and library-wide dedupe

- The pseudo-project formerly called staging is now called Transit (中文「中转站」/ 日本語「中継所」); the default name migrates, custom names stay.
- Document lists show a small format tag, plus a dot when two rows share a name.
- Duplicate detection spans the whole library and compares source text plus target language family.
- Importing inside a project now stays on the project page instead of jumping into the editor.

#### 1.2.52 — Transit deletes and list refreshes

- Moving a document from a project into the Transit area no longer reports "the delete did not take effect": a move now verifies that the ownership changed, and only a permanent delete verifies that the document is gone.
- Deleting or moving a document refreshes both the project counts and the current project's document table; the Transit area (a pseudo-project) is refreshed too instead of being hardcoded out.
- The Transit-area delete dialog no longer offers "Move to Transit" — only "Delete permanently".
#### 1.2.51 — language pairs by language family, editable Transit pairs

- Language pairs are compared by language family now: `en`, `en-GB` and `en-US` accept each other, while `zh-CN` and `zh-TW` stay apart and the direction still has to match.
- A document in the Transit area can change its language pair from the language chip in the editor header; documents inside a project still follow the project.
- The language list offers the base codes again, prefixed with "General" (`General English · en`), so you can switch back from `en-US` to `en`.
- A blocked move now opens a confirmation dialog naming the document, both language pairs and the target project; the row action, the project checkboxes and the AI gate all use it.
- The language pair picked on the home screen is pre-filled into the import dialog.
- Fixes: the duplicate-import confirmation could be locked by the busy state; deleting a document from a project did not refresh the list; the English and Japanese Transit notes were still Chinese.
#### Added in 1.2.36 — an open-documents entry in every view

- The top bar now shows an **Open N** button in every non-document view (projects, libraries, alignment, home), in the same slot the document tabs occupy while editing. Click it to list the open documents with their progress, click a row to jump back to that document, or press × to close one without leaving the current page. The button is hidden when nothing is open.

#### Added in 1.2.35 — a readable preset dialog (includes 1.2.34)

- The preset dialog now opens fully folded: the learning block, the field block and all six field cards start collapsed, each card showing only its name plus a one-line summary.
- Subject / Audience / Tone are scrolling multi-line boxes instead of single-line inputs, so long text is no longer clipped on the right.
- The conflict choices now read **Keep existing / Use file / Merge both**, and the hint spells out what each one does. Every row has a **Diff** button and the header has **Compare all**: sentence-level "only in current" / "only in file" lists plus a two-column full-text view. Fields that are identical on both sides are no longer listed.
- The preset file template (DOCX / XLSX) uses the interface labels Subject / Audience / Tone / Notes / Do-not-translate / Style sample, English kept; older labels still import.

#### Added in 1.2.33

- **Preset fields are six stacked collapsible cards** (Subject / Audience / Tone / Notes / Do-not-translate / Style sample), each with a summary line, all inside the "Preset fields" fold.
- Field and learning-section labels renamed; the Transit note now lists supported vs unavailable actions.

#### 1.2.48 — fix: project language pair is restored on load, table alignment

- Project language pair no longer disappears after a restart: it is kept when projects are loaded, and old projects recover it from their first document.
- Project detail: the document name cell is vertically centred again, so rows line up when a long name wraps.
- All-documents table: the missing index-column width was added (the updated-at column no longer stretches) and the word count is computed instead of always showing 0.
#### 1.2.47 — feature: same-language segments, table index and search, import preview

- Mixed-language documents: segments whose source already equals the target language are tagged "same as target", with a one-click "Do not translate (copy source)" action; the batch panel gains a matching filter and action; confirming such segments no longer writes them into translation memory.
- Both document tables: the project tab gains an index column and search by document name; the all-documents tab gains an index column. Cell wrapping, row-action order and the delete button style are unified.
- HTML / MHTML imports: the document name comes from the page title and the title is kept as the first body segment.
- Files dropped on the home page open the import dialog first (per-file list, inline rename, language detection).
- The project picker disables projects whose language pair does not match.

#### 1.2.46 — fix: language gate, project batch, legacy formats, stale document ids

- Moving a single document into a project now enforces the language pair; the pair is read-only in in-project import and new-document dialogs.
- The project batch field survives saving and is shown in the project header.
- .doc / .xls / .ppt imports no longer fail with "file is empty".
- Batch import keeps only the first tab open; a failed assignment no longer switches views; stale document ids report "that document no longer exists".

#### 1.2.45 — fix: show the language pair before moving documents into a project

- Every row in the project picker now shows that project's language pair (e.g. `en → zh-CN`).
- Projects whose language pair does not match the selected documents are disabled and labelled "different language pair", so the rejection shows up before submitting.
- Projects without a language pair still accept any document.
- The lock itself (fixed pairs after creation, imports inheriting the project pair, no mixed directions) already shipped; this release only adds the hint and regression tests.
#### 1.2.44 — import preview list, per-file names and source-language detection

- Choosing files now lists every file before importing: uncheck to skip, rename in place (the name keeps its extension by default). The single "document name" box no longer covers a whole batch.
- The source language is detected from the script (CJK/Russian/Arabic…) and Latin stopword voting, and proposed; low-confidence guesses are marked. Inside a project, a mismatch with the project's source language is flagged per file.
- Duplicate detection compares content fingerprints only, so renaming a file does not create a second copy of the same source.

#### 1.2.43 — the pre-translation panel and main-content import (includes 1.2.42)

- Pre-translation moved inside the CAT assistant: opening the "Pre-translate" tab expands a pane with four counters (segments / confirmed / pre-translated / pending), a progress bar and stop. Stopping keeps the pane open and reports how many segments were filled and how many are left, with a "Continue" button; filled segments are already saved.
- HTML and MHTML import now keeps only the main article: navigation, footers and related lists are dropped, a short main container is still accepted when it covers more than half the page (typical for MHTML inner frames), and falling back to the whole page adds a "main area not recognised" notice.
- Quote settings came back to the project page (currency, unit, rate, minimum, five discount buckets); exported quote CSV uses Chinese headers with a BOM.
- Row actions on both document tables are now "order / move / finalize / report / export / rename / delete", with a visible danger style for delete; long titles wrap instead of pushing the next column.

#### 1.2.41 — finalize bundle, whole-project quotes, document delete, MHTML import

- Finalize: client / batch now fall back to the project settings; ticking the bilingual export packs the target file and the bilingual file into one zip.
- Quotes: new "quote whole project" action; the CSV is named after the project or the first document plus "等 N 篇"; words and characters are shown separately.
- Delete: the row action in a project offers "move to Inbox" or "delete permanently"; the all-documents page only offers permanent delete.
- MHTML (.mhtml / .mht) import: the visible web text only.

#### 1.2.40 — language names, single tab strip, instant rename and import fixes

- Chinese variants now read 简体中文 / 繁體中文（台灣）/ 繁體中文（香港）.
- The tab strip shows only the current document; the rest move into a "N more" menu.
- Renames show up immediately; duplicate imports are only blocked when the name AND the content match (and the default is still to import); HTML import keeps visible text only; Inbox gets the three entry points back; long document names wrap; the local-endpoint settings page hides the redundant routing block.

#### 1.2.39 — pretranslate, replace and batch moved into the CAT assistant

- The CAT assistant on the right of the editor now starts with three entries: Pre-translate, Find & replace (marked ↗, it still opens the original dialog) and Batch. They keep the same busy and inbox restrictions as the old toolbar buttons.
- The document toolbar therefore only keeps AI console, usage, back and settings.

#### 1.2.38 — per-document finalize, document-subset quotes, project batch

- Each document row has a Finalize action: it writes the translation in the source format (subtitles stay subtitles, spreadsheets stay spreadsheets) with an optional bilingual copy (DOCX / XLSX only).
- A quote panel above Delivery & time totals the whole project or a checked subset, with per-document subtotals and a CSV export; projects gained a batch field.
- Delivery and More were removed from the toolbar since batch, quote and export now live elsewhere.

#### 1.2.37 — project detail table cleanup

- The report column merged into the row actions behind one Report button; the Open button is gone and rename moved next to the document name.
- Move up / down folded into a Sort menu, export joined the row actions, and cells wrap instead of being clipped.

#### 1.2.32 — fixes for project name, move dialog and Transit copy

- New projects no longer show `[object Object]` as their name.
- The move dialog loads the project list first, so it no longer claims there are no projects.
- The language picker shows regional variants only; legacy `en` documents still render normally.
- The unfiled detail page explains what works there in its title card.


#### Added in 1.2.31 — memory backfill and tidy presets

- After moving a document into a project, confirmed segments can be copied into the project's default write memory; the dialog explains that memories are shared and the copy can be undone within 10 seconds.
- When the project has no default write memory, the dialog says so and asks before writing to the global memory.
- The six preset fields now sit behind a collapsible header, and a two-step "Clear preset" action was added.




### Translation memory

- Multiple TM libraries with id, name, mount state, and a default write library.
- **Context match (ICE) at 101%.** Each confirmation records the two neighbouring
  source sentences. A later segment with the same neighbours scores 101% and is
  graded `context`; identical text with different neighbours stays at 100%. A key
  keeps up to 8 context variants and always keeps the context-free one.
- Exact, near-exact, and three fuzzy bands:
  - `near_exact` compares a key that ignores digits, punctuation, and whitespace;
    it does not depend on a score cutoff.
  - `high_fuzzy` is `>= 0.85`, `medium_fuzzy` is `0.75–0.85`, `low_fuzzy` is
    below `0.75` (above the configurable floor, default `0.70`).
- Fuzzy scoring is lexical: 72% character-bigram Dice + 28% token Jaccard.
  Latin text uses words; CJK text uses individual characters. There is no
  stemming, synonym, or semantic matching.
- Lookups only see mounted libraries. `cat_submit_translation` accepts an optional
  `targetTmId`; an unmounted target is rejected with `TM_NOT_MOUNTED`.
- `bootstrap().tm.entries` is a 40-entry preview of mounted entries;
  `bootstrap().tm.count` is the mounted count and `bootstrap().tm.total` is the
  all-library count. Use `cat_lookup_tm` or the library modal for full data.
- TMX 1.4 `<tu>/<tuv>/<seg>` import/export. Inline TMX placeholders are flattened
  to plain text with an explicit warning. Context travels as
  `<prop type="x-context">`, so a CAIT round-trip keeps 101% matches.

### Glossary

- Multiple glossary libraries with mount state and a default write library.
- Live source highlighting and click-to-insert term chips.
- CSV/TSV import, per-term notes, source-language filtering, and a
  `caseSensitive` flag honored by both the workbench and `cat_lookup_glossary`.
- Language codes are canonicalized (`EN` → `en`, `ZH_cn` → `zh-CN`).
- Entries can be edited or deleted in any library, mounted or not; mount state
  only decides what the workbench searches and writes.
- **Terminology mining**: *Mine terms from the document* in the glossary toolbar
  lists candidates with occurrence counts, sample wording from memory, and a
  marker when the term is already known. Counting finds and ranks the candidates
  (Latin n-grams, repeated CJK substrings filtered by boundary entropy); you
  confirm the wording and add them. A model-assisted shortlist that can include
  single-occurrence proper nouns is included.

### Library workspace

`Projects` / `Libraries` / `Align` in the topbar switches between the translator
and the library manager. The library view needs no open document.

- One table for translation memory, one for glossaries, with paging
  (20/50/100/200, remembered), language filters, and a search that can be scoped
  to any combination of libraries.
- A side panel edits the selected entry in place, adds entries, and shows when a
  draft is unsaved.
- Translation memory exports to **TMX**; glossaries export to **TBX**, **CSV**, or
  **JSON**. Import and clear stay available in the same toolbar.
- The CAT assistant's library button opens this library view with the current
  search text already applied, so a lookup in the assistant continues in the full list.

### Alignment

`Align` builds a translation memory from two finished files: the source document and its translation, as
separate files in any supported format and any pair of languages.

- Cross-language scoring: shared anchors (numbers, `{0}` placeholders, URLs,
  capitalised names), length normalised per language, and paragraph structure.
  Word overlap is deliberately not used, because it cannot compare two languages.
- Blocked dynamic programming pairs 1:1, 1:0, 0:1, 2:1 and 1:2; rows are graded
  high / to review / doubtful and start selected only when they are high.
- Each row can be merged with the next, split on line breaks, or removed before
  writing; the target library is chosen in the toolbar, and identical entries are
  skipped rather than duplicated.

### Workbench

- Paragraph/sentence segmentation with a per-segment target editor.
- Segment states: **pending** → **translated** → **confirmed**, with the origin of
  each translation (`tm`, `mt`, `agent`, `manual`) kept alongside the text. The
  rail filters by state and search covers source, target, and suggestions.
- **Segment paging**: the rail pages through the filtered segments with a page
  size of 20/50/100/200 and a box to jump straight to a segment number. Jumping
  clears the filter when the target segment would otherwise be hidden.
- **Pre-translate** fills the whole document from exact TM matches and machine
  translation in batches of up to eight segments, carrying the document brief
  and neighbouring source sentences, and falls back to one segment at a time
  when a batch response is partial. It shows `done/total` and can be stopped
  between blocks. Confirmed and already-translated segments are never overwritten.
- **Translation brief** lives beside the document: domain, audience, tone, notes,
  do-not-translate terms, and a style sample. It is editable from the segment
  header and used by both pre-translation and AI translation.
- **Stacked review**: source, the AI translation / assistant baseline, and the editable target
  are laid out top to bottom, so each block gets the full pane width.
  **Confirm all** accepts every segment awaiting review after one confirmation
  dialog.
- Draft saving, confirm-and-next, previous/next navigation, and progress. The
  selected segment and the draft are persisted (debounced) so a restart resumes
  where you left off.
- **Repeated segments are mirrored**: confirming a sentence fills every other
  unconfirmed copy with the same source (`origin: auto`), editing a draft keeps
  them in sync, and *Fill repeated segments* does the whole document at once.
  Confirmed segments are never touched.
- Advisory QA markers in the rail and an export-time summary, graded **high /
  medium / low**: missing placeholders/tags, mismatched numbers, unused or
  forbidden glossary terms, empty targets, an untouched copy of the source,
  length drift, and one source with several translations. The QA tab lists
  findings and offers jump, copy-source, clear-target, and insert-term actions.
  Nothing is blocked and nothing is stored.
- **Undo confirmation.** A confirmed segment can be unconfirmed back to
  `translated`; its text and TM entry stay in place. Editing a confirmed segment
  revokes the confirmation automatically, and confirming it again updates the
  same TM entry.
- Document tabs; closing a tab does not delete the document. Reopen it from the project detail or from **Continue working** on the home screen.
- Interface language switch in **Settings → Interface**: *Follow DSH language*
  (default), 简体中文, English, or 日本語. It applies to the workbench and the
  sidebar label right away, and changes only the AI Translation UI — never the document's
  source or target language.
- The trash dialog beside the picker deletes one closed document or all closed
  documents; deletion is permanent and does not touch TM, glossary, or other
  documents.
- Re-importing identical content in the same format reuses the existing document
  instead of creating a duplicate. The fingerprint covers languages, source,
  format, and exchange metadata.
- Responsive density: the workbench measures its DSH panel and applies a damped
  `--cait-u` multiplier of 1×–1.45×. A 1600×900 panel renders at ~1.17× and a
  maximized 4K panel stops at 1.45×, which keeps large windows close to the host
  UI and leaves room for the three review columns.
- The workbench follows the host light/dark theme, including native controls
  (`color-scheme`), so selects, checkboxes, and scrollbars match the panel.

### Preprocessing

Imported source text passes through a preprocessing stage before segmentation:

- Collapse repeated spaces and tabs, trim indentation, and merge consecutive
  blank lines.
- Remove zero-width characters and stray control characters.
- Placeholder tokens (`{1}`, `{2}`, …), punctuation, casing, and paragraph order
  are left untouched, so XLIFF/HTML/EPUB inline markup still round-trips.
- The three steps are independently switchable in **Settings → Preprocessing** and
  are persisted with the other settings. They apply to new imports and
  `createDocument` calls; existing documents are not rewritten.

### AI translation

The **AI console** (`Ctrl+Shift+A`, left of the “usage” button in the toolbar) keeps the routes, switches, context windows and injection settings for AI translation, AI review and the AI assistant in one place. The dialog has two scopes — “this project” and “global default”: a project stores only the keys you changed and inherits the rest. Defaults are 3 before / 0 after for AI re-translation, 3 / 1 for AI review and 0 / 0 for the assistant, with a combined cap of 8 segments and 600 characters each. While a document still sits in “uncategorised”, pre-translation, AI re-translation, review, the assistant and the console first ask you to assign it to a project, then resume the action you started.

AI Translation does not own an endpoint or key. The selector is built from DSH:

- `ctx.llm.listProviders()` supplies registered provider routes.
- `ctx.loader.entries()` is consulted for `config.providers` when available.
- `ctx.llm.listModels(provider)` supplies model ids; AI Translation selects the first model
  by default.
- `ctx.llm.stream({ provider, model, messages, temperature, purpose: 'cait-mt' })`
  performs the call; AI Translation concatenates `text-delta` chunks. Batch pre-translation
  uses `purpose: 'cait-mt-batch'` and asks for a JSON array keyed by position;
  both paths include the document brief, the neighbouring source sentences, and
  the usable/forbidden glossary rules in the prompt.

If no usable route exists, the selected route disappears, or it has no models,
CAIT falls back to offline glossary substitution and says so in the UI and in the
`cat_suggest_mt` result. Stream failures are logged in the Host with
provider/model/code/status; the client receives only `MT_PROVIDER_FAILED`.

## Supported formats

| Format | Import | Export | Notes |
| --- | :---: | :---: | --- |
| TXT / Markdown | ✅ | ✅ | Paragraph and sentence segmentation |
| CSV | ✅ | ✅ | Comma, semicolon, tab, or pipe delimiter auto-detected; source/target column by header name or 1-based number; existing bilingual export |
| DOCX | ✅ | ✅ | Body paragraphs; table blocks are excluded from import. Export patches the original package, keeping styles, numbering, images, headers, tables, and layout. |
| EPUB | ✅ | ✅ | EPUB 3 spine order; XHTML text blocks with inline markup kept as tokens and patched back into the retained package. DRM-protected, fixed-layout, and scripted EPUBs are not supported. |
| TMX 1.4 | ✅ | ✅ | Common `<tu>/<tuv>/<seg>` subset; inline markup flattened with warning; context kept in `<prop type="x-context">` |
| SRT / WebVTT | ✅ | ✅ | One cue per segment, timings/settings/identifier retained; semantic tags kept; invalid ranges rejected |
| PO | ✅ | ✅ | Contexts, plural forms, translator comments, obsolete `#~` entries |
| XLIFF 1.2 | ✅ | ✅ | Inline tags become `{n}` tokens; missing tokens block confirmation |
| XLIFF 2.0 | ✅ | ✅ | Basic `<unit><segment><source>/<target>` subset |
| SDLXLIFF | ✅ | ✅ | Basic XLIFF 1.2 path; SDL-specific extensions are not round-tripped |
| HTML | ✅ | ✅ | Text blocks and inline tags preserved; document CSS/layout is not rebuilt |
| JSON | ✅ | ✅ | String-path subset; object/array structure preserved via a template; keys and numbers are not translated |
| XLSX | ✅ | ✅ | All worksheets; source/target columns (or headers); source-preserving patch keeps styles, merges, and other sheets; formulas are skipped |
| PPTX | ✅ | ✅ | Source-preserving export; requires the imported `.pptx` package. Body text and speaker notes; charts/SmartArt not imported. |
| RTF | ✅ | ✅ | Basic paragraphs, `\uN`, `\'hh`, control words; original styling not round-tripped |

\* PPTX export fails with `PPTX_SOURCE_REQUIRED` when the retained source package
is missing rather than silently producing an unformatted deck.

Exchange metadata (subtitle timings, PO contexts/plurals/comments, XLIFF ids and
inline token maps, JSON paths/templates, XLSX rows, PPTX slide/paragraph positions,
EPUB spine hrefs and block indexes) is stored on the document/segments and persists
in the snapshot.

### PDF is not supported

CAIT does not import PDF, and future releases will not add PDF support. PDF is a
fixed-layout print format: it has no logical paragraphs, reading order, or inline
markup. Text extracted from it is fragmented across drawing operations, loses
headings, tables, and inline emphasis, and produces segments that are poor input
for translation memory and MT — in other words, PDF is extremely unsuitable for
AI-related work.

To translate PDF content, convert it to a supported format first, for example:

```sh
pandoc input.pdf -t docx -o output.docx   # or -t html, -t markdown
```

Adobe Acrobat's **Export to Word/HTML**, LibreOffice, or any other converter that
produces DOCX, HTML, EPUB, or plain text works too. Scanned PDFs need OCR before
conversion; CAIT has no image OCR stage.

## Install

CAIT installs as a DSH bundle; the published package name is `@scottzhb-hue/dsh-ai-translation` and the
plugin itself shows up as **AI辅助翻译** in the left sidebar. The in-app plugin
manager owns the `desktop` profile, so use it rather than editing the profile's
`package.json`.

> `plugin_manager …` is a **DSH tool call** — ask the agent to run it, or paste the same spec into the in-app plugin manager. It is not a shell command.

### From npm

In DSH Desktop (or any profile with the `plugin_manager` tool):

GitHub Packages needs `@scottzhb-hue:registry=https://npm.pkg.github.com` in `.npmrc` plus a token that can `read:packages`; installing straight from this repository (the `github:` spec below) needs no registry auth.

```text
plugin_manager install_bundle target: @scottzhb-hue/dsh-ai-translation
```

Pin a release with `@scottzhb-hue/dsh-ai-translation@1.1.1`, or ask for the newest one with
`@scottzhb-hue/dsh-ai-translation@latest`. The manager resolves the registry package, applies the bundle
patch, and activates the plugin — no hand-written profile rows.

One-time registry setup (PowerShell) — run it once, then the command above works:

```powershell
# Register GitHub Packages in the user-level .npmrc (token needs read:packages)
$secure = Read-Host "GitHub token (read:packages)" -AsSecureString
$token  = [Runtime.InteropServices.Marshal]::PtrToStringBSTR(
            [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
$npmrc  = Join-Path $env:USERPROFILE ".npmrc"
Add-Content -LiteralPath $npmrc -Value "@scottzhb-hue:registry=https://npm.pkg.github.com"
Add-Content -LiteralPath $npmrc -Value "//npm.pkg.github.com/:_authToken=$token"

npm.cmd view "@scottzhb-hue/dsh-ai-translation" version --registry=https://npm.pkg.github.com
```

Once `npm view` prints a version, go back to DSH and run the `plugin_manager install_bundle …` call. Treat
the token like a password: keep it in `.npmrc` only and give it an expiry date.

With a CLI-managed profile:

```sh
dsh plugin --profile web add @scottzhb-hue/dsh-ai-translation
```

Replace `web` with your profile name, and restart `dsh web` if your host
requires it.

### From this repository

GitHub:

```text
plugin_manager install_bundle target: github:scottzhb-hue/dsh-ai-translation
```

Local checkout:

```text
plugin_manager install_bundle target: /absolute/path/to/dsh-ai-translation
```

Then reload DSH. The **AI辅助翻译** entry appears in the left sidebar.

### From source

```sh
git clone <this-repository> dsh-ai-translation
cd dsh-ai-translation
npm run build:client
```

For a local `--patch` overlay, add a row pointing at this directory:

```yaml
# _dev/cait.patch.yml
- insert:
    - id: cait-dev
      name: 'C:\absolute\path\to\dsh-ai-translation'
```

```powershell
dsh web --patch C:\absolute\path\to\dsh-ai-translation\_dev\cait.patch.yml
```

`--patch` is a launcher option; place it after the app name (`web`) and before
any app arguments. Use either the overlay or the installed bundle in a profile,
not both.

## Configuration

| Option | Default | Meaning |
| --- | --- | --- |
| `dataDir` | `""` | Directory for `store.json` and `sources/`. Empty means `$DSH_HOME/cait`. Absolute, relative, and `~/...` paths are accepted. |

```yaml
- id: dsh-ai-translation
  name: "@scottzhb-hue/dsh-ai-translation"
  config:
    dataDir: 'D:\CAT\cait-data'
```

The snapshot stores documents, open tabs, TM, glossary, libraries, mounts, and
non-secret settings. Imported DOCX/PPTX/EPUB source packages live in `sources/`.

In-app settings (**Settings**) live in the snapshot rather than in the YAML
above: source/target language, fuzzy threshold, TM result limit, MT
route/model/temperature, and the interface language (`uiLang`: `auto` | `zh` |
`en` | `ja`, default `auto` = follow the DSH locale).
Segment confirmations use a strict write: if the snapshot cannot be written, the
confirm fails with `PERSISTENCE_FAILED` (503) and rolls back the in-memory
confirmation. Other structural edits remain best-effort and surface
`bootstrap().storage.error` in the workbench banner.

If the snapshot is corrupt or has an unknown version, CAIT logs a warning, moves
it to `store.json.corrupt-<timestamp>`, and starts empty instead of failing
activation. Version-1 and version-2 snapshots are migrated to version 3 with
default TM and glossary libraries; a version-2 draft that had text but was never
confirmed becomes `translated` with `origin: manual`.

## MCP tools

The twenty-one tools are called by the AI assistant and by DSH agents; they share the same `CatStore` as the UI.

| Tool | Purpose |
| --- | --- |
| `cat_get_segment` | Current segment with TM matches and glossary hits |
| `cat_submit_translation` | Confirm a target, write to a mounted TM (optional `targetTmId`), advance |
| `cat_lookup_tm` | Graded TM lookup across mounted libraries |
| `cat_lookup_glossary` | Query mounted glossaries; honors `caseSensitive` |
| `cat_list_documents` | List documents and progress |
| `cat_switch_document` | Select the active document |
| `cat_suggest_mt` | AI translation via the selected DSH route, or the explicit offline fallback |
| `cat_pre_translate` | Fill one block from translation memory + AI translation, skipping confirmed/translated segments; returns `next` |
| `cat_get_segments` | Bounded segment window with status, origin, and suggestions |
| `cat_confirm_segments` | Confirm a list of indices, a window, or everything awaiting review |
| `cat_propose_translation` | Leave a suggestion plus a reason without touching the confirmed target |
| `cat_align` | Align two texts and report high / to-review / doubtful pairs |
| `cat_consistency_report` | Group repeated sources that carry different translations |
| `cat_term_candidates` | Mining shortlist, including one-off proper names, with type/confidence and evidence |
| `cat_get_brief` | Read the document brief before translating |
| `cat_set_brief` | Update brief fields, or clear the whole brief |
| `cat_get_context` | Brief, current segment, previous/next sources, and paragraph around a segment |
| `cat_unconfirm_segment` | Revoke a confirmation without deleting the text or TM entry |
| `cat_concordance` | Search every mounted TM for a word or phrase in source or target |
| `cat_add_terms` | Add accepted terminology to a library in one batch |
| `cat_review` | Ask the model for structured review suggestions; never writes the document |

The AI assistant (or an agent) can therefore draft a whole document without clicking in the UI:
`cat_pre_translate` with `from: next` until `next` is `null`, then
`cat_get_segments` to review, then `cat_confirm_segments` to accept. For
terminology it reads `cat_term_candidates`, judges the shortlist, and writes the
result with `cat_add_terms`.

The workbench and tools share one `CatStore`, so the AI assistant can translate the same
document the user has open.

## Architecture

```mermaid
flowchart LR
  UI["DSH Web UI<br/>(sidebar + workbench)"] --> Client["client.js<br/>generated Web bundle"]
  Client --> API["/cait/api/rpc<br/>same-origin JSON"]
  Tools["21 MCP tools"] --> Store["CatStore"]
  API --> Store
  Store --> Snapshot[("store.json<br/>+ sources/")]
```

- **Host** (`index.js`, `lib/`) owns the store, persistence, import/export, tools,
  and the private API.
- **Client** (`client/`) is plain React loaded through DSH's module loader and
  rendered into `sidebar.panellist` and `main`. It styles only with
  `--dsw-alias-*` tokens.
- `client.js` is generated; edit `client/*.js` and run `npm run build:client`.

<details>
<summary><strong>Project layout</strong></summary>

```text
cait/
├─ index.js                 # Host half: store + tools + private API
├─ client.js                # generated Web bundle (do not edit)
├─ client/                  # Web half sources
│  ├─ index.js              # slot + locale wiring
│  ├─ helpers.js            # pure helpers, no imports
│  ├─ rpc.js                # fetch wrapper + transport errors
│  ├─ errors.js             # error code → message lookup
│  ├─ react.js              # the only module that imports React
│  ├─ styles.js             # CSS + px→var(--cait-u) scaling
│  ├─ locales.js            # ZH/EN/JA dictionaries (1031 keys each)
│  ├─ components/           # one module per surface
│  └─ workbench/            # controller.js (state) + workbench.js (view)
├─ lib/                     # Host modules; the file map is OPTIMIZATIONS.md, appendix B
│  ├─ store.js              # CatStore facade, applies store-mixins.js
│  ├─ store-mixins.js       # single registry of store modules
│  ├─ api.js                # private RPC + the only mutation list
│  ├─ tools.js              # 21 MCP tools
│  └─ …                     # documents, segments, libraries, formats, persistence
├─ scripts/                 # build, contract checks, test runner, bench
├─ locale/{en,zh,ja}.json   # package metadata strings only
├─ docs/                    # Marketplace detail pages (DETAIL.zh / DETAIL / DETAIL.ja)
└─ _dev/                    # test suites + fixtures
```

Module responsibilities, the dependency direction, and the rules for adding a
store method, an RPC handler, a format, or an error code live in
[`OPTIMIZATIONS.md`](OPTIMIZATIONS.md) (appendix B and each chapter's
“实现” section). Keep this sketch short so it cannot rot.

</details>

## Development

Requires Node.js 22+ and DSH `0.2.x`. Tested with DSH `0.2.2-rc.1` and Node
`26.7.0`.

```sh
npm install               # once
npm run build:client      # regenerate client.js from client/
npm test                  # the 13 suites in _dev/
npm run check:publish     # the artefact gate CI runs (every packaged module parses as ESM)
```

Contract checks:

| Step | What it proves |
| --- | --- |
| `check:locales` | ZH/EN/JA have the same 1031 keys and the same `{placeholders}`; strict by default, so dead keys fail |
| `check:errors` | every error code raised in `lib/` resolves to a message |
| `check:store` | every store mixin is registered and no name is shadowed |
| `check:formats` | every export format and import extension is wired and offered |
| `check:shared` | client and server agree on shared constants |
| `check:tokens` | every `--dsw-*` token used in `client/` exists in the DSH snapshot (`--refresh` updates it) |
| `check:api` | every RPC handler exists on the store and every client call exists |
| `check:client` | `client.js` on disk equals what `client/` builds |
| `check:undef` | no undefined identifiers in the sources |
| `test` | 13 suites in `_dev/`, run one process at a time |

CI (`.github/workflows/publish-github-packages.yml`) runs `check:publish` only, on
`v*` tags: it parses every packaged module as ESM with
`--experimental-vm-modules`, which catches unloadable artefacts without running
the UI suites.

`npm run bench` measures the scale paths (`--segments 20000 --tm 10000` by
default); use it before changing anything the numbers depend on.

The import/export fixtures are `_dev/sample.docx`, `_dev/sample-table.docx`, and
`_dev/sample-format.docx`; regenerate them with the matching
`python _dev/make-*.py` scripts.

### Releasing

Releasing takes two steps, both scripted in this repository:

1. **Tag and push** (`v` plus the `package.json` version). Pushing the tag runs
   `.github/workflows/publish-github-packages.yml`, which first runs
   `check:publish` and then publishes the same version to GitHub Packages
   (`@scottzhb-hue` scope). The workflow is idempotent: if the version already
   exists it skips publishing instead of failing.
2. **Create a Release and upload the package.** The Release asset is always named
   `dsh-ai-translation.tgz`; its digest is what the marketplace verifies. Build it
   with `npm pack`, whose `prepublishOnly` rebuilds `client.js` and runs
   `check:publish`, so a release cannot ship a stale bundle or a failing contract.

The marketplace installs from the Release asset, not from the npm package; the
two versions and contents must stay identical.

## Security model

- The Host API is mounted at `/cait/api`, restricted to same-origin/trusted
  requests by `ctx.connection.requestRejection`.
- RPC bodies are JSON, capped at 32 MB, and return `413 BODY_TOO_LARGE` beyond
  that.
- `clearTM` / `clearGlossary` require `params.confirm === true` in addition to
  the browser trust check; the UI asks before sending it.
- AI Translation never receives, stores, or returns an API key. DSH credentials stay inside
  the selected provider adapter.
- Persistence is one snapshot with last-write-wins semantics; it is not a
  multi-user journal.

## Known limits and roadmap

- No PDF import; PDF is intentionally out of scope (see
  [PDF is not supported](#pdf-is-not-supported)). No image OCR yet.
- EPUB import follows the spine and body XHTML text blocks; DRM-protected,
  fixed-layout, scripted, and MathML-heavy books are not supported.
- DOCX import covers body, tables, headers, footers, footnotes, and endnotes;
  fields, alt text, and tracked deletions still stay in the source language.
- Mixed-run DOCX/PPTX paragraphs inherit the first run's formatting.
- PPTX import covers body text and speaker notes, not charts or SmartArt.
- XLSX export needs a target column to patch; formula cells are skipped, and a
  workbook imported by an earlier release has no retained source to patch.
- Nested YAML supports mappings, sequences, scalars, block scalars, and
  comments; anchors, aliases, merge keys, and flow collections are rejected
  with `LOCALIZATION_YAML_UNSUPPORTED`.
- HTML/RTF export does not round-trip original styling; JSON translates string
  values only.
- TM matching is lexical, not semantic; no stemming, synonyms, or embeddings.
- One translation per source text per context: a repeated sentence keeps a
  separate variant for each surrounding pair, capped at 8 variants per key, and
  reuses the generic entry when the neighbours differ.
- TM context is the two neighbouring source sentences only; the document brief
  and project metadata are used by MT prompts but are not part of TM scoring.
- TBX and JSON glossary exports are one-way; only TMX and CSV import back.
- The workbench UI ships in Chinese, English, and Japanese, switchable in
  Settings; this README ships in English, Simplified Chinese, and Japanese, and
  the English version is the source of truth.

Next candidates: multimodal image/vision input through DSH routes, Office paragraph mapping for merge/split, and a subtitle waveform.

## Changelog and versioning

See [CHANGELOG.md](CHANGELOG.md). This fork has been numbered independently since `1.0.1`: `1.0.x` brought the plugin into DSH, settled the trilingual naming and set up the release pipeline; `1.1.x` completed the delivery package, batch actions, quoting, local endpoints and post-editing metrics; `1.2.x` introduced the project layer, reports and delivery bundles, the AI workspace, the AI console and the preset system. The current release is `1.2.59`. The two numbering schemes are unrelated: upstream CAIT's release history (including `1.1.8` and earlier) is maintained only in <https://github.com/JoviLecca/dsh-CAIT>; this repository does not list those releases and does not reuse their numbers.

> **License:** Apache License 2.0 — see [LICENSE](LICENSE). Redistributions must
> retain the attribution in [NOTICE](NOTICE).
