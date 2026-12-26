# dsh-ai-translation 本地优化清单

> 发布名：`@scottzhb-hue/dsh-ai-translation@1.2.60`
> 上游：CAIT `dsh-cait@1.1.8`（作者 Jovi Lecca，Apache-2.0）→ 本分支 <https://github.com/scottzhb-hue/dsh-ai-translation>
> 基线：DSH Desktop `0.2.2-rc.5`，profile `desktop`，数据目录 `%USERPROFILE%\.dsh\cait\`
> 最后更新：2026-12-26

这份文档登记本分支相对上游 CAIT 1.1.8 的全部本地改动。**按主题分组**，每组先一句话说明“译员能得到什么”，再逐条写动机、实现位置、验证方式与边界。

### 术语约定

全文统一使用**当前版本（1.2.60）的界面用词**，历史章节也一并改成现名，不再保留旧称：「未分类」→「中转站」、「记忆库」→「翻译记忆库」、「机器翻译 / MT」→「AI 翻译」、「本地 MT」→「本地端点」、「识图包装」→「图像识别路由」、「AI 助手 / agent」→「AI 助理」、「已翻译」→「已译待确认」。只有记录改名本身的条目（如第 65 章）保留「原「未分类」」这种说明。

总览表新增「来源」列：「上游基线」＝对 CAIT 1.1.8 已有能力的改动或增强；「本分支新增」＝CAIT 没有、由本分支新加的能力。

阅读建议：

- 想快速知道改了什么 → 看下面的「一、总览」表；
- 想知道某条怎么做、改在哪个文件 → 按编号跳到对应章节；
- 想发版/排查 → 看「九、维护与发布须知」。

> ⚠️ 已装副本（profile 的 `node_modules`）是 DSH 启动时按 lockfile 重装的产物，直接改会被 `file:` tgz 覆盖。改代码只走「仓库副本 → `npm pack` → `_packages\` → `remove_bundle` + `install_bundle`」，详见第九章。

## 一、总览

| 编号 | 来源 | 主题 | 对译员意味着什么 | 主要改动位置 |
|---|---|---|---|---|
| 01 | 上游基线 | 句段合并放行（同段落、Shift 跨段落、中英拼接、缩写识别） | 被缩写点号切碎的句子可以合回去，中英混排不再多空格 | `lib/segment-edit.js`、`lib/segmenter.js`、`lib/export-document.js`、`client/components/editor.js` |
| 02 | 上游基线 | DOCX 同段落拆分 | 一句原文里两句译文能拆开，导出仍写回同一个段落（`<w:br/>`） | `lib/segment-edit.js`、`lib/export-document.js` |
| 03 | 本分支新增 | AI 对话框（新建后 brief / 预翻译前 / 顶部常驻指令条） | 能用对话补 brief、问术语、让 AI 直接改译法 | `lib/ai-chat.js`、`lib/api.js`、`client/components/dialogs.js` |
| 04 | 本分支新增 | 选中即建术语（右键 / Ctrl+Alt+T） | 读到生词当场入库，不用切到库页面 | `lib/term-capture.js`、`client/components/editor.js` |
| 05 | 本分支新增 | 未确认译文自动暂存 | 崩溃或误关后译文还能找回 | `lib/draft-recovery.js` |
| 06 | 上游基线 | 路由健壮性（跳过图像识别路由、真实错误透出） | 模型报错时能看到原因，而不是“转圈” | `lib/mt.js`、`lib/routes.js` |
| 07 | 本分支新增 | Token 消耗统计与预估费用 | 每次调用花了多少、累计多少，心里有数 | `lib/usage.js`、`lib/pricing.js`、`client/components/usage.js` |
| 08 | 本分支新增 | AI 消息形状防御 + 整理为项目说明 | 模型返回怪格式不崩；对话结论一键写回 brief | `lib/ai-chat.js`、`client/components/dialogs.js` |
| 09 | 上游基线 | 界面名称统一（CAIT → AI辅助翻译） | 界面上不再出现上游旧名 | `client/components/shell.js`、`locale/*.json` |
| 10 | 上游基线 | 插件图标重制 | 与上游 CAIT 一眼区分 | `icon.svg`、`client/components/base.js` |
| 11 | 上游基线 | 旧版 Office 导入（.doc/.xls/.ppt） | 老客户发来的旧格式也能直接开 | `lib/legacy-office.js`、`lib/import-file.js` |
| 12 | 上游基线 | 术语库导入/导出入口 | 术语表能带着走，不必手工整理 | `lib/library-view.js`、`client/components/panels.js` |
| 13 | 本分支新增 | 插件详情页本地化 | 市场页有中/英/日说明与插图 | `docs/DETAIL*.md`、`locale/*.json` |
| 14 | 本分支新增 | 交付包与交付前检查 | 交稿前一次看清空译/未确认/高危，并打包交付 | `lib/deliver.js`、`lib/zip.js` |
| 15 | 本分支新增 | 批量动作与筛选 | 未确认、风险句、重复句一次处理 | `lib/batch.js` |
| 16 | 本分支新增 | 本地端点（OpenAI 兼容） | 保密项目可接本机模型 | `lib/mt-local.js` |
| 17 | 本分支新增 | 报价单 + 译后编辑度量 + 项目/批次标签 | 报价有据可依，返工投入可量化 | `lib/quote.js`、`lib/workflow.js` |
| 18 | 本分支新增 | 项目（project）层 | 多文件共享 brief / TM / 术语库，项目级分析、报价、报告、交付与工时 | `lib/projects.js`、`client/components/projects.js` |
| 19 | 本分支新增 | 欢迎页、项目内建文档、可见失败 | 打开插件先看清“从哪开始”；出错不再白屏 | `client/components/home.js`、`client/components/error-boundary.js` |
| 20 | 上游基线 | 打开/关闭文档与加载兜底 | 关文档回到项目；库和项目有超时与重试 | `client/workbench/controller.js`、`client/components/pages.js` |
| 21 | 上游基线 | 顶栏按场景分组 | 项目页才有新建/导入；编辑器只留常用动作 | `client/components/shell.js` |
| 22 | 上游基线 | 欢迎页单入口 + 「继续工作」列表 | 粘贴与导入合成一张卡；最近项目/文档合成一张表 | `client/components/home.js` |
| 23 | 上游基线 | 项目详情重排 | 文档清单上提放大，设置收进可折叠分区 | `client/components/projects.js`、`client/styles.js` |
| 24 | 上游基线 | 项目详情崩溃修复（hooks 顺序） | 点“项目”不再崩 | `client/components/projects.js` |
| 25 | 上游基线 | 独立弹窗、文档排序与移动、库详情对话框 | 新建/导入各自独立；文档可上下移、跨项目移；库条目在对话框里改 | `client/components/forms.js`、`client/components/projects.js`、`lib/projects.js` |
| 26 | 上游基线 | 统一导入器、导入进度与取消、整批归属 | 欢迎页与项目页的导入完全一致；多选导入可取消 | `client/components/forms.js`、`client/workbench/controller.js` |
| 27 | 本分支新增 | 项目头部、报告与「回到上次界面」 | 头部五项操作一步直达；报告/导出就地选格式；重开插件回到离开时的界面 | `client/components/projects.js`、`client/rpc.js`、`client/workbench/controller.js`、`lib/xlsx.js` |
| 28 | 上游基线 | 项目列表收窄、名称换行与移动交互统一 | 左侧列表更窄、长名称不被截断，移动只有一个入口 | `client/components/projects.js`、`client/styles.js`、`client/workbench/controller.js` |
| 29 | 本分支新增 | AI 工作区（预翻译 / AI 重译 / AI 审校）与标题整行可点、动作胶囊 | 三张卡并排给出建议、重译与审校；点标题任意处即可展开 | `client/components/editor.js`、`client/workbench/revise.js`、`lib/revise.js`、`lib/review.js` |
| 30 | 上游基线 | 翻译预设对话框：归纳区与模式控件 | 从参考文档归纳预设，模式一眼可选 | `client/components/dialogs.js`、`lib/brief-learn.js` |
| 31 | 本分支新增 | 预设文件的导入与导出 | 预设能存成 DOCX 模板带团队间流转 | `lib/preset-file.js`、`lib/preset-methods.js` |
| 32 | 上游基线 | CAT 助手分色折叠、术语按光标插入、预设三源合并 | 计数一眼分辨；术语插在光标处并按目的语补空格；AI 写回不再冲掉手工内容 | `client/components/panels.js`、`client/workbench/insertion.js`、`lib/brief.js` |
| 33 | 上游基线 | 计数配色失效：DSH token 的真实取值 | 记住 `brand-primary` 是墨色、不存在的 token 会被整条丢弃 | `client/styles.js` |
| 34 | 本分支新增 | 死 token 治理 | 引用 DSH 不存在的 token 会立刻失败，不再静默丢样式 | `scripts/check-tokens.mjs`、`scripts/token-allowlist.json` |
| 35 | 本分支新增 | AI 控制台：两层配置、上下文预算与中转站门禁 | 每个项目可单独调 AI；中转站文档先归属再执行 | `lib/ai-config.js`、`lib/ai-console.js`、`client/components/ai-console.js` |
| 36 | 上游基线 | AI 控制台首帧草稿 | 数据没到就挂载不再把 0 写进项目覆盖 | `client/components/ai-console.js`、`client/workbench/controller.js` |
| 37 | 上游基线 | 文案的指代方向与被遮住的失效控件 | 说明指向正确的字段，本地端点启用时不再给互相矛盾的提示 | `client/locales.js`、`client/components/ai-console.js` |
| 38 | 上游基线 | 设置页文案与实现对齐 | 设置页只描述它真正管的东西，AI 设置统一指向 AI 控制台 | `client/components/dialogs.js`、`client/locales.js` |
| 39 | 本分支新增 | 死键检查：三种引用写法与允许清单 | 删功能后残留的文案键会被检查出来 | `scripts/check-locales.mjs`、`scripts/lib/locale-usage.mjs` |
| 40 | 本分支新增 | 当前句段跟随、品牌名节点与入口收拢 | AI 对话跟着当前句段走，品牌名不被误当术语；CAT 入口收进一处 | `client/components/editor.js`、`client/components/panels.js` |
| 41 | 本分支新增 | 中转站暂存区、文档改名与顶栏返回 | 未归属文档有固定去处；改名即时生效；顶栏能回到项目 | `lib/projects.js`、`client/components/projects.js`、`client/workbench/controller.js` |
| 42 | 本分支新增 | 语言对：规范标签、项目锁定与可读下拉 | 语言只按规范标签存，项目锁死后文档不能各写各的 | `client/components/language-field.js`、`lib/projects.js` |
| 43 | 本分支新增 | 预设归纳：多份参考、合并策略与项目配额 | 能拿多份参考归纳 brief，字段冲突可选策略 | `client/components/dialogs.js`、`lib/brief-learn.js` |
| 44 | 本分支新增 | 参考文件归纳的帮助入口 | 归纳卡旁边直接看到「怎么做」 | `client/components/dialogs.js`、`client/locales.js` |
| 45 | 本分支新增 | 提醒按钮：把策略说明从常驻改成按需 | 说明不再长期占版面，需要时再展开 | `client/styles.js`、`client/components/shell.js` |
| 45b | 本分支新增 | 补写记忆库：共享写入、二次确认与撤销 | 确认译文同时入库，可撤回 | `lib/documents.js`、`client/workbench/controller.js` |
| 46 | 上游基线 | 小修三则：对象当名字、列表未加载与说明分散 | 项目名显示正常，列表不再空等 | `client/components/projects.js`、`client/workbench/controller.js` |
| 47 | 本分支新增 | 翻译预设字段卡与命名收敛 | 字段名跟界面走，旧名保留别名 | `client/components/dialogs.js`、`lib/preset-file.js` |
| 48 | 本分支新增 | 预设弹窗可读性：默认折叠、字段滚动与差异查看 | 弹窗不再一屏塞满，冲突能看差异 | `client/components/dialogs.js`、`client/styles.js`、`lib/preset-file.js` |
| 49 | 本分支新增 | 非文档视图的「已打开文档」入口 | 不在文档视图也能切回已开的文档 | `client/components/shell.js`、`client/styles.js` |
| 50 | 本分支新增 | 表格整理与逐篇交付 | 报告并入操作列，逐篇能出交付包 | `client/components/projects.js`、`lib/projects.js` |
| 51 | 上游基线 | 入口收拢：CAT 助手承接预翻译、查找替换与批量 | 三个散落的入口收进 CAT 助手 | `client/components/panels.js`、`client/components/shell.js` |
| 52 | 上游基线 | 1.2.40 验收修复：命名、标签条与导入 | 语言名可读、单标签条不抢位、导入判重与正文提取 | `client/components/projects.js`、`client/lang.js` |
| 53 | 本分支新增 | 1.2.41：定稿同梱、整项目报价与文档删除 | 定稿带双语稿，整项目也能报价，文档可删 | `client/workbench/controller.js`、`lib/file-ops.js`、`lib/quote.js` |
| 54 | 上游基线 | 1.2.42：正文提取与表格行整理 | HTML/MHTML 只取正文，行操作不再挤在一起 | `lib/projects.js`、`lib/html.js`、`lib/xlsx.js` |
| 55 | 本分支新增 | 1.2.43：预翻译改 CAT 面板功能页 | 预翻译有独立面板与进度 | `client/components/panels.js`、`client/workbench/controller.js` |
| 56 | 本分支新增 | 导入体系：先看清单，再决定导什么 | 导入前逐篇确认名称、语言与跳过项 | `client/components/forms.js`、`client/workbench/controller.js`、`lib/import-file.js` |
| 57 | 本分支新增 | 1.2.45：移入项目前标出语言对不符 | 选项目时就知道哪些项目进不去 | `client/components/projects.js`、`lib/projects.js` |
| 58 | 上游基线 | 1.2.46：语言对门禁、批次、旧格式与文档 id | 语言对成硬门禁；旧 Office 可导；坏 id 不再白屏 | `lib/lang.js`、`lib/projects.js`、`lib/import-file.js` |
| 59 | 上游基线 | 1.2.47：不译段与表格可操作性 | 不译段单独显示，表格可搜索、有序号 | `client/components/editor.js`、`client/components/projects.js` |
| 60 | 上游基线 | 1.2.48：语言对回补与表格对齐 | 旧项目语言对能补回，列宽不再挤掉按钮 | `lib/projects.js`、`client/workbench/controller.js` |
| 61 | 上游基线 | 1.2.49：把「内容对不上」说清楚 | 报错带文档名与双方语言对 | `lib/segments.js`、`client/workbench/controller.js` |
| 62 | 上游基线 | 1.2.50：判重只看内容 | 同名不同内容不再拦 | `lib/documents.js`、`client/workbench/controller.js` |
| 63 | 上游基线 | 1.2.51：语言族判定与中转站改语言对 | en-GB 与 en-US 视为同族；中转站里的文档可改语言对 | `client/lang.js`、`lib/lang.js`、`client/components/projects.js` |
| 64 | 上游基线 | 1.2.52：中转站的删除与刷新修复 | 移到中转站不再误报，列表即时刷新 | `client/workbench/controller.js`、`client/components/dialogs.js` |
| 65 | 上游基线 | 1.2.53：原「中转站」改名「中转站」、格式标签与全库判重 | 文件名后带格式标签；判重覆盖全库 | `lib/projects.js`、`lib/documents.js`、`client/components/projects.js` |
| 66 | 本分支新增 | 1.2.54：非对称判重、语言下拉清理与查重 | 方向相反也拦；下拉不再重复基础码；新增查重入口 | `lib/documents.js`、`client/components/language-field.js`、`client/components/dialogs.js` |
| 67 | 本分支新增 | 1.2.55：批量操作、撤销导入与行内收敛 | 三处表格可批量动作；本次导入可撤销；行内只剩四个控件 | `client/components/projects.js`、`client/components/workbench.js`、`lib/projects.js` |
| 68 | 本分支新增 | 1.2.56：报告命名、CSV、语言族与置顶置底 | 报告/导出包有统一文件名；CSV 中文不乱码；可置顶置底 | `lib/report-name.js`、`lib/text-utils.js`、`client/lang.js` |
| 69 | 本分支新增 | 1.2.57：CAT 助手整列收起 | 右栏能收成窄条，编辑器变宽 | `client/components/rail.js`、`client/styles.js`、`client/components/workbench.js` |
| 70 | 本分支新增 | 1.2.58：CSV BOM、归属取消三选、清除粘贴与改原文 | Excel 中文正常；取消归属有三选；导入可清除；原文可改 | `lib/text-utils.js`、`client/components/projects.js`、`client/components/forms.js`、`client/components/editor.js` |
| 71 | 上游基线 | 1.2.59：预翻译排队、项目报告命名与宽表导入 | 停止后马上继续不会被吞；项目报告按统一规则命名；宽表逐格导入 | `lib/xlsx.js`、`lib/projects.js`、`client/workbench/controller.js` |
| 72 | 上游基线 | 1.2.60：兼容 DSH 0.3.0 的 Web 鉴权 | 升级 DSH 后工作台不再报「服务发生内部错误」 | `lib/api.js` |

## 二、翻译内核

两句之间的“颗粒度”问题：该合的句段要能合，该拆的要能拆，导出的 XML 还要对得上。

### 01 句段合并放行

- **动机**：DOCX 文档里任何合并都报「当前格式不支持合并或拆分句段」；而译者最需要合并的正是被缩写点号误切的句段。
- **实现**：
  - `lib/segment-edit.js`：新增 `paragraphUnit(segment)`（`docx:<part>:<ordinal>` / `pptx:<slide>:<ordinal>` / `paragraph:<n>`）；`mergeSegments({ documentId, index, count, force })` 同段落合并对所有格式开放，跨段落需 `force`（客户端按住 Shift 传入），否则 `MERGE_PARAGRAPH_MISMATCH`；跨单元合并记录 `meta.mergedConsumed`。
  - `joinFragments(parts)`：CJK 相邻不插空格、拉丁之间插空格（原来固定 `.join(' ')`，中文会被插空格）。
  - `lib/export-document.js`：导出时按 `mergedConsumed` 把被吞段落置空，避免同段重复输出。
  - `lib/segmenter.js`：`ABBREVIATIONS` 集合 + 单字母首字母规则，避免 `Aug.` / `St.` / `Hilaire.` 被切开。
- **验证**：`Aug. St. Hilaire.` 三段合一；无 `force` 跨段报 `MERGE_PARAGRAPH_MISMATCH`、带 `force` 成功；导出段落总数不变；`zh+zh` 拼接无空格。

### 02 DOCX 同段落拆分

- **动机**：一句原文里含两句译文时，需要拆成两个句段，但仍写回同一个 `<w:p>`。
- **实现**：`SPLIT_FORMATS = {txt, md, markdown, docx}` + `splittableDocument()`；拆分出的两半继承同一 `meta.docxPart/docxParagraph` 并记 `meta.splitFrom`；`lib/export-document.js` 的 `combine()` 在同段落多句段时用 `\n` 连接，交由 `docx.js` 的 `patchParagraph` 转成 `<w:br/>`。
- **验证**：拆一段 502→503、段落数 95 不变、`<w:br/>` 405→406；同段连拆两次 → 407；再合并回去 → 405。
- **限制**：pptx/xlsx 仍不可拆（无"两句段共用一单元"锚点）。

## 三、AI 辅助与成本

把 AI 从“示范按钮”变成日常工作流的一部分，并且让每次调用的成本可见。

### 03 AI 对话框

- **动机**：新建项目时用自然语言写项目说明/指令/规则；预翻译前先对齐要求；翻译过程中随时追问。
- **实现**：
  - 服务端 `lib/ai-chat.js`：`aiChatState` / `aiChat({ documentId, message, mode })` / `clearAiChat`；系统提示包含文档上下文（名称、语向、句段数、格式、前 3 段原文、进度）与 `briefPromptBlock`；`mode: 'brief'` 时解析 `{"reply","brief"}` 并回填 `doc.brief`。
  - 对话存 `doc.aiChat`（上限 30 条），随文档持久化（`lib/persistence.js` 白名单恢复）。
  - 客户端：`AiChatModal`（消息气泡、Ctrl/Cmd+Enter 发送、brief 预览 + 「写入项目说明」、清空）；新建/导入后自动弹 brief 模式；「预翻译」先弹对话框（可一键"直接开始预翻译"）；工作台顶部常驻指令条回车即问。
- **验证**：`cait_ai_server_test.mjs`、`cait_ai_mixins_test.mjs`、`cait_ai_verify2.mjs`（均已清理）。

### 04 选中即建术语

- **动机**：翻译中发现好译法，希望能直接"选中原文 + 选中译文 → 一键入库"。
- **实现**：
  - 服务端 `lib/term-capture.js`：`termCaptureState` / `addSelectedTerm` / `setTermCaptureDefault`；`tidyTerm` 压空白、截 200 字；默认库优先级＝记住的默认库 → 挂载面板默认库 → 首个挂载库；`settings.termCapture = { defaultGlossaryId, hintSeen }` 随设置持久化。
  - 客户端：原文框 `window.getSelection()`、译文框 `selectionStart/End` 分别取词；右键菜单「定义为术语…」或 `Ctrl/Cmd+Alt+T`；`TermModal` 支持多库下拉、「以后默认写入这个术语库」、备注；首次使用有提示。
- **验证**：`cait_term_test.mjs`（645→646 条、同词更新不重复、`EMPTY_TERM`、默认库落盘后重启仍生效）。
- **界面细节（2026-11-23）**：右键菜单原本用内联 `background:#ffffff` + 主题文字色，在深色工作台里成了"白底浅灰字"，几乎看不清。改为 CSS 类 `.cait-termmenu`（`styles.js` 与 `client.js` 各一份）：背景 `--dsw-alias-bg-layer-2`、文字 `--dsw-alias-label-primary`、悬停品牌色、禁用态降级，亮/暗主题都自适应；菜单位置按视口夹取（`clampMenu`）避免出界；点击别处、滚动或 `Esc` 自动关闭；提示行缺一侧时用 `…` 占位（原文 `… → 译文`）。

### 05 未确认译文自动暂存

- **动机**：已敲进译文框但还没确认/导航的文字，重启或误操作会丢。
- **实现**：`lib/draft-recovery.js` 写入 `<dataDir>/drafts/<sanitized docId>.json`（v1，按 `segment.uid` 索引，原子写、最多 50 条、单条 20000 字）；客户端 1.2s 防抖调用 `saveDraftRecovery`，`adoptState` 时若快照与已保存译文不同则恢复并提示「已恢复未确认的草稿」；保存/确认后调 `clearDraftRecovery`。
- **验证**：`cait_draft_verify.mjs`（28 项断言）；快照永不覆盖已保存/已确认译文。

### 06 路由健壮性（跳过图像识别路由）

- **动机**：项目 MT 路由指向 `modlens-deepseek-account-vision`（图像识别路由）时，预翻译/单译/AI 建议全部失败，且 UI 只显示「操作失败，请稍后重试。」。
- **实现**：
  - `lib/mt.js`：`isVisionWrapper(id, name)` 识别 `modlens-*` / `deepseek-modlens` / 名称含 `(modlens vision)`；provider 加 `wrapper` 标记；排序「configured 优先、其次非包装」。
  - `lib/routes.js`：`pickRoute()` 在选中包装路由时自动降到第一个非包装且有模型的 provider，并返回 `note` 说明。
  - 错误透出：`MT_ROUTE_ERROR` / `REVIEW_ROUTE_ERROR` / `AI_ROUTE_ERROR` 带上 `provider / model` 与底层 `error.message`（不加字典键，避免又被压成通用文案）。
  - 客户端：设置下拉给包装路由加标注「图像识别路由，文本翻译不可用」；右侧面板当前路由是包装时同样标注。
- **验证**：`cait_route_test.mjs` 6 组用例；用户实测换成 `DeepSeek Account` 后单句翻译成功。

### 07 Token 消耗统计与预估费用

- **动机**：CAIT 直接调用宿主 `llm` 服务，这些调用不进 DSH 会话日志，看不到花了多少 token / 多少钱。
- **服务端**：
  - `lib/usage.js`：`CaitUsage` 账本，落盘 `<dataDir>/usage.json`（**v2**，新增费用字段）；`record({ purpose, provider, model, usage })` 做累计；维度 `total` / `byDay` / `byPurpose`（`mt` / `mtBatch` / `chat` / `review`）/ `byRoute`；`recent` 保留最近 40 次；`byDay` 保留 120 天；写盘 400 ms 防抖 + 临时文件 rename，失败静默（不影响翻译）；`snapshot()` 供 RPC 读。
  - `lib/pricing.js`：计价唯一来源。口径＝DeepSeek 官方价（`PRICING_UPDATED_AT = '2026-09-22'`），元/美元双币种，按 `deepseek-flash` / `deepseek-v4-pro` 分档，峰时/谷时两档（谷时 5 折）；峰时＝北京时间 09:00–12:00、14:00–18:00 的工作日（**不含法定节假日例外**）；`classifyModel()` 认不出的模型宁可显示「—」也不套用其它档位；费用按 `cacheReadTokens` 走缓存命中价、其余 input 走未命中价、output 走输出价，保留 8 位小数避免小额被抹平。
  - `lib/mt.js`：`withUsage(chunks, request, ledger)` 包住宿主流，从 `chunk.usage` 或 `finish.usage` 记账，`options.usage` 传入账本；`llm.stream` 不报 usage 时记不到（不伪造）。
  - `lib/api.js`：`createHandlers(store, usage)` 增加只读 `usage: () => usage.snapshot()`；`registerCatApi(ctx, store, usage)`。
  - `index.js`：`new CaitUsage({ dataDir })` → 传入 `createMtRuntime(ctx, { usage })` 与 `registerCatApi`；卸载时 `usage.dispose()` 落盘。
  - 迁移：v1 账本升级时把 `costFrom` 钉在升级时刻，不回头用新价目重算历史。
- **客户端**：`client/components/usage.js` 的 `UsageBadge`（顶栏「用量」徽标，tooltip 显示今日/累计 token 与请求数）+ `UsageModal`（今日/累计 token、今日/累计预估费用、当前峰谷、价目版本、按用途/按路由表格、最近 40 次调用、刷新）；`shell.js` 顶栏挂徽标、`workbench.js` 分派 `modal.type === 'usage'`、`controller.js` 的 `refreshUsage()` 在空闲时刷新（失败不影响工作台）；`locale` 的 `usage.*` 三语键。
- **验证**：`test_cait_usage.mjs`、`test_cait_pricing.mjs`（工作区，均已随会话结束清理；重跑可用 `<dataDir>/usage.json` 手工核对）。
- **已知口径**：只统计 CAIT 自己的调用（翻译/批量/对话/审校）；宿主其它会话的消耗不在此账本内；金额是估算，不替代账单。
- **已修（2026-11-23）**：账本在 v2 下首次创建时 `costFrom` 曾停在 `0`，导致弹窗「费用自 … 起统计」时间为空；现在 `CaitUsage.record()` 会在 `costFrom` 为空时把它设为本次调用时间（新账本与历史遗留的 0 都覆盖）。

### 08 AI 消息形状防御 + 整理为项目说明

- **动机**：DSH 的请求投影会读 `message.source.replayState`，assistant 消息缺 `source` 时多轮对话直接崩（`Cannot read properties of undefined (reading 'replayState')`）。
- **实现**：
  - `toModelMessage(entry, route)`：assistant 一律带 `source: { kind:'model', provider, model }`（旧记录缺 provider/model 时回落当前路由）。
  - `assertModelMessages(messages, route)`：发送前校验 role / `content[0].text` / assistant 的 `source`，不合规抛 `AI_MESSAGE_INVALID` 并写明原因与当前路由。
  - `mtRuntime.stream` 非函数时给 `AI_ROUTE_UNAVAILABLE`（提示重启 DSH）。
  - 「整理为项目说明」：`mode: 'brief'` 且 `message` 为空、已有历史时，用 `BRIEF_ONLY_PROMPT` 补齐最后一条 user 内容，且**不把这条伪输入写进对话记录**；客户端对话框底部新增按钮。
- **验证**：行为用例 4 组（整理/空消息/普通对话/防御断言）；客户端 5 文件编译 + 24 项锚点断言。

## 四、导入与格式

客户给的旧文件不该成为开工门槛。

### 11 旧版 Office 导入

- **动机**：上游的 `SUPPORTED_IMPORT_EXTENSIONS` 不含 2007 之前的二进制 Office 格式；这些扩展名会掉到纯文本读取分支，于是用户看到的是「文件内容为空。」——对 `.doc` 完全是误导。
- **实现**：
  - 新增 `lib/legacy-office.js`：`LEGACY_OFFICE_TARGETS`（doc→docx / xls→xlsx / ppt→pptx）、`extensionOfFileName`、`isLegacyOfficeExtension`、`stripLegacyExtension`、`convertLegacyOffice({ base64, fileName, extension })`。
  - 转换在**子进程**里做：把上传的 base64 写到系统临时目录，写一份 ASCII 的 PowerShell 脚本，用 `powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File` 驱动 Word / Excel / PowerPoint 的 COM 接口另存为 OOXML（Word `SaveAs2(16)`、Excel `SaveAs(51)`、PowerPoint `SaveAs(24)`），90 秒超时，读回结果后清理临时目录。
  - `lib/file-ops.js` 的 `importFile` 改为 async：命中旧扩展名时先转换，再用转换后的 base64 与 `.docx` 文件名走原来的同步解析；文档标题沿用用户输入并去掉旧扩展名。
  - `lib/import-file.js` 的 `SUPPORTED_IMPORT_EXTENSIONS` 补上 `doc` / `xls` / `ppt`（标注为「转换后可读」）。
  - 客户端：`forms.js` 与 `pages.js` 的 `accept` 列表加入 `.doc,.xls,.ppt`；`client/locales.js` 与 `client.js` 三语格式提示补 `DOC · XLS · PPT`（中文另加「旧版 Office 需本机安装 Office」/ 日文「旧形式は Office が必要」）。
- **失败语义**：转换不可用（没装 Office、PowerShell 不可用、超时、产出为空）时抛 `LEGACY_OFFICE_UNAVAILABLE`（HTTP 422），文案明确写出「请确认本机已安装 Microsoft Office（Word / Excel / PowerPoint），或把文件另存为 .docx 后重新导入」。该错误码不带 `_FAILED` / `_UNSUPPORTED` 等家族后缀，因此客户端会原样显示服务端消息，不会被压成「操作失败，请稍后重试。」。
- **验证**：`lib/legacy-office.js` / `lib/file-ops.js` / `lib/import-file.js` 均可 import；用 Word COM 现场生成 `.doc`（25,088 字节，magic `d0cf11e0`）→ 转换 6.7 秒产出 `PK` 开头 docx（14,173 字节）→ `store.importFile` 得到 format=docx、2 个句段、标题保留中文且不含 `.doc`；把 `PATH` 指到无效目录后同一调用抛出 `LEGACY_OFFICE_UNAVAILABLE`（消息含安装提示）；客户端 6 个文件 `vm.SourceTextModule` 编译通过、bundle 与源码的 accept/提示语逐项一致。
- **安全**：转换前对 Word / Excel / PowerPoint 的 COM 实例设置 `AutomationSecurity = 3`（`msoAutomationSecurityForceDisable`），文档以**禁用全部宏**的方式打开，恶意 `.doc` / `.xls` / `.ppt` 里的 `AutoOpen` / `Auto_Open` 宏不会以用户权限执行；该属性仅在 Word / Excel 上存在，PowerPoint 的赋值包在 `try/catch` 里忽略失败。文档仍以只读方式打开（`ReadOnly=true`），且 `ConfirmConversions=false` 避免交互式对话框卡死。
- **代价与边界**：需要 Windows + 已安装 Microsoft Office（WPS 未验证）；每个文件约 5–10 秒；导入期间 Office 会以后台进程启动（COM 退出时自动关闭）；转换结果只保留内容（样式、批注等由 Office 自己决定保留程度）；导出仍只有现代格式；宏被禁用，因此含 VBA 的旧文件导入后不会保留宏。

## 五、术语库与导出

术语表要能带走，也要能带回来。

### 12 术语库导入/导出入口

- **动机**：`exportGlossary` 早已支持 TBX / CSV / JSON，但入口只藏在「库」页，而且按钮文字只写格式名（`TBX` / `CSV` / `JSON`），译者反馈「找不到术语库导出」。
- **实现**：
  - 工作台右侧「术语」面板与「库」页都不再常驻格式/库下拉，只保留「导入」「导出」两个按钮；点击后弹出选择器弹窗（`LibraryIoModal`）：选目标库，导出时再选格式（TBX/CSV/JSON，TM 固定 TMX），导入时选文件。
  - 目标库候选按项目解析（`document-view.js` 的文档摘要新增 `tmIds`/`glossaryIds`）：默认 = 文档挂载的默认写入库，未挂载时用文档首个挂载库；候选只列该文档挂载的库。
  - 控制器新增 `libraryIoOptions(kind)`、`exportLibraryTo({kind,libraryId,format})`、`importLibraryTo({kind,libraryId,file})`，导入/导出统一走这两个方法（下载、提示、`replaceRemoteState` 都在这里）。
  - 服务端 `exportGlossary({documentId})` 仍支持不传 `glossaryId` 时按文档回落（`defaultGlossaryFor`）。
- **验证**：文档摘要含 `tmIds: tm_default` / `glossaryIds: glossary_default,gl_2c2c00e8`；`defaultGlossaryFor('doc_3c172d94')` → `glossary_default`；`exportGlossary({documentId})` 导出 `cait-glossary-物种起源1-20261124.csv`（25,622 字节），显式 `glossaryId` 可导出任意挂载库，XLSX 仍报 `INVALID_EXPORT_FORMAT`；6 个源码文件与 `client.js` 均通过 `vm.SourceTextModule`，弹窗/按钮/文案锚点计数全部符合预期。
- **边界**：面板导出的是「该文档实际使用的术语库」，库页可任选；导出内容仍是整库快照，不区分当前句段的临时命中；不支持的格式由服务端拒绝并显示原因。

## 六、交付与商务

交稿前的检查、整批处理、保密路线与报价，构成“一个人也敢接活”的闭环。

### 14 交付 / 批量 / 本地端点 / 报价（原 14–17，本地 MT → 本地端点）

- **动机**：自由译员的日常不是「逐句翻译」，而是「交稿前别翻车、批量动作用得少、成本与报价说得清、能换本地模型保密」。
- **实现**：
  - `lib/zip.js`：零依赖 store-only ZIP（CRC32 + 中央目录 + EOCD），交付包不引入新依赖。
  - `lib/deliver.js`：`deliveryChecks` 汇总空译 / 未确认 / 源文照抄 / 批注未关 / QA 高危，分 blocking / review / notice 三档；`exportDelivery` 逐项生成并打包，单项失败只记 `skipped`。
  - `lib/batch.js`：筛选（`batchSelection`）+ 确认 / 锁定 / 清空（复用 `segments.js` 的单段实现，保证状态机一致）。
  - `lib/mt-local.js`：`fetch` 本机 OpenAI 兼容端点，Key 存 `<dataDir>/mt-local.json`；`mt-translate.js` 在解析路由前优先用本地端点，未启用则完全走原路径。
  - `lib/quote.js` / `lib/workflow.js`：按 `MATCH_BUCKETS` 分档计价，`postEdit.keepRatio` 在 `confirmSegment` 落库，客户 / 批次标签随文档持久化。
- **验证**：真实 store 副本（488 段）—— 交付包 6 个文件、200 KB ZIP 且 `PK\x03\x04` 魔数正确；检查项 488 段中 320 已确认、321 条 medium、169 条 low；批量筛选 risk 命中 321、pending 0；报价 18,542 词 → ICE 11,661 词 × 0.3 + 新句段 6,778 词 × 1.0 = ¥1236.87；`setMtLocal` 后状态可读回；批次汇总与 `workloadSnapshot` 一致。
- **边界**：交付包不含 TMX（体积不可控）；报价是本地估算，不替代合同；本地端点不校验模型能力（端点自负责）；批次只是标签，不是独立作业数据库。

## 七、项目层

多文件、共享资源、项目级汇总——这一层是本分支相对上游最大的结构性新增。

### 18 项目（project）层

- **动机**：1.1.0 只给文档打了 `client` / `batch` 两个自由文本标签，批次汇总靠字符串匹配。同一批文件之间无法共享 brief 与术语库，报价要一篇篇算，交付也要一篇篇打包，文档状态也没有统一口径。
- **数据模型**：
  - 新增实体 `project`（`lib/projects.js`）：`{ id, name, client, dueAt, note, archivedAt, brief, tmIds, glossaryIds, defaultWriteTmId, time: { entries, since } }`，随 `store.json` 落在 `projects` 数组里。
  - 文档新增 `projectId`；资源继承链 `mounts → project → doc`，`doc.tmIds` 为 `null` 时先看项目，再回退全局挂载，因此旧数据不需要迁移。
  - 「中转站」（`project_inbox`）由 `ensureInboxProject()` 自动建立，无归属或悬空 `projectId` 的文档一律兜进来；它不可删除（`INBOX_PROJECT`），但可以改名。
  - store 版本仍是 8：旧的 `jobs` / `jobId` 在 restore 时自动转成 `projects` / `projectId`。
  - `lib/libraries.js`：`effectiveTmBinding` / `effectiveGlossaryBinding` 返回 `{ source: 'document'|'project'|'mounts', ids }`，`documentResourcesView` 多回 `tmSource` / `glossarySource` / `projectId`。
  - `lib/brief.js`：`mergeBriefs(projectBrief, docBrief)` 以项目为底、文档非空字段覆盖；`briefForDocument(doc)` 成为 AI 对话、MT、审校取 brief 的唯一入口。
- **状态与接口**：`documentStatus(doc)` 分四档——全部确认 `done`、全部有译文 `translated`、部分有译文 `incomplete`、其余 `untranslated`，进度 = 已确认 / 总句段。`lib/projects.js` 提供 30 个方法（createProject / updateProject / deleteProject / listProjects / projectDetail / assignDocumentProject / assignProjectDocuments / projectAnalysis / projectQuote / projectReport / documentReport / projectTime / exportProjectDelivery 等），`lib/api.js` 同步登记 handler 与 `MUTATIONS`。
  - `projectAnalysis` 逐文档复用 `analyzeDocument` 求和，并顺手用汇总数字调 `quoteSummary` 出报价，不重查 TM；`projectQuote` 复用它。
  - `projectReport` / `documentReport` 出 CSV（文档表 + TOTAL + `metric,value`，含 `quote_total`）和可打印 HTML（内联 CSS、KPI、状态表、匹配与报价、质检条目、工时），文件名 `*.report.csv|.html`。
  - `exportProjectDelivery` 打包每篇文档的目标稿与双语稿，外加合并的 `*.analysis.csv`、术语表、`*.qa.csv`、批注汇总、`*.time.csv` 与交付说明。
  - 工时：`time.since` 是秒表起点（同一时间只跑一个项目），`time.entries` 是补记；重启后仍在走的秒表继续计时。
- **客户端**：`client/components/projects.js` 的 `ProjectsPage` 两栏（左项目列表、右项目详情：文档表、状态 chip 与进度条、项目级/文档级报告、brief、资源、工时、交付），次级标签「所有文档」提供跨项目四档筛选；`ProjectPicker` 在新建 / 导入文档后弹出选归属。顶栏标签改为 项目 / 术语库 / 对齐，从项目点开文档后文档栏左侧有返回按钮。顺带修掉顶栏「交付 / 批量 / 报价」没有接点击处理的上游遗留问题。
- **验证**：`audit-workflow.mjs` 的项目段覆盖建项目 / 归集 / 中转站 / brief 继承 / TM 继承与覆盖 / 改名 / 四档状态 / 秒表与补记 / 分析与报价 / HTML+CSV 报告 / 交付 ZIP / 错误码 / 重启还原 / 删项目退回中转站，脚本总计 **137 项 PASS**。
- **边界**：项目不删文档（删项目把文档退回中转站）；`projectAnalysis` 的 TM 查询随句段数线性增长，只在打开项目页、出报告和打包时调用；项目级 TM 只影响该项目下的文档，全局挂载仍是默认值。

### 23 项目详情重排

动机：项目详情把「项目设置」和「文档清单」平铺在同一个视觉平面，五个分区标题都是 10px 全大写灰字（`.cait-section-title`），比正文还小，用户看不清「文档」这一主内容。

做法：

- 结构改为「`cait-proj-hero` 项目头 + `cait-panel` 卡片」。项目头显示 17px 项目名、一行 meta（客户 / 截止 / 篇数 / 句段 / 进度 / 工时 / 报价）与说明，右侧只留「保存设置」主按钮和「更多 ▾」菜单。
- 「更多」用新组件 `Menu`（点外部或 Esc 关闭，`item.keep` 支持点后不收起）承载 刷新分析 / HTML 报告 / CSV 报告 / 导出交付包 / 删除项目；删除仍需两步确认。
- 文档卡片：14px 标题 + 篇数徽标，右侧「新建文档 / 导入文件」；表格行高 7px 上下内边距，文档名 13px 加粗，进度条与百分比并排。
- 行内操作改为「→ 打开」加 `⋯` 菜单（HTML / CSV 报告、移出项目），菜单定位在 `.cait-menu-pop`，右对齐、`z-index:80`。
- 四个分区用 `Panel` 组件（`cait-panel-toggle` 按钮 + `aria-expanded`），默认折叠，展开状态存 `localStorage['cait.project.sections']`。
- 新文案：`projects.more / settings / note / rowMore / deliveryTime`（三语）。`交付内容` 分区改叫「交付与工时」，因为工时控件就在里面。
- 顺带修 React 警告：`Panel` 标题数组补 `key`。

验证：`_dev/test-ui-projects.mjs` 增加「项目设置默认折叠」并在展开后断言名称回填；`_dev/test-workbench-mount.mjs` 改为展开「更多」后断言导出交付包、展开「交付与工时」后断言计时控件；四套测试 32 + 17 项全过；`check-locales` 771×3、`check-undef` 96 文件、`audit-workflow` 138/138。

### 24 项目详情崩溃修复（hooks 顺序）

现象：装好 1.2.6 后，点开插件再点「项目」，界面直接抛 `Minified React error #310`（Rendered more hooks than during the previous render）。

根因：`ProjectDetail` 在函数顶部先声明 10 个 hook，随后有一句「没有选中项目 → 渲染占位」的提前 `return`；1.2.6 新增的折叠状态 `const [openSections, setOpenSections] = useState(() => readSections())` 却写在了这句 return **之后**。占位态只登记 10 个 hook，切到详情态变成 11 个，React 判定 hook 数量变化并抛错。

修法：把 `openSections` 挪到 `confirmDelete` 之后、任何提前 return 之前，并加注释说明原因。

回归：`_dev/test-ui-projects.mjs` 增加「先渲染没有选中项目的占位、再通过 state 切换加载出项目」的用例——之前的用例都以“已经有项目”的单态渲染，所以没照出这类 hook 顺序问题。

教训：**组件里任何 hook 都必须在第一个提前 return 之前**；对一个会从“空态”切到“有数据”的组件，测试必须覆盖这次切换，而不是只测终点状态。

验证：四套测试全过（项目详情 23 项）、`audit-workflow` 138/138、`check-locales` 908×3（本轮顺手补上 `check-locales` 对 `PROJECT_DICTS` 的漏检）。

### 25 独立弹窗、文档排序与移动、库详情对话框

问题（用户 1.2.7 / 1.2.8 两轮验收反馈）：

1. 项目详情里「新增文档」与「导入文件」仍共用一个对话框，只有一个标签页的区别，用户分不清在建还是导。
2. 文档表头写「报告 / 移动」，行内却是「→ 打开 ⋯」；点「⋯」没有反应，菜单浮层被表格容器的 `overflow:auto` 裁掉。
3. 库「条目详情」是常驻第三栏，点关闭只清草稿，界面回不到两栏。

修法：

- 表单聚焦：`DocumentSourceForm` 增加 `fixedMode`（`'text'` | `'file'`），为真时不渲染标签页、只显示该模式需要的字段；`DocModalShell` 负责标题、项目标签（`modal.new.joinProject`）与提交按钮。对外只有两个薄组件：`NewDocModal`（文本域 + 「创建文档」）与 `ImportDocModal`（拖放区 + 「导入文件」）。
- 项目归属：`newDocumentInProject(projectId, mode)` 直接开对应弹窗并带上 `projectId`，创建成功后用该 id 落库、直接进编辑器，不再弹归属对话框；无项目上下文时仍走原来的归属对话框。
- 排序：项目新增 `docOrder` 数组，`projectDocuments()` 按它排序（未列入的殿后），`assignDocumentProject` 在移出/移入两侧同步维护，新增 `moveProjectDocument({ projectId, documentId, direction })` 做相邻交换（`DOCUMENT_NOT_IN_PROJECT` 409 / `INVALID_DIRECTION` 422，越界返回 `{ changed:false }`）。同时删掉 `projectDetail` 里多余的按名排序——这是「排序无效」的真正原因。
- 行内操作：`→ 打开` / `↑` / `↓`（首末行禁用）/ `移动`（唯一项「移到其他项目…」，中转站等价于移出）/ `更多`（HTML、CSV 报告）。`Menu` 浮层由 `absolute` 改为 `fixed`，按按钮矩形定位，空间不足向上翻。
- 库详情：第三栏换成 `Modal`，关闭时清 `adding` / `draft` / `selectedId`，主区恢复两栏；按钮区吸底、`Esc` 可关。
- 批量导入：`DocumentSourceForm` 的 `files` 改为数组，input 加 `multiple`，拖放取 `dataTransfer.files`；前端软上限 20 个文件 / 单文件 28 MB，超出即跳过并在对话框列出文件名。控制器按顺序逐个 `importFile`，用 `importProgress` 显示「正在导入 3/8…」，结束后 toast 汇总成功与失败，失败带具体原因。
- 顺带修掉一个归属 bug：`importFile` 之前不接收 `projectId`，从项目里导入的文件会落到「中转站」；现在 `context.projectId` 一路传到各解析器的 `createDocument`。
- 行内交互：`移动` 由「只有一项的菜单」改成直接按钮（一次点击进项目选择器）；表头拆成「操作」与「报告」，报告列的 `⋯` 只放 HTML / CSV。

验证：`_dev/test-ui-projects.mjs` 44 项（两个独立弹窗、表头「操作 / 报告」、上移/下移禁用态、移动一步直达）、`_dev/test-workbench-mount.mjs` 37 项（库对话框可开可关）、`_dev/test-report-contract.mjs` 29 项（排序契约含越界与错误码）；四套测试全过，`audit-workflow` 138/138，`check-locales` 916×3，`check-api` 127 handler / 78 写操作。

边界：排序是项目内顺序，不跨项目共享；「移到其他项目」只支持单个文档，批量迁移走「所有文档」里的下拉；重排失败只提示，不改动本地已显示的顺序。

### 26 统一导入器、导入进度与整批归属

**动机**：1.2.8 把「新建文档 / 导入文件」拆成两个对话框并给导入加了多选、上限说明与批量循环，但欢迎页仍保留自己那份旧拖放区——只能选一个文件、没有上限提示、也不能取消；同一个功能在三个入口出现两套行为。

**做法**：

- `client/components/forms.js` 抽出 `FileDropField`（虚线区 + `input multiple` + 上限说明 + 跳过提示）与 `ImportProgress`（进度条 + `n/m · 文件名` + 取消），`DocumentSourceForm` / `ImportDocModal` / 欢迎页共用；`filterImportFiles` 统一「最多 20 个 / 单文件 28 MB」的筛选并返回被跳过的文件。
- `accept` 保持**字面量字符串**：`scripts/check-formats.mjs` 用 `/accept:\s*'([^']+)'/` 读取它来核对导入扩展名，抽成常量会让检查退化成 19 种。
- 控制器批量循环每轮检查 `importCancelRef`，并写 `importProgress {done,total,name}`；取消时 `break`，已导入的文档保留，收尾提示「已取消：成功 n 篇」。
- 欢迎页批量导入后只弹一次归属：`openProjectPicker({documentIds})` → `pickProject` 走 `assignProjectDocuments`，用返回的 `documents` 逐个 `applyDocumentSummary`，只打开第一篇。
- 「把已有文档加入本项目」先按 `item.projectId !== projectId` 过滤，过滤后为空就整块隐藏；勾选框固定为未选中，加入/移出各自只有一种动作（移出走行内「移动 → 中转站」）。
- 顶栏的「新建 / 导入」改成 `projectsView && !projectOpen` 才渲染：选中项目时由项目详情的文档卡提供入口，避免同一屏两套按钮。

**验证**：`_dev/test-ui-controller.mjs` 42 项（取消只留正在导入的一篇、批量两篇整批同项目）、`_dev/test-ui-projects.mjs` 49 项（上限文案、进度与取消、整批归属文案）、`_dev/test-workbench-mount.mjs` 39 项（欢迎页拖放区与上限说明）、`test-report-contract.mjs` 29 项；`audit-workflow.mjs` 138 项。

**边界**：单批上限是前端软限制（20 个文件 / 800 万字符合计），服务端仍按单文档限制（`MAX_IMPORT_CHARS` 800 万、`MAX_SEGMENTS` 20000）拒绝；导入是串行同步 RPC，取消只在两个文件之间生效。

### 27 项目头部、报告与「回到上次界面」

**动机**：1.2.10 之后项目详情仍有四处不顺：常用动作（导出交付包、删除项目）藏在「更多」里；报告格式要先猜；「所有文档」里报告和移动混在一格，点报告图标还会把面板顶掉；切到别的插件再回来总是回到欢迎页。

**做法**

- 项目头部改为并排：保存设置（primary）、导出项目交付包、删除项目（红色，两步确认）、更多（刷新分析 / 项目报告）。删除按钮对「中转站」不渲染。
- 「项目报告」改成先弹 `ReportPick` 选 HTML / CSV，再下载；文档行的「报告」列不再套二级菜单，按钮直接写「格式 ▾」→ 弹 HTML / CSV 选择。
- 「所有文档」拆成三列：操作 = 打开 + 「移动 ▾」菜单（列出去重后的目标；当前项目按 id 归一后排除，中转站的 `project_inbox` 与空 id 视为同一项）；导出 = 「格式 ▾」菜单（6 种格式）；报告 = 「格式 ▾」菜单（HTML / CSV）。裸下拉框去掉，和项目详情页的交互对齐。
- 新增 `bilingual-xlsx` 导出：`lib/xlsx.js` 的 `sheetXml` 原本写死 `A1:B{lastRow}`，改成按列数计算 dimension，并把打包逻辑抽成 `xlsxPackage(sheets)`；`buildBilingualXlsx(doc)` 输出单表 Source / Target / Status。
- 恢复上次界面：`SESSION_KEY = 'cait.session.view'` 存 `{view, projectId, tab, documentId}`；控制器挂载时读一次，`documents` 先 `openDocument(force)` 成功再切视图，失败回项目视图。`settings.startAtHome` 默认 false，设置里可打开「总是从欢迎页开始」。
- 表头与对齐：`th` / `td` 一律左对齐、表头 12px；列宽改百分比（22/10/14/7/8/13/18/8 与 18/10/9/10/6/6/11/13/8/9），避免固定像素总宽超出面板；`th+th` / `td+td` 加左竖线、行线用 `border-l2`，层次更清楚；超长文档名省略号 + `title`。
- 下载安全化：`client/rpc.js` 的 `downloadFile` 给 `<a>` 加 `target="_blank"`，并在 `finally` 里移除节点、4 秒后 revoke；这修掉了「点报告后工作台白屏」——部分桌面外壳忽略 `download`，把 blob 当作一次整页导航。

**验证**：`_dev/test-ui-projects.mjs` 70 项（头部五入口且无「更多」、项目报告就地弹 HTML/CSV、报告菜单写「格式」、所有文档导出与报告分列、移动菜单取代裸下拉且不重复、导出含双语 XLSX）、`_dev/test-ui-controller.mjs` 47 项（恢复项目视图、startAtHome 打开后回欢迎页、单篇导出触发下载与提示）、`_dev/test-workbench-mount.mjs` 42 项、`_dev/test-topbar.mjs` 2 项、`_dev/test-report-contract.mjs` 29 项；`audit-workflow.mjs` 138 项。

**边界**：会话恢复只记「视图 + 项目 + 标签 + 文档」，不记滚动位置、侧栏筛选与未保存草稿；`startAtHome` 打开后优先于会话恢复。双语 XLSX 为单表、每行三列，不按 `segment.meta.sheet` 分表；超长句段仍受 Excel 单元格上限约束。

## 八、界面与体验

同一件事的入口只留一处，出错时能看见原因。

### 09 界面名称统一（CAIT → AI辅助翻译）

- **动机**：上游把产品名 `CAIT` 写死在品牌栏 `<strong>` 和一批提示语里；本分支改名为 `dsh-ai-translation` 后，侧边栏入口、面板标题与提示语仍显示 `CAIT`，与实际插件名不一致。用户要求统一显示「AI辅助翻译」。
- **实现**：
  - `client/locales.js` + `client.js` 三语表：`app.title` → `AI辅助翻译` / `AI Translation` / `AI翻訳`；`app.subtitle` 去掉 `CAT` 前缀 → `翻译工作台` / `translation workbench` / `翻訳ワークベンチ`。
  - `client/components/shell.js`（及 bundle 内同处）：品牌栏 `h('strong', null, 'CAIT')` → `h('strong', null, t('app.title'))`，从此跟随语言表，不再硬编码。
  - 提示语按语言替换 24 处（`doc.cleanHint`、`workbench.loadFailed`、空状态引导、`modal.settings.uiHint`、`modal.settings.routeHint`、`align.hint`、`usage.hint`、`error.NETWORK` 等），文案里不再出现 `CAIT`。
  - 第二轮补干净三处仍会露出的位置：空状态标语 `CAIT · CAT WORKBENCH` → 改为跟随 `app.title` 的 `` `${t('app.title')} · CAT WORKBENCH` ``；`client/rpc.js` 的两条网络错误文案（"无法连接 CAIT 服务"、"CAIT 服务返回 HTTP …"）；以及服务端 `lib/api.js`（未授权/未知方法/内部错误三条）、`lib/libraries.js`（"请先在 CAIT 的库面板挂载它"，3 处）、`lib/demo.js`（演示文档名）。
  - `locale/{zh,en,ja}.json` 的 `meta.title` 同步为 `AI辅助翻译 (dsh-ai-translation)` 等；三份 README 的开头说明与对应标题改为 `AI辅助翻译` / `AI Translation` / `AI翻訳`，并在「来源与致谢」补一条「界面名称」说明（`CAIT` 仅作上游项目名）。
- **验证**：`client.js`、`client/locales.js`、`client/components/shell.js` 全部通过 `vm.SourceTextModule`；`client/locales.js` 内 `CAIT` 出现 0 次；`h('strong', null, 'CAIT')` 在源码与 bundle 中均为 0 处；强刷后侧边栏显示「AI辅助翻译」，面板标题同名、副标题「翻译工作台」。
- **不做**：`lib/tools.js` 里 21 个 Agent 工具的英文描述、README 的溯源段落仍保留 `CAIT`（分别属于工具契约与上游署名，改动会污染 diff 或削弱署名）。

### 10 插件图标重制

- **动机**：上游图标是「双气泡 + 大写 A + 网络线」，本分支已改名 AI辅助翻译，继续沿用会让人误以为是同一个插件；同时希望图标能体现本分支的核心场景（文档翻译）与 AI 增强。
- **实现**：
  - 图形：**折角文档**（右上折角，读作「文档 / 稿件」）＋ 文档内两行文字（第二行 60% 透明度，读作「原文 / 译文」）＋ 右下 **品牌色四角星**（AI 增强）。全部在 32×32 视口内，页面用 2.1 描边，18px 仍可辨识。
  - 落地三处，必须同步：`icon.svg`（插件包图标，`role=img` 且 `title` / `aria-label` 为「AI辅助翻译 (dsh-ai-translation)」）；`client/components/base.js` 的 `CaitMark({ size = 16 })`（侧边栏与面板顶部都用它，`CaitSidebarIcon` 只是包了一层 span）；打包产物 `client.js` 内同一组件（双引号 + 分号风格）。
  - 颜色全部走主题变量：页面 `var(--dsw-alias-bg-base, #ffffff)`、星形 `var(--dsw-alias-brand-primary, currentColor)`、描边 `currentColor` —— 深/浅色主题与侧边栏选中态自动适配，不需要额外 CSS。
- **验证**：`vm.SourceTextModule` 编译通过（`client.js` / `base.js` / `shell.js`）；13 项锚点断言确认新路径各 1 处、旧气泡 / A 字形 / 网络线 0 处；用 sharp 把 `icon.svg` 渲染到 18/32/64（深/浅两色）目视确认可辨识度。
- **注意**：用 sharp 预览时**先替换 `var(--dsw-alias-brand-primary, currentColor)` 再替换 `currentColor`**，否则 fallback 会被提前换掉、星形渲染成灰色（预览假象，不是文件问题）。
- **生效方式**：`client.js` / `base.js` 改动 → `Ctrl+Shift+R` 强刷；`icon.svg` 属包内文件，插件管理器若缓存图标，需重装或重启 DSH 才会刷新。

### 13 插件详情页本地化

- **动机**：DSH 插件详情页的正文在没有本地化文档时回退到英文 `README.md`，中文用户点进「AI辅助翻译」看到整页英文；标题下的说明也没有体现本地增强。
- **实现**：
  - 三份本地化说明文档：`docs/DETAIL.zh.md`（中文，主要能力 / 相对上游 CAIT 的本地增强 / 数据与隐私）、`docs/DETAIL.md`（English）、`docs/DETAIL.ja.md`（日本語）。
  - `locale/{zh,en,ja}.json` 的 `meta.detail` 分别指向上述文件（`zh` → `docs/DETAIL.zh.md` 等），并重写 `meta.description` 以突出优势与已实现优化。
  - 特性插图 `docs/preview.svg`（640×300，纯矢量、无文字、无脚本、无远程资源，描边 `#8b9bb4` + 品牌蓝 `#4f8ef7`，明暗主题都可读）：放在三份 README 的首屏（`<img src="docs/preview.svg" width="640">`），详情页正文不插图，保持文字简洁。
  - `package.json` 的 `files` 增加 `"docs"`，否则 `npm pack` 不会带上这些文件。
- **验证**：用 `@deepseek-ai/dsh-plugin-detail` 的 `localFiles` + `languageChain` + `readPackageDocument` 直读已装副本 —— `zh`/`zh-CN` → `docs/DETAIL.zh.md`（`origin=locale`）、`en` → `docs/DETAIL.md`、`ja` → `docs/DETAIL.ja.md`；`detailImage("docs/DETAIL.zh.md", "preview.svg")` → `{path:"docs/preview.svg", mediaType:"image/svg+xml"}`；`npm pack` 后 tarball 115 个文件（新增 4 个 docs 文件）。
- **边界**：`meta.detail` 只影响详情页正文，标题与说明仍来自 `meta.title` / `meta.description`（说明里含一句向上游 CAIT 作者 Jovi Lecca 的致谢）；文档里不要写安装步骤（安装入口在页面上）；插图只放 README，避免详情页图片与文字争夺注意力。

### 19 欢迎页、项目内建文档与可见失败

**动机**：1.2.1 验收时用户反馈「点项目名进不去文档」「库页面一直转圈」「点项目崩溃」等 7 条问题。核验后发现首屏从不载入项目详情、项目内没有建文档入口、渲染异常被宿主错误边界静默吞掉（表现成白屏或“点了没反应”）。

**做法**：

- 欢迎页 `HomePage`（`client/components/home.js`）：默认 `view === 'home'`，粘贴文本 / 导入文件 / 加载演示 / 接着上次继续，并列出最近项目与已打开文档；顶栏品牌区变成按钮，随时回首页。
- 项目内建文档：项目详情 `cait-proj-docactions` 提供「新建文档」「导入文件」，`modal.projectId` 预置项目，创建后直接进编辑器并后台刷新项目详情。
- 文档表扩充：项目文档表加「更新时间」列、整行可点；「所有文档」8 列并整行可点，单元格按钮 `stopPropagation`。
- 可见失败：`client/index.js` 用 `ErrorBoundary` 包住 `Workbench`，崩溃时显示可复制的错误文本；LibraryPage 的 `loadRows` 加请求令牌、15 秒超时与失败重试，不再无限转圈。
- 首屏自动载入项目详情（挂载 effect），同一项目再次点击强制重载。

**验证**：`_dev/test-workbench-mount.mjs`（18 项，完整 Workbench + 真实 store 副本）、`_dev/test-ui-controller.mjs`（24 项，controller 端到端）、`audit-workflow.mjs` 138 项全过。

### 20 打开/关闭文档与加载兜底

**动机**：1.2.2 验收反馈 4 条：切到「库」一直转圈；项目详情右侧空白；点「所有文档」里的文档却看到空态页（被误读成“新建文档”）；关闭当前文档直接崩溃。

**做法**：

- `openDocument(documentId, { force })` 返回布尔值：`documentId === doc?.id` 视为已打开；`busy` 时不静默失败，用户点击可用 `force` 越过；`requestOpenDocument` 只在返回 `true` 后 `setView('documents')`，否则留在项目视图。
- `closeDocumentTab`：关闭后读 `state.openDocIds`，为空则回到该文档所属项目（`setView('projects')` + `openProjects(projectId)`），不再把编辑器留在空文档上。
- `loadProjectDetail` 只请求 `projectDetail`，分析从关键路径移除；项目页操作区新增「刷新分析」按钮（`refreshProjectAnalysis`），按需计算并在 chips 下显示覆盖率与报价。
- LibraryPage：`loadRows` 去掉 `data?.revision` 依赖，超时 8 秒、保留上一次的行、失败显示重试。
- 加载看门狗：`workbench.js` 在 `loading` 超过 12 秒时给出错误说明与「重试」，并修正 `error.load` 原始键名问题（改为 `load.failed` / `load.slow` 三语文案）。
- 空态页 `EmptyState` 增加「← 返回项目」「打开已有文档」两个入口。

**验证**：`_dev/test-ui-controller.mjs` 新增「详情默认不带分析」「刷新后带分析报价」「关闭全部文档后回项目视图」三项；`npm run check`、四套 `_dev` 测试、`audit-workflow.mjs` 138 项全过。

### 21 顶栏分组与编辑器工具条精简

**动机**：三个工作台（首页 / 项目 / 库 / 对齐）右上角都常驻「新建 / 导入」，与页面职责不符；文档翻译界面的右上角一行堆了 10 个控件（用量、预翻译、交付、批量、报价、查找替换、新建、导入、导出、设置），文档区还有「＋新开页面」「打开已有文档」两个重复入口，整行在窄宽度下换行，甚至把「打开已有文档」压成竖排。

**做法**：

- 顶栏动作按视图分组：`用量` 常驻；`新建 / 导入` 只在项目视图；文档视图常驻 `预翻译 / 查找替换 / 交付`，`批量 / 报价 / 导出` 收进新增的 `MoreMenu`（点击外部或 Esc 关闭，无打开文档时置灰）；`设置` 常驻。
- 文档区精简：去掉 `DocTabs` 的「＋新开页面」与 `ClosedDocPicker`，只保留返回项目、已打开文档标签、`已确认/总数 · 百分比`。加文档改走项目详情的「新建文档 / 导入文件」。
- 删除随之失效的 `ClosedDocPicker` 组件与 `doc.openExisting`、`doc.clean` 三语文案键；新增 `nav.more`（更多 / More / その他）。
- 样式：`.cait-more` 相对定位 + `.cait-more-menu` 浮层（右对齐、`z-index:60`、最大宽度约束），并给 `.cait-doc-select-wrap span` 加 `nowrap` 防止再次被压成竖排。

**验证**：`_dev/test-workbench-mount.mjs` 增加 6 项（项目页有新建/导入、文档页无新建/导入、文档页常驻预翻译/查找替换/交付、批量/报价默认不在、展开「更多」后三项可见、文档区无「新开页面/打开已有文档」且保留进度），共 28 项全过；`check-locales` 771 键 × 3 语、死键回到 5 个；`audit-workflow.mjs` 138 项全过。

### 22 欢迎页单入口与「继续工作」列表

动机：1.2.4 的欢迎页下半部分有 4 个同权入口（粘贴卡、导入卡、演示卡、接着上次卡）和两列各只有一条的列表，新手不知道从哪开始，老手每次都要跳过演示入口。

做法：

- `HomePage` 只保留一张主卡片，`mode` 在 `text` / `file` 之间切换：文本页是 textarea，文件页是可拖放的虚线区（`onDrop` 取 `dataTransfer.files[0]`），两页共用名称/源语言/目标语言与同一个提交按钮。
- 提交仍走 `createFromForm`，文件模式传 `{ mode:'file', file, name, sourceLang, targetLang }`，因此项目归属对话框、重复文件复用等逻辑与弹窗完全一致。
- “接着上次”是 `cait-home-resume` 药丸，文案 `home.resumeShow` 带目标名；无目标时不渲染。
- “继续工作”把 `projects`（排除中转站）与 `openDocuments` 合并，按 `updatedAt` 倒序取 6 行；每行 `52px | 1fr | 84px | 96px | 66px` 网格（类型标签、名称、进度条、meta、相对时间），≤700px 时隐藏进度条与 meta。
- “加载演示文档”仅在 `projects.length === 0 && openDocs.length === 0` 时以 `cait-linkbtn` 出现。
- 文案：新增 `home.tabsPaste/tabsFile/fileHint/pickFile/startImport/workTitle/allProjects/kindProject/kindDoc/resumeShow/timeNow/timeMins/timeHours/timeDays`，删除不再使用的 `home.pasteTitle/import/importHint/demoHint/resumeEmpty/recentProjects/openDocs`（三语同步，`check-locales` 771 键）。

验证：`_dev/test-workbench-mount.mjs` 增 5 项（一张主卡片 + 两个标签页、有项目时无演示入口、继续工作含项目/文档类型标签、标题与“全部项目”链接），32 项全过；`check-undef` 96 文件、`check-locales` 771×3、`audit-workflow` 138/138。

## 九、维护与发布须知

### 9.1 客户端产物怎么来

`client.js` 由 `node scripts/build-client.mjs` 用 esbuild 把 `client/` 源码打成单个 CommonJS 包，再套 `__ModuleLoader__.load` 外框。**不要手改 `client.js`**；改完 `client/` 后跑 `node scripts/check-client.mjs` 确认产物与源码一致。受限沙箱里 esbuild 启子进程会 `spawn EPERM`，构建与校验需要放开权限跑一次。

### 9.2 每轮必跑的检查

改完代码按顺序跑（缺一项都可能漏问题）：

1. `node scripts/build-client.mjs` + `node scripts/check-client.mjs`
2. `node scripts/check-store.mjs`（mixin 数量、重复方法名）
3. `node scripts/check-api.mjs`（handler 与客户端调用一致性、MUTATIONS 覆盖）
4. `node scripts/check-locales.mjs`（三语键齐平，**默认严格：有死键即失败**，确需保留的进 `scripts/locale-allowlist.json`；`UI_DICTS`、`WORKFLOW_DICTS`、`PROJECT_DICTS` 都要参与）
5. `node scripts/check-errors.mjs`（错误码与兜底文案）
6. `node scripts/check-formats.mjs`（导出的 `EXPORTERS` 与导入扩展名数量）
7. `node scripts/check-undef.mjs`（未声明变量，能抓白屏类错误）
8. `node scripts/check-shared.mjs`
9. `node scripts/check-tokens.mjs`（`client/` 引用的 `--dsw-*` 必须存在于 DSH 快照；`--refresh` 重取）
10. `node scripts/run-tests.mjs`（`_dev/test-*.mjs`，13 套，含完整 Workbench 挂载）
11. `node --experimental-vm-modules scripts/check-publish.mjs`（包内全部 JS 模块）
12. 外部功能回归：`audit-workflow.mjs`（期望 138 项全过）+ `audit-zip-check.mjs <out.zip>`

### 9.3 打包与安装（唯一流程）

1. 只在仓库副本 `dsh-cait-optimized\` 改代码；
2. `npm pack --cache <工作区临时缓存> --pack-destination <workspace>\_packages`，产物是 `scottzhb-hue-dsh-ai-translation-<version>.tgz`；
3. `plugin_manager` 的 `remove_bundle` → `install_bundle`（target 用新 tgz 绝对路径）；
4. 用 `_tmp/hash-check.mjs` 逐文件比对仓库与已装副本的 SHA-256，确认 ALL SAME；
5. 服务端改动用重启 DSH 生效，客户端改动 `Ctrl+Shift+R` 强刷。

原因：DSH 启动会按 lockfile 重装 `file:` 依赖，直接改 `node_modules` 会被 tgz 内容静默覆盖。

### 9.4 推送与发布

- 推送可在沙箱内完成：`pwsh` 提权 + `GIT_TERMINAL_PROMPT=0`、`GCM_INTERACTIVE=never`。仓库默认直连；网络不通时临时加 `git -c http.https://github.com.proxy=http://127.0.0.1:7890 push`，不要写回仓库配置。
- 打 `v<version>` 标签会触发 GitHub Actions（`publish-github-packages`）发布到 GitHub Packages。
- GitHub Release 用缓存凭据（`git credential fill`）+ GitHub API 创建，并上传 `dsh-ai-translation.tgz` 资产；市场条目取 `releases/latest/download/dsh-ai-translation.tgz`，下载后用 `assets[0].digest` 与本地 SHA-256 比对。
- Release 标题写成 `vX.Y.Z — 本版要点`（版本号后接要点，便于市场与用户分辨）。

### 9.5 版本与数据兼容

- 包版本写在 `package.json`；功能累积升 minor（1.2.x），纯修 bug 升 patch；
- `store.json` 结构变化时同步升 `lib/limits.js` 的 `STORE_VERSION`；旧数据在 `lib/persistence.js` 的 `restore()` 里做兼容与迁移；
- `CAIT_VERSION` 保留上游值（用于交付说明落款），不随本分支递增。

### 9.6 文档同步

每次发版同步四处：`CHANGELOG.md`（本版 Added/Changed/Fixed）、三份 `README*.md`（新增小节）、`OPTIMIZATIONS.md`（新增编号 + 总览表行）、仓库外的 `HANDOFF-dsh-ai-translation.md`（状态表与版本记录）。`docs/DETAIL*.md` 与 `locale/*.json` 的 `meta.description` 是市场详情页来源，文案改动也要一起走。

### 9.7 Windows 环境注意

- 含中文的源码只能用 node 脚本或编辑器读写；PowerShell `Get-Content -Raw` 会按 ANSI 读坏，`Set-Content -Encoding UTF8` 会加 BOM；
- 下载校验一律走 GitHub API + `git credential fill`（`curl.exe` 报 `schannel ... SEC_E_NO_CREDENTIALS`，`Invoke-WebRequest` TLS 失败）；
- 临时脚本放 `_tmp/`（已 ignore），提交前 `git status` 确认没有混入。

### 9.8 常见故障对照

| 现象 | 先查什么 |
|---|---|
| 工作台白屏 / 点项目崩溃 | `check-undef`、完整 Workbench 挂载测试；hook 是否在提前 `return` 之后 |
| 文案显示成 `projects.xxx` | `check-locales`；键是否真的存在、三语是否齐 |
| 表格列被裁、按钮显示不全 | 列宽是否用百分比；浮层是否 `position:fixed` |
| 排序/移动无效 | `projectDetail` 是否按 `docOrder` 输出；`docOrder` 是否写回 |
| 导入后文档不在项目里 | `importFile` 是否透传 `projectId` |
| 保存按钮一直转圈 | `busy` 是否按动作区分 |

## 十、已知边界与后续候选

### 10.1 已知边界

- **交付包不含 TMX**：体积不可控，需要时从「库」单独导出。
- **报价是本地估算**：按 TM 匹配档位与单价计算，不替代合同；本地端点不校验端点能力，由端点自己负责。
- **拆分只支持 txt / md / docx**：pptx / xlsx 缺少“同单元多句段”的稳定锚点。
- **项目报告是单页 HTML + CSV**：不引 PDF 依赖，打印用浏览器“打印为 PDF”。
- **「回到上次界面」存在 localStorage**：换浏览器或清缓存后回到欢迎页；设置里可关（`startAtHome`）。
- **双语 XLSX 是单表**：`Bilingual` 工作表、三列（Source / Target / Status），不按原文分表。
- **库条目缓存无上限**：超大的翻译记忆库（十万条以上）分页仍在浏览器端聚合，极端量级建议拆分库。

### 10.2 上游遗留缺陷（建议另开 upstream issue）

- 导入文档时把「显示名称」当文件名，扩展名丢失 → 非纯文本格式报「文件内容为空」（1.1.8 仍存在）。
- 术语库只认普通 CSV，不支持 SDL MultiTerm / Trados 导出的 `>>L<<` 表头格式；语言列非法时整次导入失败。
- 句段合并/拆分被格式白名单挡住，DOCX 无法操作（本清单 01/02 已本地修复）。
- `lib/persist` 与设置字段是白名单式，新增字段容易漏（03/04 均已补 `persistence.js`）。

### 10.3 后续候选

- CAIT 用量账本与 DSH 会话用量打通（目前只看得到 CAIT 自己的调用）。
- 用量数据导出 CSV / 按月汇总图。
- pptx / xlsx 的拆分支持。
- 项目报告增加“按文档分解的报价”视图。
- 把手工补丁流程彻底脚本化（含构建、检查、打包、发布一条命令）。

### 28 项目列表收窄、名称换行与移动交互统一

**动机**：1.2.11 验收后剩下三处不一致：左列 236px 占宽、右侧详情被挤；项目名过长直接省略，看不出全名；「把已有文档加入本项目」只有 11.5px，比表头还小；项目详情行内「移动」弹独立对话框，而「所有文档」是就地菜单，同一件事两套操作。

**做法**

- 列宽：`.cait-proj-body` 由 `minmax(0,236px) 1fr` 改为 `minmax(180px,208px) 1fr`，`@media(max-width:1180px)` 固定在 180px；列表项内边距 7px → 6px 抵消收窄带来的拥挤。
- 名称换行：`.cait-proj-item-name` 去掉 `white-space:nowrap` 与 `text-overflow:ellipsis`，改 `overflow-wrap:anywhere; line-height:1.35`；`.cait-proj-item-title` 由 `align-items:center` 改 `flex-start`，长名称换行时「中转站」标签仍贴顶。
- 折叠标题：`.cait-proj-addmore summary` 11.5px → 13px、`font-weight:500`、颜色由 secondary 提为 primary，并在 `summary` 前加 `Icon plus`；位置保持在文档表下方——挪到文档卡头部会与「新建文档 / 导入文件」挤在一行，项目多、文档名长时反而更乱。
- 打开项目一律落到「项目」页签：从「所有文档」点项目名时，`requestProject` 先 `setProjectTab('projects')`，未保存拦截后 `resolvePendingNav` 的 `kind === 'project'` 分支也同样切页签——此前详情只在后台载入，界面仍停在表格上，看起来像点击无效。
- AI 审校（单句段）：`reviewSegment({documentId,index,target?,before=3})` 只审当前句段，`target` 可传草稿或粘贴文本；上下文取前 3 条有译文句段的「原文 => 译文」、项目/文档 brief 与术语库命中；结果不写入整页 QA 报告，回填沿用「只改草稿并标脏」。
- 列表行去重：项目列表每行原本还挂一颗报告按钮，与详情页顶部的「项目报告 ▾」重复，且作为整行按钮的兄弟节点只能换行落到下一行左侧（看起来像多出来的小图标）。直接删除该按钮与 `.cait-proj-report` 样式，`ProjectList` 不再需要 `onPickReport`。
- 中转站去重：默认项目的名称就是「中转站」，再渲染一枚「中转站」标签会重复；改为 `project.inbox && project.name !== t('projects.inboxTag')` 才显示标签，改名后仍能识别它的特殊身份。
- 本地 MT 移入设置：`LocalMtFields` 抽成共用组件（设置弹窗与右栏 `LocalMtModal` 都渲染它），设置里新增「翻译方式」二选一与「清除已保存的 API Key」；保存时 `saveSettings` 把 `mtLocal` 摘出来交给 `setMtLocal`，右栏 MT 头部改为显示实际生效的 `本地端点 · 模型` / `DSH 路由 · 模型`。
- 移动统一：抽出模块级 `moveMenuItems(t, projects, doc, onMove)`，项目详情行与「所有文档」都用它生成「移动 ▾」菜单（列出其他项目 + 中转站，按 `project_inbox` ↔ `''` 归一排除当前项目）；删除 `MoveDocModal` 与 controller 的 `openMoveDocPicker` / `pickMoveTarget`，少一条无人走的路径。

**验证**：`_dev/test-ui-projects.mjs` 增加「项目详情移动菜单列出其他项目 / 不列当前项目 / 点目标直接回传」，以及三条样式静态断言（列宽、名称换行、折叠标题字号），80 项全过；`run-tests` 五套全过；`audit-workflow` 138/138。

**边界**：菜单里项目名过长会换行撑高菜单项，未做截断；列表列宽度是固定区间，不提供拖拽调整。

### 29 「AI 工作区」：预翻译 / AI 重译 / AI 审校

补充（1.2.16）：三张卡的标题行改成整行可点的原生按钮——空白的 `cait-ai-grow` 从标题行移进按钮内部，按钮 `flex:1`；右侧「复制 / 采纳 / 清除」留在按钮外，因此不需要 `stopPropagation`，也不会被热区覆盖。

同一版（1.2.16）把 AI 卡片动作按钮（复制 / 采纳 / 清除 / 回填）改成胶囊描边：`.cait-ai-card .cait-minibtn:not(.cait-copy-btn)` 高 26px、圆角 14px、`border-l2` 描边配 `bg-layer-2` 实底；悬停底色 `bg-layer-3`、描边混 45% 品牌色，按下 `translateY(1px)`，禁用半透明。行内小方形图标（`.cait-copy-btn`）与备注/术语/项目行里的同名按钮不受影响。

卡片标题与「原文 / 译文」栏标题也统一成胶囊：标题按钮不变（仍 `flex:1` 整行热区），只在内部加一层 `span.cait-card-pill` 画胶囊（26px / 14px 圆角 / `border-l2` / `bg-layer-2`，悬停 `layer-3` + 45% 品牌色描边，聚焦环挂在胶囊上），这样「点空白折叠」与「胶囊观感」两不误；「原文 / 译文」的 `.cait-label` 在 `.cait-rev-src/.cait-rev-target` 内改成静态 chip（24px 高、12px 圆角、`border-l1`、12.5px/700），复制图标与语言 chip 仍在框外。

测试里加了「样式守卫」断言：直接读 `client/styles.js` 校验动作按钮、标题胶囊、栏标题 chip 三条规则与关键属性存在，避免重演 1.2.13 那次「类名写了、样式没进 CSS 模板」的事故；另补结构断言（胶囊内只含箭头与文字、空白热区在胶囊外）。

**动机**：用户指出右栏「AI 翻译」与中间「机器建议」各说各话——同一句段两处按钮、两处结果；AI 审校又藏在右栏另一张卡里，用的时候要来回看。希望合成一处、按重要性排列，右栏只留设置。

**做法**

- 中间列改成三张可折叠卡片：预翻译结果（原「机器建议」，只展示 `segment.suggestion` 与来源）、AI 重译（`reviseSegment`，结果写 `segment.revise`，不覆盖预翻译底稿）、AI 审校（原 `reviewSegment` 面板卡搬到这里）。折叠用 `.cait-ai-card.is-open` + `> *:not(.cait-ai-title){display:none}` 实现，卡片内容保持常驻，切开关不丢输入。
- `lib/revise.js`：`reviseSegment({documentId,index,before})` 取前 N 条**有译文**的句段（原文 => 译文，各 600 字）、项目/文档 brief、命中术语（最多 12 条，带 forbidden/preferred 标记）；优先本地 MT，其次 DSH 路由（`purpose: 'cait-revise'`）；输出清洗掉代码围栏与引号后写 `segment.revise = { text, at, provider, model, before }`。错误码 `REVISE_EMPTY_SOURCE` / `REVISE_EMPTY` / `REVISE_UNAVAILABLE` / `REVISE_ROUTE_ERROR`。
- 右栏标签改名「AI 译审」，内容变成设置页：翻译方式（路由 / 本地端点，与设置页共用 `LocalMtFields`）、三个开关（`settings.features.{suggestion,revise,review}`）、上下文条数（`settings.reviewContext` 0–5）。开关与条数走 `saveSettings` 持久化；开关只影响显示，不清除已存结果。
- 复制按钮：原文行、译文栏标题、预翻译结果、重译结果、审校建议各一颗，统一 `onCopy(text)`。
- 术语统一：「项目翻译预设 / 文档翻译预设」取代「项目说明 / 项目 brief / 文档说明 / 文档 brief」的混用；AI 助理底部改为两颗按钮（存为文档预设 / 存为项目预设），分别写 doc.brief 与 project.brief，写项目后立即刷新项目设置页。
- 编辑区文档头压成一行并吸顶（标题 + 语言对 + 进度百分比 + 预设 / 资源 / 分析三个入口），删掉与顶栏重复的大进度块；原文卡 position:sticky;top:44px，长句段滚动时原文常驻。

**验证**：`_dev/test-report-contract.mjs` 增 14 项（重译返回、前文/术语进提示词、不覆盖 suggestion、不写 review、错误码、持久化往返），52 项全过；`_dev/test-ui-controller.mjs` 增 8 项（重译写入、采纳只改草稿、清除、预览/保存/恢复默认/取消），68 项全过；新增 `_dev/test-editor-ai-cards.mjs` 21 项、`_dev/test-panel-review.mjs` 改为设置页断言 18 项；七套件全过；`audit-workflow` 138/138。

**边界**：一个句段只保留一条重译结果（再点即覆盖）；前文只取「有译文」的句段，未翻译的段落不参与上下文；关闭开关后已存的重译/审校结果仍留在数据里，只是不显示。

**预设对话框与「从参考文档归纳」（1.2.12 追加）**

- 文档头五个入口：文档翻译预设 ｜ 项目翻译预设 ｜ 资源 ｜ 分析 ｜ 项目详情，全部 `inline-flex` 对齐。
- `PresetModal`（`client/components/dialogs.js`）同时服务两种范围：标题与提示按 `scope` 切换，底部保留原有保存逻辑。
- `lib/brief-learn.js`：最多 3 个文件（DOCX 走 `parseDocx`、XLSX 走 `parseXlsx`、其余按 UTF-8），抽样 60 行 / 3 万字符，要求模型只返回六字段 JSON；结果只回填表单，不写库。
- 冲突处理：与现有字段不同时逐个给「保留 / 替换 / 合并」，默认保留；空字段自动填入新值。
- 分析提速：`tmPrepared`（按条目 updatedAt 缓存归一化）、`tmKeyIndex`（按语言对 + 原文建索引，精确命中直接返回，不再扫全库）、`analysisCache`（按文档版本 + 库修订 + TM 条数）。488 句段 × 2000 条 TM 从 21 秒降到约 2 秒。

### 30 翻译预设对话框：归纳区与模式控件

**动机**：预设对话框里「从参考文档归纳」与三种模式挤在一起，模式按钮还退化成浏览器默认外观，用户看不出哪三个是「模式」、当前选中哪一个。

**做法**
- 归纳区加标题行（`preset.learnTitle`，sparkles 图标 + 12px/600 文字），下面依次是模式控件、选择文件与「开始归纳」、一句固定说明（`preset.learnSummary`，三模式共用），错误与归纳来源在末尾。
- 模式控件是贴合内容的胶囊：外层 `display:inline-flex` + `flex-wrap:wrap` + `align-self:flex-start` + `max-width:100%`，内层按钮 20px 圆角、间距 8px；未选中项实底 + 1px 描边，选中项品牌色 20% 底 + 62% 描边 + 1px 内阴影。
- 预设对话框主按钮按范围显示「保存文档翻译预设 / 保存项目翻译预设」，两个预设共用同一套模板。

**边界**
- 只负责版式与文案；模式选择不影响已保存的预设内容，也不改变文档覆盖项目的优先级。
- `.cait-learn-title`、`.cait-learn-modes`、`.cait-chipbtn` 与冲突选择区共用同一套胶囊样式。

### 31 预设文件的导入与导出

- 动机：翻译预设（六个字段：领域 / 读者 / 语气 / 备注 / 不译项 / 风格样例）以前只能在这一个插件里编辑，团队之间、或想把老项目沉淀下来的规则复用到新项目时，只能手工复制粘贴。
- 做法：两个预设对话框底部各放「导入预设文件 / 导出预设文件」。
  - 导出用 DOCX 作载体：首行 `CAIT-PRESET v1 · scope=… · 时间 · 名称`，两段中英使用说明（只改右列内容、勿改表头/字段名/行序），一张固定两列表格（`字段 Field` / `内容 Content`，六行固定顺序，空值写「—」）。载体重在「人可读、可在 Word 里改内容」，因此不用 JSON。
  - 导入同时接受这份 DOCX 与两列 XLSX（第一列字段名、第二列内容）。字段按名字匹配，中英文别名都认（「领域」「Domain」「domain」等价），并在匹配前去掉括号注释与 `/` 后的说明；未识别的行汇总成一条提示，缺失字段也列出来。
  - 导入只解析、不写库：值回填到表单，已有内容的字段逐项询问「保留 / 替换 / 合并」（默认保留，合并只追加），由原本的「保存…翻译预设」按钮落库。文档预设覆盖项目预设的继承关系不变；项目与文档的文件可互导，字段按名字对齐。
- 实现位置：服务端 `lib/preset-file.js`（构建 DOCX、解析 DOCX/XLSX、字段别名表）+ `lib/preset-methods.js`（`exportPreset` / `readPresetFile` 两个只读方法，注册为 store mixin）；客户端 `PresetModal` 复用归纳区的冲突处理，新增底部导入导出按钮与状态行。
- 验证：契约测试覆盖「导出→导入」六字段往返、范围标记、未知/缺失提示、非 ZIP 与空文件拒绝；界面测试覆盖按钮、上传回填、导出回传表单。`scripts/check-errors.mjs` 同步登记 `PRESET_FILE_*` / `PRESET_TABLE_MISSING` / `PRESET_SCOPE_INVALID`。
- 边界：单文件 5 MB 上限；只认「字段/内容」两列表格；导入不修改 scope；DOCX 里的富文本格式在导入时按纯文本读取。

### 32 CAT 助手分色折叠、术语按光标插入、预设三源合并

**动机**：1.2.16 验收后用户提三处：①CAT 助手五个标签（1.2.20 起为四个）的数字全灰，看不出哪一项在提示，且点当前标签没有反应；②点原文下的术语按钮，译文总被接到末尾，想插在句中做不到；③项目详情页的「项目翻译预设」摘要明明有内容，点「编辑翻译预设」却是空表单。同时用户追问：项目预设可以从项目详情页、文档页对话框、AI 助手三处修改，AI 随时可能覆盖手工内容，需要明确的优先级与告知方式。

**做法**

- 计数分色：`.cait-count-tm` 用蓝、`-glossary` 用琥珀、`-qa` 用红，都保留基础 `.cait-count` 的三级色兜底；检查计数为 0 时仍不渲染（与原来一致）。当时选的三个 token 有误（`brand-primary` 是墨色、`state-warning-primary` 不存在），1.2.18 已改正并加了守卫测试，见 §33。
- 折叠：`CatPanel` 加 `collapsed` 状态与 `pickTab(key)`——点当前标签且未折叠就折叠，否则展开并按需 `setTab`；`useEffect` 在 `tab` 变化时复位，保证从「检查」跳转过来时一定是展开的。
- 术语插入：新增 `client/workbench/insertion.js`，`termInsertion(text, at, value, targetLang)` 纯函数——光标夹到 `0..length`；`SPACELESS_LANGUAGES`（zh/ja/ko/th/lo/my/km/bo）不加空格；其余语言只在插入点紧邻 `\p{L}\p{N}` 或前置标点时补一个空格，避免「词 词」变「词 词 词」。controller 用 `caretRef` 记录译文框最近光标（点击、按键、选区变化都上报，切句清零），`applyTerm` 在光标处插入并恢复光标；`applyTm` 整段替换后把光标放到末尾。
- 预设三源：
  - 优先级「手动编辑 > AI 整理」：`setProjectBrief` / `setBrief` 增加 `source` 参数（`'ai' | 'manual'`）；`source === 'ai'` 时空字符串视为「AI 没意见」，不删除已有字段，有字段才写 `updatedAt` 与 `source`。
  - 冲突只在「双方都非空且不同」时成立（`briefConflicts`）；AI 写回先取现有 brief，无冲突直接 `mergeBriefPatch(existing, proposed, 'all')` 并 toast 合并字段数，有冲突弹 `PresetConflictModal`（逐行显示旧值 → 新值，三个出口：全部采用 / 只补空缺 / 取消）。
  - 来源可见：`brief` 内部保存 `source` 与已有的 `updatedAt`（不新增项目顶层字段，避免改 `restoreProject` 白名单），项目详情摘要与两个预设对话框渲染「最后修改：手动编辑 / AI 整理 · 时间」。
  - 文档覆盖提醒：文档已有 `brief` 时，AI 助理对话框提示「本篇文档的预设会覆盖项目同名字段」，并保留「存为文档预设」的主按钮。
- 空表单修复：`PresetModal` 原来只读首次 props，项目 brief 异步到达后不会更新；现在 `loading` 时单独渲染加载态、不挂表单，就绪后由渲染处的 `key`（`preset-loading` / `preset-ready`）触发重挂载。

**验证**：`_dev/test-term-insertion.mjs` 16 项（中/日/泰不加空格、英语贴词与标点、已有空格、行首、越界、空值与负光标）；`_dev/test-report-contract.mjs` 增 11 项（来源与时间、AI 不清空手工字段、手动清空仍生效、冲突判定、合并保留来源）；`_dev/test-preset-modal.mjs` 28 项（来源行、加载态无空表单、冲突框新旧值与两个出口）；`_dev/test-dialog-ai-presets.mjs` 8 项（有无文档预设时的提示）；`_dev/test-panel-review.mjs` 27 项（三个计数类名、折叠与再展开、切标签回传）。`run-tests` 10 套 18.3s 全过，`audit-workflow` 138/138。

**边界**：只记住译文框最近一次光标，切换句段即清空；不分词语言的判断按目标语前缀匹配，混合语种（如 zh-TW、ja-JP）沿用前缀规则；AI 合并只挑非空字段，不会因为 AI 想「删除」而清空手工内容——清空必须手动操作。冲突框不区分「AI 执行期间被改」与「早就不同」，两种都会先问一次。

### 33 DSH 主题 token 的真实取值：计数配色为什么没生效

**现象**：1.2.17 装上后三项计数只有「检查」是红的，`2003` 与 `651` 看着和标签一个色。代码、类名、已装产物（`client.js` 662,569 B）都确认是新的，不是缓存。

**根因**（两条都在宿主主题里，不在插件代码）：
- `--dsw-alias-state-warning-primary` 这个名字**在 DSH 里不存在**（在 `app.asar` 全文搜索 0 次），正确写法是 `--dsw-alias-state-warn-primary`。CSS 遇到未知的自定义属性不会报错，`color` 整条声明被丢弃，元素回落到上一层的 `color:inherit`，于是和标签同色。
- `--dsw-alias-brand-primary` 在暗色主题里定义为 `var(--dsw-static-neutral-bluish-1000)`，也就是**墨色**（近白）；DSH 自己的样式表里甚至留了注释 `Business blue, not brand-primary: that token resolves to ink in this sheet`。所以「品牌蓝」在这个主题下根本不会变蓝。
- 真正可用的是语义色：`--dsw-alias-state-business-primary`（蓝，DSH 拿它做 focus ring 与 caret）、`--dsw-alias-state-warn-primary`（琥珀）、`--dsw-alias-state-error-primary`（红），另有 `-success-`、`-info-`（`info` 本仓库实测不存在）。

**做法**：三条计数规则改用上述三个语义色，并各带十六进制兜底（`#4c8dff` / `#d9a441` / `#de5b56`），即使宿主以后改 token 也还能看出颜色；同样拼错的 `.cait-alignwarn` 与 `.cait-confidence.low` 一并改正。`_dev/test-panel-review.mjs` 加 6 条样式守卫（读 `client/styles.js`，断言三条规则引用真实 token、带兜底色、样式表里不再出现 `state-warning-primary`）。

**验证 token 是否存在的土办法**：把 `app.asar` 按 latin1 读成字符串，对插件用到的每个 `--dsw-*` 做一次 `split().length - 1` 计数；为 0 的就是死 token。本轮扫描 24 个 token，另有 `bg-secondary`、`bg-tertiary`、`border-secondary`、`label-danger`、`label-warning`、`state-info-primary` 六个同样不存在（暂未改动，等确认映射关系）。

**边界**：本主题下 `brand-primary` 只能当「前景墨色」用，想表达品牌蓝必须换语义色；按钮底色里 `color-mix(brand-primary …)` 混出来的是灰色而不是蓝色调，涉及配色的新样式应优先用 `state-*` 语义色。

### 34 死 token 治理：check-tokens 与允许清单

**背景**：§33 修完三条计数规则后，用同一套「扫描 styles.js 里每个 `--dsw-*`，到 `app.asar` 里数出现次数」的办法复查，发现还有 6 个 token 在 DSH 里根本不存在：`border-secondary`（3 次）、`bg-secondary`（2 次）、`bg-tertiary`（4 次）、`label-danger`（5 次）、`label-warning`（1 次）、`state-info-primary`（11 次），共 18 行 26 处，分散在资源列表、分析统计、危险按钮、首页拖放区、崩溃面板。它们从上游 CAIT 一路带过来，一直没被人发现，因为「未知自定义属性不报错、整条声明被丢弃」——样式看着能用，只是悄悄用了默认值。

**映射依据**（都在 DSH 自己有引用的 token 里，语义最接近）：

| 死 token | 替换 | 依据 |
|---|---|---|
| `bg-secondary` | `bg-layer-2` | 面板/输入区的次级底色，DSH 自己用它做卡片与空态底 |
| `bg-tertiary` | `bg-layer-3` | 悬停与轨道底色，比 layer-2 再深一层 |
| `border-secondary` | `border-l2` | 列表与卡片的常规描边 |
| `label-danger` | `label-error` | 危险文字色，保留 `#d9534f` 兜底 |
| `label-warning` | `state-warn-label` | 警告文字色，保留 `#c58a2a` 兜底 |
| `state-info-primary` | `state-business-primary` | DSH 没有 info 语义色；蓝色用 business（焦点环/caret 同色），加 `#4c8dff` 兜底 |

**做法**：`scripts/check-tokens.mjs` + `scripts/token-allowlist.json`（237 个 token 的快照，由 `--refresh` 从 `app.asar` 生成）。检查时递归扫 `client/**/*.js`，把每个 `--dsw-(alias|static)-*` 与快照比对，缺一个就打印 `file:line token` 并以退出码 1 失败；已接入 `npm run check`，因此本地全量检查与 CI 都会拦住新写的死 token。快照提交进仓库，是因为 CI 机器上没有 DSH 安装、读不到 asar；DSH 升级后用 `DSH_ASAR=/path/to/app.asar node scripts/check-tokens.mjs --refresh` 重生成。

**边界**：快照只能证明「DSH 自己的样式引用过这个名字」，不能证明它在当前主题下有可见颜色（§33 的 `brand-primary` 就是反例）；语义与观感仍需人看。快照会随 DSH 版本过期，升级后第一次跑检查若报「缺 token」，先确认是新版本新增的名字再 refresh。

### 35 AI 控制台：两层配置、上下文预算与中转站门禁

**问题**：1.2.12 的「AI 译审」是 CAT 助手右侧栏里的一张设置页，把 MT 路由、三个功能开关和一个上下文条数挤在一起。它有三个结构性缺陷：①只有一份全局设置，多项目并行时互相踩；②上下文只能填「前几句」，重译/审校永远看不到后文；③开关与上下文混在 MT 设置里，用户分不清「这是给机器翻译的还是给 AI 的」。

**方案**：配置分两层，全局住 `settings`（`mt` / `review` / `chat` 三条路由、`features`、`ai.contexts`、`ai.injection`），项目住 `project.ai` 且是**稀疏覆盖**——只存改过的键，没改的自动跟随全局。合成器 `lib/ai-config.js` 的 `effectiveAi(global, project)` 返回一份生效配置，外加 `sources` 记录每个键来自哪一层，UI 用它显示「跟随全局」徽标与保存时的差异。

**上下文预算**：单侧上限 8 句，**前后合计也是 8**（`clampWindow`），顺序为先夹后文再夹前文——用户把后文调到 8 时前文自动归零，而不是两边都留 8 再偷偷截断。每条上下文 600 字符截断（`MAX_CONTEXT_CHARS`），既防止长段落吃满 token，又保留术语与语气线索。默认值：重译 `{3,0}`、审校 `{3,1}`、对话 `{0,0}`。

**门禁位置**：中转站文档调 AI 前要先移出，这个判断**只在客户端与服务端写设置处**做（`requireAiProject` / 客户端 `aiInInbox`），没有塞进 `reviseSegment` / `reviewSegment` / `reviewDocument` / `aiChat`。原因：`_dev` 里有 3 套测试直接对 inbox 文档调这些方法，把门禁放进调用层会让测试与「导入后立刻试一下」的正常用法一起坏掉。移动成功后由客户端重放原动作（`pendingAi` + `runPendingAi`），批量审校按原批次去重、对话只回填输入框。

**预览不花钱**：`previewAiContext` 只调 `buildRevisePrompt` / `buildReviewPrompt` / `buildChatContext` 拼字符串，不碰模型；UI 显示 provider/model、字符数与完整提示词。这让「我到底发了什么」可验证，也是排查上下文配置的唯一直接手段。

**边界**：项目级只做稀疏覆盖、没有「继承链」（文档级不做，避免第三层）；路由由 `resolveAiRoute` 在 provider 为空或 `mock` 时退回复译/审校的原解析器，因此离线术语替换仍可用；`chat` 路由独立后，AI 对话与翻译可以用不同模型。

### 36 AI 控制台首帧草稿：数据没到就挂载，会把 0 存进项目覆盖

**现象**：1.2.20 发出去后，用户打开「本项目」作用域，路由全是「跟随全局」、温度一律 0.2、上下文全 0，保存后项目设置就固定成这副样子；全局默认看起来也没被复制。

**根因**：`openAiConsole` 先 `setModal({type:'aiConsole'})` 再 `await loadAiConsole(...)`，所以弹窗在 `aiConsole.data === null` 时就已经挂载。`AiConsoleModal` 的草稿用 `useState(() => initialDraft(scope, data, settings))` 只初始化一次，此时 `data.effective` 是空的：`contexts` 全 `{}`、`routes` 全 `{}`，渲染层再用 `?? 0` 与 `?? 0.2` 兜底，于是界面看起来「有值」，其实全是占位。用户一按保存，`sparseFromDraft` 拿它与全局比：`Number(undefined) !== 3` 成立，于是把 `{before:0, after:0}` 写进项目覆盖；温度因为 `undefined` 被跳过，但界面已经显示了假的 0.2。

**修法**：渲染时把「数据是否就绪」纳入 `key`（`scope + ready/loading`），数据到达即重建组件、重跑初始化；加载中只渲染 Spinner 与文案，不渲染表单，保存按钮保持禁用。另加「恢复跟随全局」：把全局草稿交给 `onSave`，`sparseFromDraft` 与全局相等 → 空对象 → 服务端 `delete project.ai`，一条路径完成清除，不需要第二个接口。

- 中转站文档确认时只推进状态，不写记忆库；库导入与「替换现有预设」都先给一次确认。

- 暂存区的确认改为「确认并写入草稿」：按钮右侧不再常驻说明，第一次点击弹一次说明（可勾「不再提醒」，记在本机浏览器）。

**教训**：模态里用「一次性初始化」的 `useState` 时，必须保证挂载那一刻的数据已经是最终数据；否则要么用 `useEffect` 同步，要么把就绪状态放进 `key` 强制重挂载。占位值（`?? 0`、`?? 0.2`）会让缺失数据看起来像真实配置，是这类 bug 最好的伪装。测试里补了「项目页草稿等于生效值（3,0,3,1,0,0）」与「恢复跟随全局得到空 sparse」两条守卫。

**顺带**：底栏按钮曾写成 `modal.cancel` / `modal.save` 两个不存在的键（界面直接显示键名）；`check-locales` 只检查三语是否齐平、不检查代码里引用的键是否存在，所以没拦住。已改用 `panel.cancel` 与按作用域区分的 `ai.saveProject` / `ai.saveGlobal`，并把测试里的文案断言一起改掉。

### 37 文案的指代方向与被遮住的失效控件

**现象**：AI 控制台在「模型路由」下方写着「未启用本地端点；预翻译与 AI 重译使用下面的翻译路由」，可下面其实是「上下文」区——路由在上方。同时本地端点启用时，"AI 翻译"这一行的路由下拉仍显示可选，实际却被本地端点接管、根本不生效。

**根因**：文案是照着"先写说明再写控件"的草稿习惯写的，落版后说明被放到控件下方，指代方向没跟着改；而本地端点的优先级只写在服务端（`mt-translate.js` 里 `local.enabled && baseUrl && model` 优先），界面完全不知道"这行此刻无效"，于是继续把不可用的控件画成可用。

**做法**：
- 说明改为定义 + 状态两句，且定义句放在路由行**上方**：「AI 翻译」= 预翻译 + AI 重译，共用一条路由；状态句只讲事实——本地端点在插件设置里配置，启用后走本地端点、上面的路由暂不生效。
- 服务端把本地端点状态一并返回（`projectAiState.local`），前端据此把该行置灰、控件 `disabled`，并在行尾显示「本地端点优先」chip；关闭本地端点后自动恢复。
- 测试补两条：本地启用时三个控件全部 disabled 且有 chip；本地关闭时三个控件可编辑且无 chip。另加一条「文案不得出现『下面的』」的反向断言，防止方向性表述回潮。

**教训**：凡是"某某在上/下/左/右"的文案，落版后必须按实际 DOM 顺序复核；凡是服务端存在"某配置会覆盖某控件"的优先级，界面要么置灰、要么显式说明，最忌讳的是画成可用却不生效。

### 38 设置页文案与实现对齐

**问题**：设置页仍在描述 1.2.12 之前的分工——「机器翻译」「MT provider 路由」、单独的「AI 审校模型」段与温度输入；而这些配置从 1.2.20 起已统一收进 AI 控制台（`settings.ai` / `settings.review` / `settings.mt` 由控制台读写），页面两处都能编辑同一份数据，说明句却指向错误的位置。

**做法**：删掉设置页的审校段与温度，只保留「AI 翻译」路由（provider / 模型）与本地端点；路由改称「模型路由」，本地端点说明写成「只接管 AI 翻译（预翻译与重译）……在 AI 控制台里设置」，并在下方给出「打开 AI 控制台」按钮。术语统一走 locale：翻译记忆库、已译待确认、高风险、AI 助理、本地端点、图像识别路由。

**边界**：设置页不再写 `review` 与 `temperature`，旧值由 `lib/settings.js` 的迁移逻辑继续读取；`check:locales` 的三语齐平与死键扫描保证删掉的键没有残留引用。
### 39 死键检查：三种引用写法与允许清单

**问题**：文案键只增不减，删功能后残留的键没人发现；而「有没有人用」并不好判断——`t('error.' + code)` 与 `t(`review.provider.${p}`)` 都看不到完整键名。1.2.23 清理死键时，最初的扫描器只认字面量，误判 `home.tabsPaste`/`home.tabsFile` 与 `preset.conflict.*` 为死键，靠测试失败才发现。

**做法**：把判断逻辑抽成 `scripts/lib/locale-usage.mjs`（纯文本分析、可单测），识别字面量、模板前缀、字符串拼接三种写法；`check-locales.mjs` 默认严格（有死键即失败），确需保留的键进 `scripts/locale-allowlist.json`，清单里的键必须存在、已有引用时提示移除。

**边界**：`变量 + '.后缀'` 的后缀拼接无法静态识别（客户端当前没有这种写法）；真出现时把键写进允许清单并注明。
### 40 当前句段跟随、品牌名节点与入口收拢

**现象。** AI 助理总是谈第 1 段；设置页里的产品名与正文同字重；CAT 助手五个入口在窄栏里换行、检查标签的高亮条压在文字上；从设置页打开 AI 控制台偶发崩溃。

**根因。**

- 客户端 `sendAi` 调 `aiChat` 时没带 `index`，服务端按缺省 0 处理。助手读的是「当前句段」的语义，缺省值却把语义偷换成了第 1 段。
- 产品名以裸文本混在句子里，CSS 无法只给这一段上字重。
- 标签高度 29px、高亮条用 21% 品牌色填充，五个入口挤在一行时文字换行，填充条又压在文字上。
- 项目列表有的路径返回数组、有的返回 `{list}`，`projects.filter` 直接调用就会崩。

**做法。**

- `sendAi` 带 `index`；`AiChatModal` 收 `segment/index/total` 并在顶部渲染句段卡（1 基序号 + 原文 + 已有译文），切句段时随之更新。
- 文案里写 `{brand}` 占位，`withBrand()` 切成「文本 + `<strong class="cait-brand-inline">` + 文本」；错误提示这类无法挂节点的位置改成不带品牌名的说法，而不是硬塞 HTML。
- 标签高度降到 25px（与右侧库按钮同高），激活态改为 `box-shadow: inset 0 -1.5px` 的细线，去掉填充底；AI 助理作为动作按钮放在标签行里，点击只打开对话框、不切 tab，检查固定最后。
- 需要数组的地方统一 `Array.isArray(x) ? x : []`；渲染层传规范化后的值，弹窗内部再兜一层。

**边界。**

- `window.close()` 只对脚本打开的窗口有效；被拒绝时提示用窗口按钮，不重试。
- 品牌名节点只在可达文案里生效，别把 `{brand}` 写进错误提示与加载失败这类纯文本通道。
- 句段序号按 1 起显示，请求仍用 0 基 `index`；两者不要在同一层混用。

### 41 中转站暂存区、文档改名与顶栏返回

问题：中转站既是「项目」又是暂存区，语义重叠。它出现在「项目 N」的计数里，详情页带着项目名称、预设、资源绑定、交付内容与工时，用户可以直接给项目预设、绑翻译记忆库，甚至从 API 绕过界面调用预翻译与 AI 接口——而它本该只是「还没归类的一批文档」。

做法：

- 列表层：projectCount 只数真项目，中转站固定排在最前，标题旁标「中转站」。
- 详情层：中转站走独立分支，只保留说明与文档表；设置、预设、资源、交付、工时五个分区整体不渲染（用 inbox 条件包住数组），文档表保留打开、移动、改名、单文档报告与导出。
- 命名层：updateProject 在 inbox 上拒绝名称、翻译预设与资源绑定字段，抛 INBOX_PROJECT_LOCKED；deleteProject 依旧拒绝删除。
- 入口层：预翻译、AI 重译、单段审校、批量审校、AI 对话、AI 控制台（含 Ctrl+Shift+A）六个入口先查项目归属，中转站则弹「先移入项目」，移动成功后重放原动作；服务端五个 AI 接口在入口处补 requireWritableDocumentProject，防止绕过界面直接调用。
- 改名层：文档改名只改名称，不动句段与译文；服务端 renameDocument 校验空名、清洗换行与制表符、截断到 120 字并写 updatedAt。
- 置灰层：文档视图打开中转站文档时，AI 控制台、预翻译、交付与「更多」按钮直接置灰并给出「先移入项目」提示，查找替换不受影响——比点了才弹框更早告诉用户边界。
- 返回层：顶栏「← 返回」按 文档 → 项目 → 欢迎页 逐层退，库与对齐直接回欢迎页，Alt+← 等效；「退出到 DSH」只在欢迎页渲染，跳根路径而不是关闭窗口。

边界：历史数据里中转站可能残留项目级字段（预设、绑定库、brief），读取时忽略、保存时清空；文档详情里若手动绕过入口，服务端会以 PROJECT_REQUIRED 拒绝，而不是静默写入。

教训：当同一条记录被两种语义共用时，先把它拆成两个概念（这里拆成「项目」与「暂存区」），再在每个入口做归属检查——只在界面上隐藏按钮，挡不住 API 调用。

### 42 语言对：规范标签、项目锁定与可读下拉

**问题**：语言代码在各处自由填写，`en`、`eng`、`zh`、`zh-cn` 混用；欢迎页还是两个自由文本框，写错也不报错。项目之间也没有语言边界，一篇日文文档可以放进英文项目，预翻译和记忆库命中都会变得没有意义。

**做法**

- `lib/lang.js` 成为唯一入口：`normalizeLanguage`（宽松，读旧数据用）、`assertLanguage` / `assertLanguagePair`（严格，写表单用）、`sameLanguage`、`restoredLang`。内置 20 个标签（含 en-US、en-GB、zh-CN、zh-TW、pt-BR、es-419 等变体），其余用「其它」自定义，格式限定为 `xx` 或 `xx-YY`。
- 别名表把 `eng`、`zho`、`chi`、`zh`、`zh-hans`、`zh-hant` 等映射到规范标签；**先让 Intl 规范大小写再查别名**，否则 `zh-cn` 会被基础别名 `zh → zh-CN` 拉成非规范的 `zh-cn`（第一次实现就踩了这个坑）。
- 项目在创建时确定语言对（缺省取全局设置），之后 `updateProject` 只允许在尚未确定时补写，改了直接 `PROJECT_LANGUAGE_LOCKED`。项目内新建文档强制继承；首篇文档进入空项目时反推项目语言对（`adoptProjectLanguages`）。
- 批量移入先整批校验再改数据（`assignProjectDocuments`），避免一半文档进了项目、一半被拒。
- 客户端 `LanguageField`：`Intl.DisplayNames` 现算可读名，选项文本为「中文（中国）· zh-CN」；选「其它」出现输入框；`SwapLanguages` 一键对调。
- 新建项目从左侧内联输入框改为弹窗（名称 + 语言对）——内联创建会立刻用全局语言对锁死项目。

**边界**：`zh-CN` 与 `zh-TW` 视为不同语言，但 `zh-CN` 与 `zh-hans` 相同；旧库里完全无法识别的值在恢复时报错而不是静默丢弃；项目语言对锁定后没有「改语言」入口，需要新建项目重导。

### 43 预设归纳：多份参考、合并策略与项目配额

**问题**：一次只能选 3 个文件（双文档模式实际只读前两个），第三个被静默丢弃；归纳结果每次整份覆盖表单，手改过的字段会被冲掉；没有用量上限与来源记录。

**做法**：`lib/brief-learn.js` 接受多文件（每侧 ≤3），提示词按原文/译文分组抽样（合计 3 万字符），返回 `entry` 与 `quota`；配额按项目累计（12 份、20 万字符），读取已有 `learnSources` 校验；合并策略在客户端即时作用于表单（只补空缺 / 全部替换 / 逐字段确认）。

**边界**：`learnSources` 最多 12 条，只做追溯不进提示词；配额按项目而非按轮。

### 44 参考文件归纳的帮助入口

**问题**：归纳区只有模式与文件列表，用户不知道重复归纳会不会覆盖手改字段、配额怎么算。

**做法**：标题右侧「帮助」按钮展开说明（用途、三种模式、只补空缺、优先级、配额与抽样、学习记录），文案进 locales 三语。

**边界**：帮助只解释不改变行为；不新增弹窗层，避免与外层 Modal 叠加。

### 45 提醒按钮：把策略说明从常驻改成按需

**问题**：1.2.21 起，CAT 助手顶部常驻一行「中转站文档默认挂载全局记忆库与术语库」。1.2.28 放开中转站的预翻译与 AI 助理后，这行说明已经不够：用户更需要知道「命中用什么」「确认会不会写库」「导入清空影响谁」。三行常驻会挤掉窄窗版面，只留一句又说不清楚。

**做法**：同一个形态导出「提醒」按钮（感叹号 + 文字），点了才展开三行说明；CAT 助手与中转站文档的 AI 说明共用它，但内容各自贴合场景。中转站文档的提醒末尾给「移至」入口，标题行不再重复放一个。

**边界**：提醒不是警告弹窗，不打断操作、不需要「不再提示」；移动入口只放在标题行，提醒里只说明原因。

**教训**：说明文字从「结论」升级到「规则」时，先问它要不要常驻；常驻的代价是版面，按需的代价是发现性——这一版选按需，并把入口放在标题旁。

### 45b 补写记忆库：共享写入、二次确认与撤销

#### 问题

把文档从中转站移进项目时，之前只改归属，早已确认的译文仍只留在文档里；用户希望顺手补进项目记忆库，但记忆库是共享的，静默写入会影响别的项目。

#### 做法

- 移入成功后弹一次风险确认：说明记忆库共享、影响范围、10 秒内可撤销；项目没有默认写库时，额外说明将写入全局库并再确认一次。
- 写入只取 `status === 'confirmed'` 且有译文的句段，同源文+同译文已存在则跳过。
- 写入结果返回本次创建的记录，撤销按记录逐条回滚，不动原有条目。

#### 边界

- 撤销窗口是界面层的 10 秒提示，过期后需要到资源库手动删除。
- 批量补写可能很慢，文档句段多时按条写入，暂不做进度条。

### 46 小修三则：对象当名字、列表未加载与说明分散

#### 问题

新建项目名变成 `[object Object]`；文档视图打开「移至」时误报没有项目；中转站页的说明散在三处。

#### 做法

- 创建项目把整个表单对象当成了 `name`：统一改成 `payload`（对象或字符串都接受），服务端只收字符串。
- 门禁弹窗的数据来自「项目视图才加载的列表」：打开前先刷新列表；弹窗仍过滤「中转站」。
- 中转站页把说明收到标题卡（一句话 + 支持/暂不支持两行），移除页内重复提示。

#### 教训

跨组件传参先约定形状（字符串 vs 对象），入口侧做一次归一化，比在每个调用点防御更可靠。

### 47 翻译预设字段卡与命名收敛

问题：预设弹窗把六个字段并成一块表单，字段名还是上游旧称（补充说明 / 不要翻译 / 风格示例），收起后看不出填了什么。

做法：每个字段独立成卡——胶囊标题 + 一行摘要（已填内容前 30 字，空则「未填写」），点整行单独折叠；六张卡上下排列，整体收进「翻译预设字段」大折叠。字段统一为 学科背景 / 目标读者 / 译文风格 / 翻译细则 / 不译说明 / 风格样例，归纳标题改为「参考文档归纳」。

边界：字段名同时作用于文档级与项目级预设（共用 brief.* 文案键）；预设文件模板保留旧别名兼容导入。回归见 `_dev/test-preset-cards.mjs`。

### 48 预设弹窗可读性：默认折叠、字段滚动与差异查看

问题：预设弹窗一打开，归纳区、字段区和六张字段卡全部铺开，找一格要滚很久；学科背景 / 目标读者 / 译文风格还是单行框，长内容右侧被截掉；从文件导入时的冲突只有「保留 / 替换 / 合并」三个词，用户不知道各自结果，也看不到两边到底差在哪。

做法：学习区、字段区、六张字段卡默认全部折叠，卡片只留字段名 + 前 30 字摘要，点整行展开；六个字段统一用 textarea（rows 2–4，样式把高度限制在 64–180px，超出在框内滚动），三个原单行字段不再截断。冲突按钮改为「保留现有 / 采用文件 / 两者合并」，提示逐条说明结果；每行加「差异」、区块标题加「查看全部差异」，用 `splitPresetText` 断句、`diffPresetText` 求集合差，弹窗按句列「只在现有 / 只在文件」，另给两栏全文对照；两边内容一样的字段不再出现在冲突列表。

边界：差异按句（句号 / 分号 / 换行）比较，只作提示，不是精确 diff；折叠状态不持久化，每次打开都是收起；「差异」按钮只在冲突行出现，没有冲突时看不到。回归见 `_dev/test-preset-cards.mjs`（默认折叠、单卡展开、六个 textarea、断句与差异纯函数）与 `_dev/test-preset-modal.mjs`（展开后读值、导入填表）。

### 49 非文档视图的「已打开文档」入口

问题：文档标签条只在文档视图出现，切到项目、库、对齐或首页后想回到刚才那篇，只能重新进项目找文档。

做法：顶栏在非文档视图的文档栏位置渲染 `OpenDocsMenu`（`client/components/shell.js`）：按钮显示「已打开 N」，点开列出 `data.openDocuments` 的名称与进度，点行调用现有的 `onOpenDoc`（和标签条同一个 `requestOpenDocument`），点 × 调用 `onCloseDoc`；菜单复用 MoreMenu 的 Esc / 点外部收起写法，关掉一篇后菜单保持展开以便连续关闭，0 篇时整个入口不渲染。文档视图仍用标签条，不重复一套。

边界：入口只在顶栏一处，侧栏与首页卡片不再各做一份；数据来自 bootstrap 快照，切换视图不会额外请求；导出等忙碌状态下关闭按钮禁用。回归见 `_dev/test-open-docs.mjs`（21 项）。


## 附录 A 版本对照（项目层之后）

| 版本 | 主题 | 对应编号 |
|---|---|---|
| 1.2.0 | 作业层原名版（多文件共享 brief/TM/术语库、分析、交付、工时） | 18（前身） |
| 1.2.1 | 修复工作台白屏（解构漏变量） | 24（同类） |
| 1.2.2 | 欢迎页、项目内建文档、可见失败、报告与报价 | 19、23 |
| 1.2.3 | 打开/关闭文档与加载兜底、分析改手动 | 20 |
| 1.2.4 | 顶栏分组与编辑器工具条精简 | 21 |
| 1.2.5 | 欢迎页单入口与「继续工作」 | 22 |
| 1.2.6 | 项目详情重排（可折叠分区、行内菜单） | 23 |
| 1.2.7 | 修复项目详情 hooks 顺序崩溃 | 24 |
| 1.2.8 | 独立弹窗、文档排序与移动、库详情对话框、批量导入 | 25 |
| 1.2.9 | 统一导入器、进度可取消、整批一次归属 | 26 |
| 1.2.10 | 插件说明重写（README / 市场详情 / locale 描述） | 13、09 |
| 1.2.11 | 报告与导出就地选格式、双语 XLSX、回到上次界面、表格版式 | 27 |
| 1.2.12 | AI 工作区（预翻译 / 重译 / 审校）、右栏设置页、预设对话框与归纳、分析提速、列表收窄与移动统一 | 28、29 |
| 1.2.13 | 归纳三种模式（双文档 / 双语对照 / 仅译文）、预设保存按钮带范围、项目入口切视图 | 29 |
| 1.2.14 | 预设对话框版式：归纳标题与固定说明、模式胶囊贴合内容、保存按钮带范围 | 30 |
| 1.2.15 | 预设文件的导入与导出（DOCX 模板 / 两列 XLSX，字段别名匹配、冲突选择） | 31 |
| 1.2.16 | AI 工作区标题整行可点；动作按钮与标题胶囊、原文/译文 chip | 29 |
| 1.2.17 | CAT 计数分色与折叠、术语按光标插入（按目的语补空格）、预设三源合并与来源显示、预设对话框空表单 | 32 |
| 1.2.18 | 修正计数配色（`brand-primary` 是墨色、`state-warning-primary` 不存在），改用 `state-*` 语义色并加兜底与样式守卫 | 33 |
| 1.2.19 | 清掉 6 个 DSH 不存在的 token；新增 `check:tokens` 死 token 守卫与快照 | 34 |
| 1.2.20 | AI 控制台（全局/项目两层、稀疏覆盖与来源标记）、后文上下文与合计上限、中转站门禁与动作重放、对话独立路由 | 35 |
| 1.2.21 | 修 AI 控制台首帧空草稿（项目设置被写成全 0）、底栏未本地化、路由命名与本地端点说明 | 36 |
| 1.2.22 | 「AI 翻译」命名与定义、本地端点启用时置灰并显示 chip、修正「下面的路由」方向错误 | 37 |
| 1.2.23 | 设置页重写、术语统一、清理 44 个死键 | 38 |
| 1.2.24 | 死键检查默认严格、三种引用写法、允许清单 | 39 |
| 1.2.25 | 当前句段跟随（`aiChat` 带 `index`）、句段卡、品牌名节点、CAT 入口收拢与细高亮、AI 控制台崩溃与预设按钮文案 | 40 |
| 1.2.26 | 中转站暂存区、文档改名、顶栏返回与用量用途 | 41 |
| 1.2.27 | 语言对选择器、项目语言对锁定与继承、旧代码规范化 | 42 |
| 1.2.28 | 预设归纳多份参考、合并策略、项目配额、中转站可用预翻译与 AI 助理 | 43 |
| 1.2.29 | 归纳帮助入口、文档数字校正 | 44 |
| 1.2.30 | 提醒按钮、资源库改名与入口收拢 | 45 |
| 1.2.31 | 补写记忆库、预设折叠与清空、排版保真说明 | 45b |
| 1.2.32 | 项目名、门禁列表与中转站说明的小修 | 46 |
| 1.2.33 | 预设字段卡与命名收敛 | 47 |
| 1.2.34 | 预设模板字段名跟随界面（旧名保留别名） | 47 |
| 1.2.35 | 预设弹窗默认折叠、字段可滚动、冲突按钮与差异查看 | 48 |
| 1.2.36 | 非文档视图常驻「已打开 N」入口 | 49 |
| 1.2.37 | 项目详情表格整理：报告并入操作列、排序菜单、单元格换行 | 50 |
| 1.2.38 | 逐篇定稿、按篇报价、项目批次；工具栏删交付与更多 | 50 |
| 1.2.39 | 预翻译 / 查找替换 / 批量移入 CAT 助手 | 51 |
| 1.2.40 | 语言名、单标签条、改名回显、导入判重与 HTML 文本 | 52 |
| 1.2.41 | 定稿同梱 zip、整项目报价、文档删除、MHTML 导入 | 53 |
| 1.2.42 | 下拉浮层、行尾按钮、报价设置、HTML/MHTML 只取正文 | 54 |
| 1.2.43 | 预翻译改成 CAT 面板功能页 | 55 |
| 1.2.44 | 导入前清单、逐篇改名与源语言识别 | 56 |
| 1.2.45 | 移入项目前标出语言对不符 | 57 |
| 1.2.46 | 语言对门禁、批次回填、旧格式导入、文档 id 兜底 | 58 |
| 1.2.47 | 不译段、表格序号与搜索、HTML 标题、导入清单 | 59 |
| 1.2.48 | 语言对回补、文档列对齐、所有文档列宽与字数 | 60 |
| 1.2.49 | 语言对不一致提示带对象名 | 61 |
| 1.2.50 | 判重只看内容、语言对提示改弹窗 | 62 |
| 1.2.51 | 语言族判定、中转站改语言对、导入死锁 | 63 |
| 1.2.52 | 中转站的删除与刷新修复 | 64 |
| 1.2.53 | 中转站改名、格式标签、全库判重 | 65 |
| 1.2.54 | 非对称判重、语言下拉清理、查重入口 | 66 |
| 1.2.55 | 批量操作、撤销导入、行内收敛与二级菜单 | 67 |
| 1.2.56 | 报告命名、CSV、语言族、置顶置底、导入框清理 | 68 |
| 1.2.57 | CAT 助手整列收起 | 69 |
| 1.2.58 | CSV BOM、取消归属三选、清除粘贴、改原文 | 70 |
| 1.2.59 | 预翻译排队、项目报告命名、宽表逐格导入 | 71 |
| 1.2.60 | 兼容 DSH 0.3.0 Web 鉴权 | 72 |


更早的版本（1.0.1–1.1.1）见 `CHANGELOG.md`。

## 附录 B 文件地图

服务端（`lib/`）：

| 文件 | 职责 |
|---|---|
| `store.js` / `store-mixins.js` | 单对象 store 与 mixin 装配 |
| `documents.js` / `segments.js` | 文档创建、句段状态机 |
| `projects.js` | 项目实体：状态分档、分析、报价、报告、交付、工时、文档排序 |
| `ai-config.js` / `ai-console.js` | AI 配置合成（两层 + 来源）、上下文窗口与摘要、控制台读写与门禁 |
| `brief.js` | brief 字段、继承合并、上下文块 |
| `libraries.js` | TM / 术语库、挂载与继承解析 |
| `deliver.js` / `zip.js` | 交付检查与零依赖 ZIP |
| `quote.js` / `analysis.js` | 分档计价与匹配分析 |
| `xlsx.js` / `export-document.js` | 导出器（含双语 XLSX） |
| `import-file.js` / `legacy-office.js` | 导入与旧版 Office 转换 |
| `persistence.js` / `limits.js` / `settings.js` | 持久化、版本、默认设置 |
| `api.js` | RPC handler 与 MUTATIONS 注入 |

客户端（`client/`）：

| 文件 | 职责 |
|---|---|
| `index.js` | 插件入口（侧边栏 + 主槽 + ErrorBoundary） |
| `components/shell.js` | 顶栏、文档标签、空态 |
| `components/brand.js` | `withBrand()`：把文案里的 `{brand}` 渲染成独立字重的产品名节点 |
| `components/home.js` | 欢迎页（粘贴/导入/继续工作） |
| `components/projects.js` | 项目列表、项目详情、所有文档、归属与移动弹窗 |
| `components/forms.js` | 新建/导入对话框与共用拖放区 |
| `components/ai-console.js` | AI 控制台弹窗（双作用域五分区）与中转站门禁对话框 |
| `components/pages.js` | 库页面（含条目对话框） |
| `components/workflow.js` | 交付、批量、报价与共用的本地端点字段 |
| `components/editor.js` / `rail.js` / `panels.js` | 编辑器、句段栏、右侧面板 |
| `workbench/controller.js` | 状态与动作（会话恢复、项目、导入、导出） |
| `rpc.js` | RPC 与下载 |
| `locales.js` / `locales-workflow.js` | 三语字典（含 PROJECT_DICTS） |
| `styles.js` | 全部样式 |

工具（`scripts/`）：

| 文件 | 职责 |
|---|---|
| `check-tokens.mjs` / `token-allowlist.json` | 死 token 守卫：快照由 DSH `app.asar` 生成，检查 `client/` 的 `--dsw-*` 引用 |

### 50 表格整理与逐篇交付

- 问题：项目详情与「所有文档」两张表列数过多，报告/导出各占一列，行内按钮把行撑高；交付只能整包生成，单篇要回到文档视图；报价只能按项目。
- 做法：报告与导出并入行末操作列，上移/下移收进「排序」菜单，单元格自动换行；新增逐篇「定稿」（格式跟随原文，双语仅 DOCX/XLSX）、项目详情内的报价面板（整项目或勾选篇数，逐篇小计 + CSV 导出），项目记录新增 `batch` 字段，服务端新增 `quoteDocuments` 聚合 RPC。
- 边界：双语对照只对 DOCX / XLSX 生效，其余格式勾选框置灰；定稿只生成译文，交付包里的客户/批次说明仍由项目级交付包负责；报价最低收费只按合计计算一次。

### 51 入口收拢：CAT 助手承接预翻译、查找替换与批量

- 问题：文档视图工具栏塞了八个控件，脚本类动作（预翻译、查找替换、批量）与视图类动作混在一起。
- 做法：三个动作入口移到右侧「CAT 助手」标签行之首；查找替换带 ↗ 提示它打开弹窗而不是切标签；工具栏只保留 AI 控制台、用量、返回、设置。
- 边界：三个入口在中转站收件箱中禁用；预翻译运行中的进度与取消仍留在工具栏；「更多」按钮与交付入口已在 1.2.38 移除。

### 52 1.2.40 验收修复：命名、标签条与导入

- 问题：1.2.39 验收后集中暴露——中文变体名不符合国内习惯、多标签挤在一条上、改名不回显、导入被判重挡掉、HTML 导入只剩占位符、中转站入口被误禁。
- 做法：`language-field.js` 对中文变体做显式覆盖（其余语言仍走 `Intl.DisplayNames`）；`shell.js` 的 `DocTabs` 只渲染当前一篇，其余进下拉；改名后按 `projectId` 重拉一次 `projectDetail`；`documents.js` 的判重改为「文件名 + 内容指纹」都相同才命中，并允许 `force` 二次确认；`formats.js` 的 `parseHtml` 只保留可见文字；`panels.js` 去掉 `inboxDoc` 禁用条件。
- 边界：HTML 不再保留行内格式；判重命中仍默认导入（弹窗默认按钮）；折叠与下拉开合状态不持久化。

### 53 1.2.41：定稿同梱、整项目报价与文档删除

- 问题：勾了双语却只导出双语、定稿不带项目客户/批次、报价只能勾选、报价数字挤成一串、文档无法删除、MHTML 打不开。
- 做法：`file-ops.js` 新增 `exportBundle({documentId, formats})`（`createZip` 打包，`api.js` 转 base64），定稿改走它；`FinalizeModal` 用 `||` 而不是 `??` 回退项目值；`QuoteModal` 增加整项目、文件名规则与「字数 / 字符」分列；新增 `DocDeleteModal` 与 `deleteDocumentAction`（`deleteDocument` 或 `assignDocumentProject` 到中转站）；`formats.js` 新增 `parseMhtml`（MIME 分段 + base64/quoted-printable 解码后交给 `parseHtml`）并注册进 `STRUCTURED_FORMATS`。
- 边界：MHTML 内嵌图片（cid:）不处理；删除不可恢复，只有项目内可选移到中转站；报价文件名里的非法字符替换为下划线。

### 54 1.2.42：正文提取与表格行整理

- 问题：HTML 导入把整页导航切成句段；「其余 N 个」下拉点了没反应；「所有文档」长标题不换行；报价入口在 1.2.38 删掉「更多」后是断的；报价单 CSV 在 Excel 里乱码。
- 做法：`lib/html.js` 新增 `pickMainContent`，按 `#Content` / `.Artical_Content` / `article` / `main` 认正文，并用「≥300 字，或虽短但占整页一半以上」的双阈值避免把小侧栏当正文；`parseHtmlBlocks(input, { main })` 支持过滤噪声块；`parseMhtml` 逐段比较内嵌 HTML 取最长正文。`shell.js` 把下拉浮层移出横向滚动容器；`styles.js` 统一放开表格换行；`projects.js` 行尾统一六个动作并新增 `QuoteSettingsModal`；CSV 改中文表头 + BOM。
- 边界：行内格式（加粗、链接）仍不保留；正文识别失败时回退整页并给 `html.mainFallback` 警告；报价设置是全局配置，不随项目走。


### 55 1.2.43：预翻译改 CAT 面板功能页

- 问题：预翻译一直是独立弹窗，1.2.39 把入口搬进 CAT 助手后，点标签仍是弹窗；顶栏还留着一条进度条。
- 做法：`panels.js` 的「预翻译」标签改为真实标签页，新增 `PreTranslatePane`（四个计数器、进度条、停止 / 继续）；`controller.js` 的 `pre` 状态增加 `cancelled`，停止后保留本次已翻数量；中转站文档确认过一次后记在 `preConfirmedRef`，继续时不再重复弹窗；`shell.js` 删除顶栏进度条。
- 边界：服务端 `preTranslate` 未变（仍是客户端逐块驱动、每块落盘）；面板不持久化展开状态；停止后「继续」从文档开头重新扫描，服务端自动跳过已有译文。

### 56 导入体系：先看清单，再决定导什么

1.2.44 把「选文件 → 立刻导入」改成「选文件 → 看清单 → 导入」。清单每行给出：勾选、可改的名字（默认带扩展名的原名）、识别到的源语言。

- **语言识别**：`lib/lang.js` 的 `detectTextLanguage` 先按字符脚本分族（谚文/假名/汉字/西里尔/阿拉伯/天城/希腊），拉丁字母再用十三种语言的高频虚词投票；少于 8 个字母直接返回空，不做猜测。置信度 high/medium/low 只是提示，用户随时可改。
- **项目一致性**：项目内导入时，识别语言与项目源语言不同就在该行提醒；语言对本身由项目锁死，这里只提醒不改值。
- **判重**：只按内容指纹。名字是用户可改的标签，参与判重会让同一份原文换个名字就多出一篇译文。
- **预览接口**：`previewImportFiles` 只读、不建文档，最多 40 个文件；二进制 Office/EPUB 不解析（避免为了预览跑重解析），语言交给用户选。
- 边界：识别是基于脚本与虚词的启发式，短文本、混杂语言、专有名词多的文件可能判错或判不出；判不出就不预选，不猜。

### 57 1.2.45：移入项目前标出语言对不符

- **问题**：语言对锁死规则早已生效，但项目选择列表不显示语言对，用户提交后才看到 409 错误。
- **做法**：选择列表每行显示项目语言对；所选文档的方向集合与项目不一致时禁用该项并标注原因；无语言对项目不受影响。服务端未改。
- **边界**：仅在选择器内提示，不改语言对规则本身；服务端错误码 `PROJECT_LANGUAGE_MISMATCH` 仍是最终裁决。

### 58 1.2.46：语言对门禁、批次、旧格式与文档 id

- **问题**：单篇移入项目绕过语言对校验；项目批次保存后丢失；.doc/.xls 导入报「文件内容为空。」；stale id 触发「尚未打开任何文档」。
- **做法**：单篇 `assignDocumentProject` 复用 `assertProjectLanguageMatch`；`setFields` 回填 batch；`filePayload` 对 doc/xls/ppt 走 base64；`openDocument`/`deleteDocumentAction` 先 bootstrap 再判存在；批量导入后关闭多余标签。
- **边界**：只在归属与服务端入口校验，未改动语言对规则；旧格式仍依赖本机 Office 转换。

### 59 1.2.47：不译段与表格可操作性

- **问题**：混排文档夹带目标语原文时，确认会把目标语写进记忆库；表格缺序号与搜索；HTML 导入丢标题；首屏导入没有清单。
- **做法**：`looksLikeLanguage` 按需判断并在 `confirmSegment` 里跳过记忆库写入；新增 `copySourceToTarget` 与批量 `sameAsTarget`；两表加序号列与按名搜索；`parseHtml` 把页面标题作为第一段；首屏导入转交导入弹窗。
- **边界**：语言判定只在打开句段与确认时计算，不扫描全文、不落库；短句/纯符号不判。

### 60 1.2.48：语言对回补与表格对齐

**问题**。项目语言对在重启后变成「— → —」；项目详情里长文档名换行时其余列贴顶；「所有文档」表更新时间列被撑宽、操作列竖排；该表字数恒为 0。

**做法**。
- 读取项目时保留 `sourceLang`/`targetLang`，旧项目在加载阶段用项目内第一篇文档的语言对回补（`restoreProject` + 持久化时的回补循环），下次保存即落库。
- 文档名单元格去掉 `display:block`（block 会让 `vertical-align` 失效），只保留 `vertical-align:middle`。
- 「所有文档」表的 `colgroup` 补齐第 9 个 `<col>`（1.2.47 加序号列时漏写，fixed 布局下多出的列按内容宽度分配）。
- 文档摘要补 `words` 字段，按原文分段累加，列表不再显示 0。

**边界**。回补只在项目内已有文档时生效；空项目仍需手动设定一次语言对。

### 61 1.2.49：把「内容对不上」说清楚

**问题**。语言对被拦时只显示通用文案「内容对不上，无法继续。」，用户不知道是哪篇文档、哪个项目、两边各是什么语言对。

**做法**。`CatError` 增加可变占位变量 `vars`，rpc 层原样下发；`PROJECT_LANGUAGE_MISMATCH` 与 `PROJECT_LANGUAGE_LOCKED` 带上文档名、项目名与双方语言对，界面按语言填充。

**边界**。只有这两条错误带变量，其余错误文案不变。

### 62 1.2.50：判重只看内容

**问题**。同一份原文先经 `.doc` 转换再导 `.docx` 会被当成新文档；命中重复时又只是弹一下 toast。

**做法**。判重改为语言对 + 原文文本的哈希（`documentTextKey`），不再把 format 与句段 meta 算进去；命中且目标项目不同时把已有文档移进目标项目；语言对不一致改原位弹窗、需手动确认。

**边界**。判重仍然覆盖整篇文档，不做局部相似。

### 63 1.2.51：语言族判定与中转站改语言对

**问题**。`en` / `en-GB` / `en-US` 被当成三种不同语言对，同一语言的项目与文档无法互通；中转站文档想改语言对没有任何入口；移动被拦时有的路径仍只弹 toast；同名导入确认框会被忙碌状态锁死。

**做法**。新增 `sameLanguageFamily`（主语言子标签一致；中文再比简繁），项目语言对校验改用它；新增 `setDocumentLanguages`，项目内拒绝、中转站可改，编辑器头部语言标签变成可点按钮；`reportOrPrompt` 统一三处拦截路径；同名导入确认框不再接收导入忙碌状态；项目页删除时把项目 id 带下去以刷新列表；语言下拉恢复基础码并加「通用」前缀。

**边界**。改语言对只改文档头与语言对标记，不迁移已有译文，也不动记忆库里旧语言对的条目。

### 64 1.2.52：中转站的删除与刷新修复

**问题**。1.2.51 验收时发现三件事：从项目把文档移到中转站会误报「删除没有生效，请刷新页面后重试」并中断刷新；删除或移出后项目列表的篇数、当前项目的文档表都不更新；中转站的删除弹窗还提供「移到中转站」。

**做法**。`deleteDocumentAction` 按模式分开核对：`inbox` 只确认文档的 `projectId` 已变成中转站（文档当然还在），`permanent` 才确认 `bootstrap` 里已经找不到它；两者成功后都 `refreshProjectList()` 再按 `document.projectId || projectIdHint` 重拉详情，中转站也重拉；`DocDeleteModal` 在 `project.inbox` 为真时不渲染「移到中转站」。

**边界**。只改客户端；中转站仍是伪项目，行为差异（语言对自由、部分功能、不写记忆库、不进交付包）一律不动。

### 65 1.2.53：原「未分类」改名「中转站」、格式标签与全库判重

**问题**：默认名「中转站」既像状态又像功能；文档名有的带扩展名有的不带，列表里两行同名难以区分；判重把源语言变体（en / en-GB）算成两篇，同一原文能重复导入。

**做法**：服务端 `INBOX_PROJECT_NAME` 改为「中转站」，加载时只迁移仍等于旧默认名的记录（`INBOX_LEGACY_NAMES`），保留名集合同时含新旧两个名字，错误文案改读 `inboxName()`。客户端在名称后渲染 `formatTagOf()` 的格式标签，`duplicatedNames()` 计数大于一才加点。判重的新键 `documentSourceKey()` 只哈希每段原文，目标语一侧用 `sameLanguageFamily()` 比较。项目内导入成功后不再切视图。

**边界**：格式标签只是展示，旧数据不改写；判重仍以「原文文本」为准，同一原文翻译成两种目标语族会各留一篇；中转站仍是伪项目，功能限制不变。


### 66 1.2.54：非对称判重、语言下拉清理与查重

问题：1.2.53 的判重把「目标语言族」当成判据，于是「同一原文翻成 en-US 与 en-GB」被误判为重复；语言下拉同时列出 en 与 en-US，用户分不清该选哪个；重复导入确认框没有说明副本与原文的关系；历史遗留的重复文档没有自查入口。

做法：
- 判重键改为「原文文本 + 源语言族 + 目标语言精确值」。源语言看族，因为 en / en-GB / en-US 只是同一种来源的变体；目标语言看规范化后的精确值，因为英式与美式是两份交付物。`zh-Hans` 与 `zh-CN` 经 `normalizeLanguage` 归一后视为同一份。
- 语言下拉隐藏「有地区变体的基础码」，无变体的语言保留基础码；当前值即使被隐藏也要出现在选项里，避免老数据显示空白。
- 判重确认框补一句「已存在那篇所在项目 + 副本独立、不合并译文」。
- 新增只读查重接口与「所有文档」页入口：按「同原文 + 同目标语言」分组，只列不合并。

边界：强制导入仍然保留；查重只读，不提供一键合并或删除。

### 67 1.2.55：批量操作、撤销导入与行内收敛

把「一篇一篇点」换成「选几行一起做」：项目详情、中转站、所有文档三处都能逐行勾选，工具条提供移动、定稿、报告、导出、删除。批量报告合并成一份，批量导出打包成一个 zip；行内操作从七个按钮收敛为 改名 / 排序 / 定稿 / ⋯，⋯ 里的移动与导出做成二级菜单，菜单按可用空间自动向上/向下展开。撤销本次导入用前端内存记录（刷新即清空），按 id 只删本次新建、尚未归属的文档，有译文的跳过。

### 68 1.2.56：报告命名、CSV、语言族与置顶置底

报告、定稿、导出包的文件名按「项目名-首篇名等N篇-动词-日期」，跨项目写「多项目」、中转站写「中转站」；日期取本地时间。所有 CSV 统一加 UTF-8 BOM（中文 Windows 的 Excel 需要）。导入与归属改按语言族判断（en ≡ en-GB ≡ en-US，中文再分简繁），与服务端一致。排序菜单加置顶/置底（只加项目详情与中转站）。导入弹窗加「清除本次粘贴 / 清除已选文件」并可撤销。

### 69 1.2.57：CAT 助手整列收起

CAT 助手原来是固定 344px 的一列，长标题和长译文在窄窗口里挤。改成可整列收起到 46px 窄条，窄条上保留五个入口（预翻译、翻译记忆库、术语库、检索、检查），点任一入口直接展开并切到该标签；收起状态记在 localStorage。收起/展开按钮放在 CAT 标题栏右侧。

### 70 1.2.58：CSV BOM、归属取消三选、清除粘贴与改原文

- CSV BOM：服务端生成的报告、交付包里的 analysis/glossary/qa/time、报价导出、术语库导出全部套 `withBom()`，不再只有客户端拼的报价 CSV 带 BOM。
- 归属弹窗取消：对这次刚创建的文档再问一次「留在中转站 / 删除这几篇 / 返回继续选择」，多篇时文案随数量变。
- 清除本次粘贴：导入弹窗的文档名称行加按钮，清空后给一次撤销；文件模式清空已选文件与逐篇改名。
- 改原文：原文卡片加铅笔，锁定段禁止；改完保留译文，已确认退回「已译待确认」；旧原文的记忆库对删除、新原文→译文写入；6 秒内可撤销；改完不在当前筛选里提示一句。
- 编辑器恢复上次句段时把当前项滚到列表中间并短暂高亮。

### 71 1.2.59：预翻译排队、项目报告命名与宽表导入

- 预翻译「停止后立刻再点继续」偶发不生效：`startPreTranslate` 在 `pre.running` 为真时直接 return，而「停止」时循环可能正卡在一次请求里。改为：运行中收到「继续」记到 `preRestartRef`，本轮收尾后自动重开，并重置取消/填充标记。
- 项目级报告文件名：`projectReport` 原来用 `${项目名}.report`，改为 `reportBaseName()`，与文档报告同规则（`项目名-文档名-报告-日期.csv`）。
- `.xls` 宽表只取前两列：`lib/xlsx.js` 无表头时固定 A/B 两列。改为列数 > 2 且无表头时逐格导入（保留单元格坐标），两列表格与有表头的行为不变。

**验证**：`_dev/test-xlsx-cells.mjs` 11 项；全套 38 个测试套件通过；`npm run check-client`、`check-locales`、`check-undef` 均通过。

### 72 1.2.60：兼容 DSH 0.3.0 的 Web 鉴权

- DSH 0.3.0 的 `connection` 服务移除了 `requestRejection`。`lib/api.js` 的处理函数开头调用它，导致所有 `/cait/api/rpc` 请求抛异常并返回内部错误，工作台首屏显示「加载工作台失败：AI 辅助翻译服务发生内部错误。」。
- 修复：检测到 `connection.requestRejection` 仍是函数时沿用原来的同源检查；DSH 0.3.0 起在 `webServer.register` 上传入 `auth: 'required'`，未认证的外部请求在进入处理函数之前就被 DSH Web 服务拒绝。接口逻辑、数据与界面均不变。

**验证**：本地探针分别模拟旧版与 0.3.0 两种契约，bootstrap 与 health 均正常；全套 38 个测试套件通过；三语 1269 键齐平；108 个文件无未声明变量；升级安装后用户在 DSH 中刷新确认功能恢复。
