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
  <img alt="Tests: 17 suites" src="https://img.shields.io/badge/tests-17%20suites-brightgreen.svg" />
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
- **This fork**: `@scottzhb-hue/dsh-ai-translation`, based on upstream `1.1.8`, with 43 documented enhancements (numbered 01–43) in [OPTIMIZATIONS.md](OPTIMIZATIONS.md) — most notably a **project layer** (multi-file briefs, shared TM/glossaries, project-level analysis / quote / report / delivery / time tracking), a delivery and business workflow (pre-delivery checks, batch actions, quotes, post-editing metrics, local endpoints), and a reworked, task-oriented UI.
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

### This fork's three most recent releases

#### Added in 1.2.31 — memory backfill and tidy presets

- After moving a document into a project, confirmed segments can be copied into the project's default write memory; the dialog explains that memories are shared and the copy can be undone within 10 seconds.
- When the project has no default write memory, the dialog says so and asks before writing to the global memory.
- The six preset fields now sit behind a collapsible header, and a two-step "Clear preset" action was added.


#### Added in 1.2.30 — reminders, resources and fewer entries

- The CAT sidebar and the uncategorised-document AI note now share one "Reminder" button that expands the library policy (hit: mounted libraries only; write: confirming never writes the memory; edit: importing or clearing affects every project that mounts them).
- Uncategorised documents get a "Move" button in the title row, next to "Export"; the reminder no longer duplicates that entry.
- "Libraries" is renamed "Resources" across the navigation, buttons and copy.
- The duplicate "AI assistant" tab is removed from the CAT sidebar; the quick bar and the assistant dialog title now use the accent colour.

#### Learn help and doc numbers in 1.2.29

- A **Help** button next to “learn from reference files” explains the three modes, the default “fill gaps only” merge, the priority order, the quota and the learning history.
- Documented numbers now match the release: 17 test suites, 43 enhancements (01–43) and 1109 locale keys.
