# Changelog

All notable changes to this fork of CAIT are documented here. The project follows
[Semantic Versioning](https://semver.org/) and the format is based on
[Keep a Changelog](https://keepachangelog.com/).

> 本分支 `dsh-ai-translation` 从 `1.0.1` 起独立编号；`1.1.8` 及更早的条目属于上游 CAIT
> （作者 Jovi Lecca，Apache-2.0），保留原文以便溯源，已统一放到文件末尾的「Upstream history」。

## [1.2.17] - 2026-11-29

### Added

- **CAT 助手计数分色**：记忆库用品牌蓝、术语库用琥珀、检查用红，三个数字不再一律灰字；检查为 0 时仍按原样不显示数字。
- **点当前标签收起、再点展开**：五个标签都支持，点别的标签照常切换并展开内容区。
- **翻译预设可溯源**：项目详情预设摘要与两个预设对话框都会显示「最后修改：手动编辑 / AI 整理 · 时间」，时间按本地时区取到分钟。

### Changed

- **术语一键插入按光标走**：点击原文下的术语按钮，译文插到译文栏最近一次光标处，而不是强行接到末尾；没有光标记录时才追加到末尾。
- 插入时的空格随目的语（`zh` / `ja` / `ko` / `th` / `lo` / `my` / `km` / `bo` 等不分词语言不加空格）：英法等分词语言只在插入点紧邻字母或数字时补前后空格，标点与空白旁不重复补；句末仍保留原来的自动补空格。
- **AI 助手写回预设改为合并**：手动编辑优先，AI 只写非空字段，空字段不再冲掉手工内容；无冲突时直接合并并提示「已合并 N 个字段」，与期间的手工修改冲突时先弹差异确认，可选「全部采用 / 只补空缺 / 取消」。
- 文档已有自己的翻译预设时，AI 助手对话框提示「本篇文档的预设会覆盖项目同名字段」，并给出「改存为文档预设」的入口。

### Fixed

- 项目详情页「项目翻译预设」摘要已有内容，点「编辑翻译预设」却显示空表单：预设对话框只在首次挂载时读取入参，而项目 brief 是随后异步送达的；现在加载态单独显示，数据到达后按新内容重建表单。
- 预设对话框在数据未到时不再闪一帧空表单。

## [1.2.16] - 2026-11-28

### Changed

- 「AI 工作区」三张卡片（预翻译结果 / AI 重译 / AI 审校）的标题**整行可点**：点击标题文字、箭头或标题右侧的空白区域都能展开与折叠，不必再瞄准那个小箭头。
- 标题按钮是原生 `button`：键盘 Tab 可聚焦、Enter / 空格可切换，聚焦时胶囊外出现描边；悬停时底色加深、描边转为品牌色，展开时箭头旋转 90°。
- 右侧的「复制 / 采纳 / 清除」保持独立按钮，不会被标题的热区覆盖，也不会误触折叠。
- 卡片动作按钮（复制 / 采纳 / 清除 / 回填）改为胶囊描边：26px 高、14px 圆角，`border-l2` 描边配 `bg-layer-2` 实底，悬停描边转品牌色、按下轻微下沉，禁用时半透明；只作用于 AI 卡片，行内小方形图标与别处同名按钮不受影响。
- 三张卡片标题与「原文 / 译文」栏标题统一为胶囊样式：标题的胶囊只包住文字与箭头，右侧空白仍是整行热区；「原文 / 译文」改为 12.5px、700 字重的静态 chip（24px 高、12px 圆角、`border-l1` 描边），不再是 10px 的小灰字。

## [1.2.15] - 2026-11-28

### Added

- 两个翻译预设对话框底部新增「导入预设文件 / 导出预设文件」：导出为 DOCX（首行 `CAIT-PRESET v1` 标记 + 中英使用说明 + 「字段 Field / 内容 Content」两列六行固定表格），可用 Word 直接编辑内容列；导入支持该 DOCX 模板与两列 XLSX（第一列字段名、第二列内容）。
- 导入按字段名匹配（中英别名均可，如「领域 / Domain」），未知行收集为提示、缺失字段一并列出；项目预设与文档预设的文件可以互导，字段名不一致时自动对齐。
- 导入结果先回填表单、由「保存…翻译预设」落库：表单原本为空时直接填入；已有内容时逐字段询问「保留 / 替换 / 合并」（默认保留），合并只追加文件里的新内容。
- 新增错误码：`PRESET_FILE_EMPTY`、`PRESET_FILE_TOO_LARGE`、`PRESET_FILE_INVALID`、`PRESET_TABLE_MISSING`、`PRESET_SCOPE_INVALID`（均为 422/400 用户可读文案）。

### Changed

- 预设文件的导入导出不改变「文档翻译预设覆盖项目翻译预设」的继承顺序；导入只改当前对话框里的表单，不会绕过保存按钮写库。

## [1.2.14] - 2026-11-28

### Changed

- 「从参考文档归纳」的三种模式改成分段控件：整体一个圆角胶囊（26px），三个选项各自是圆角为 18px 的独立按钮，间距 8px；未选中项有可见底板与 1px 描边，悬停转为主色文字；选中项用品牌色浅底 + 更粗的描边（内阴影补 1px）+ 主色文字。
- 归纳区与冲突选择区的卡片样式补齐：预设对话框里「从参考文档归纳」面板、冲突字段逐行「保留 / 替换 / 合并」的胶囊按钮此前落到浏览器默认样式，现在与插件其余部分一致。

## [1.2.13] - 2026-11-28

### Added

- 「从参考文档归纳」拆成三种模式：**双文档**（原文与译文分别选择，允许放在不同目录）、**单文档 · 双语对照**（XLSX 两列或 DOCX 逐段对照）、**单文档 · 仅译文**（只有译文时明确标注「仅凭译文推断」，不会编造原文侧信息）。三种模式各用各的提示词，双文档模式会把原文与译文分开喂给模型。

### Changed

- 预设对话框的主按钮跟随作用域：项目预设写「保存项目翻译预设」，文档预设写「保存文档翻译预设」，与标题一致。
- 归纳改为「先选文件、再点开始」，可以随时换模式或换文件；文件选择器按模式显示一个或两个。

### Fixed

- 文档翻译界面点「项目详情」不进项目：入口只切页签、没有切视图，详情在后台载入，看起来像没反应。现在一律切到项目视图并选中当前文档所属项目（未分类也算）。
- 项目预设与文档预设此前虽然共用一个组件，但按钮文字写死成「保存文档翻译预设」，导致标题与按钮不一致。

## [1.2.12] - 2026-11-28

### Added

- **编辑区中间列改成「AI 工作区」三张可折叠卡片**：①「预翻译结果」——原来中间那句机器 / 记忆建议，改名后只负责展示底稿；②「AI 重译」——把当前句段重新翻一遍，结果单独存在句段里（`segment.revise`），可随时再生成，不会覆盖预翻译底稿；③「AI 审校」——针对当前句段给审校意见，可编辑建议并一键回填译文栏。默认展开前两张、折叠审校。
- **AI 重译多带三样东西**：项目 / 文档翻译预设、该句段命中的术语库条目、前 N 条已有译文的前文（原文 + 译文，条数在右栏设置里调，默认 3、最多 5）。
- 原文行、译文栏、预翻译结果、AI 重译结果、AI 审校建议各加一颗复制按钮，便于在外部工具里比对。
- **右栏「AI 翻译」标签改名为「AI 译审」，内容变成设置页**：翻译方式（DSH 模型路由 / 本地端点，本地端点带 Base URL / Model / API Key / 超时 / 测试）、三个功能开关（预翻译 / AI 重译 / AI 审校，关掉后中间对应卡片立即消失）、审校上下文条数（0–5）。改完点「保存设置」才生效，另有「取消」与「恢复默认」。
- 三个开关与上下文条数跟随 store 持久化（settings.features / settings.reviewContext），重启后保持。
- AI 助手对话框底部并排两颗按钮：**存为文档预设**（主）与**存为项目预设**（次）——同一段整理结果既可写进当前文档，也可写进所属项目；写项目后会立刻同步到项目设置页。

- **从参考文档归纳翻译预设**：文档 / 项目预设对话框里可一次选 1–3 个参考文件（DOCX / XLSX / TXT / Markdown；双语对照或成品译文都行），AI 归纳出领域、读者、语气、备注、不译项、风格样例六个字段；与现有内容冲突的字段逐个给「保留 / 替换 / 合并」，默认保留，空白字段自动填入；归纳结果只回填到表单，点保存才写库。

### Changed

- 文档头入口从三个扩到五个：文档翻译预设 ｜ 项目翻译预设 ｜ 资源 ｜ 分析 ｜ 项目详情；项目预设与本文件预设都改成弹出对话框，不再内联在项目详情页里。
- 「分析」从 21 秒降到约 2 秒：TM 归一化按条目缓存、按语言对建精确命中索引（命中即返回，不再扫全库）、分析结果按（文档版本 + 库修订 + TM 条数）缓存；重复打开同一个项目的分析瞬间返回。
- 「机器建议」改名「预翻译结果」，与「AI 重译」明确区分：前者是预翻译底稿，后者是按需重新生成的新译文。
- 右栏标签文案统一为「AI 译审」，标签内不再放具体操作按钮，只放设置。
- **编辑区文档头压缩成一行并吸顶**：doc 标题 + 源→目标 + 进度百分比 + 「文档翻译预设 / 资源 / 分析」三个入口；原来那块大进度（百分比 + 进度条 + 已确认数）删掉，进度在顶栏看即可。原文卡与标题条一起冻结，长句段滚动时原文始终可见。
- 统一术语：`项目翻译预设`（项目设置页）与 `文档翻译预设`（文档头入口）替代原来的「项目说明 / 项目 brief / 文档说明 / 文档 brief」混用；英文 Project / Document translation preset，日文 プロジェクト / 文書翻訳プリセット。
- 设置 → 机器翻译：本地端点说明收成一句（「本地端点只接管预翻译和 AI 翻译建议；AI 对话与校审仍走下方 DSH 路由」），删掉重复的那行提示。
- 单句段审校**不写入**「质检 → AI 审校」的整页报告，避免零散的单句复查污染交付前的审校清单；整页审校入口保持在原处。
- 项目列表行不再放报告按钮（与详情页顶部的「项目报告 ▾」重复）；「未分类」的名称与标签不再重复。

### Fixed

- 右栏打开时 MT 头部只显示固定的「本地 MT」链接，看不出实际走的哪条路由；现在显示 本地端点 · 模型 或 DSH 路由 · 模型。
- 文档头的大进度块与顶栏进度重复，且挤占原文空间。
- 中文设置页里「本地端点」说明一度被批量替换脚本写成日文；已改回中文，日文版本同步重写。
- 文档头五个入口的图标与文字基线不齐（`.cait-linkbtn` 用 `inline-flex` 对齐）。
- 选本地端点时，设置页「DSH 路由」区块标题仍像主路由；改为「AI 对话与审校使用的 DSH 路由」并加一行说明。

## [1.2.11] - 2026-11-27

### Added

- 「删除项目」按钮常驻红色，并补上 `is-danger` 样式；确认态改为「确认删除 + 取消」两个按钮，误点可直接取消。
- 「所有文档」的「移动 ▾」清单只列文档当前**不在**的项目；未分类按项目 id 与空值两种形态归一比较，已在该项目的文档不会再看到它。
- 「所有文档」新增独立的「导出」列与「报告」列：导出列用「格式 ▾」按钮选六种格式（DOCX / 双语对照 DOCX / 双语对照 XLSX / TMX / XLIFF / 双语 CSV），报告列用同样的「格式 ▾」按钮直接选 HTML / CSV 下载；「操作」列只负责打开文档与移动到别的项目。
- 新增「双语对照 XLSX」导出格式：Source / Target / Status 三列，适合在表格里逐句核对，也方便交给客户做回稿比对。

### Changed

- 项目详情顶部不再有「更多」：保存设置、导出项目交付包、项目报告 ▾、刷新分析、删除项目（红色，两步确认）从左到右排开，按重要性归位。
- 两张表的「报告」列都改成「格式 ▾」就地菜单：点开就是 HTML 报告 / CSV 报告，选完直接下载，不再弹独立对话框。
- 「项目报告」不再直接下载，而是先选格式（HTML / CSV）再下载，减少误触；「所有文档」的「操作」列把裸下拉框换成「移动 ▾」菜单，当前项目打勾。
- 两张文档表统一版式：表头与正文全部左对齐、12px 表头、百分比列宽（文档列收窄到 22% / 18%）、行高 40px；加竖线与更明显的行线；文档名过长省略并用 `title` 显示全名。
- 工作台会记住离开时所在的界面（项目 / 文档 / 库 / 对齐）：从侧边栏切走再回来，直接落回原处。设置里新增「总是从欢迎页开始」开关，默认关闭。
- 下载改为在新窗口触发，桌面外壳忽略 download 属性时不会再让整个插件面板跳走。

### Fixed

- 修复「所有文档」里点报告图标后工作台可能白屏、无法继续操作的问题（下载导航占用了插件面板）。
## [1.2.10] - 2026-11-27

只更新说明文档，不改代码、不改数据格式。

### Changed

- 插件说明重写：三份 README 的「为什么选择」扩成 9 行，前 5 行逐条说明相对上游 CAIT 的重大更新（项目层、交付与商务、翻译内核、AI 与成本、按场景组织的界面）；「来源与致谢」里的分支说明也改为「26 项优化」口径。
- 市场详情页（`docs/DETAIL.zh.md` / `docs/DETAIL.md` / `docs/DETAIL.ja.md`）重写为五章：主要能力、相对上游的五大更新、数据与隐私、致谢。
- `locale/{zh,en,ja}.json` 的 `meta.description` 扩写，并把旧词「job layer / ジョブ管理」统一为「project / プロジェクト」。
- `CHANGELOG.md` 的标题与上游条目说明移到文件开头，上游历史集中到末尾的「Upstream history」；`OPTIMIZATIONS.md` 的发布名、最后更新日期与第 26 行表格补齐。

## [1.2.9] - 2026-11-27

欢迎页与项目详情共用同一个导入器，导入过程可看进度、可取消。

### Changed

- 欢迎页的「导入文件」改用与项目详情相同的拖放区：支持多选 / 多拖、显示「最多 20 个文件、合计 800 万字符、单文件 28 MB」的上限说明，超限文件会跳过并说明原因。
- 欢迎页批量导入后只问一次归属：选中的项目对整批生效，随后打开第一篇；不再逐篇弹框。
- 导入进行中显示进度条（第几篇 / 共几篇 / 当前文件名），并可在对话框里「取消导入」；取消后已导入的文档保留，剩余文件不再导入。
- 「把已有文档加入本项目」只列出不在本项目的文档，并且不再预勾选（勾上即加入、取消勾选即移出，语义只留一种）；移除文档统一走行内「移动 → 未分类」。
- 选中项目后，顶栏不再重复显示「新建 / 导入」——这两个入口由项目详情里的文档卡提供；只有右侧还是「从左边选一个项目」占位时才出现在顶栏，同一屏始终只有一套。

### Fixed

- 欢迎页导入既没有批量上限提示、也一次只能选一个文件，与项目详情的导入行为不一致（1.2.8 只升级了对话框，漏了欢迎页）。

## [1.2.8] - 2026-11-26

新建 / 导入拆成两个对话框，文档行支持排序与移动，库条目详情改为独立对话框。

### Changed

- 「新建文档」与「导入文件」不再共用一个对话框：新建文档只给文本域与「创建文档」，导入文件只给拖放区与「导入文件」，两者都显示「加入当前项目：<项目名>」。
- 从项目详情进入时文档直接落在当前项目（不弹归属对话框、不提供项目下拉）；无项目上下文时才询问归属。
- 项目详情的文档表头拆成「操作」与「报告」：操作列是「→ 打开」「↑」「↓」「移动」（一步直达项目选择），报告列是「⋯」（HTML / CSV 报告）。
- 项目内文档可上下排序，顺序随项目持久化（新增 `docOrder`）；未分类项目同样可排序。
- 库条目详情从常驻第三栏改为独立对话框：表头常驻关闭按钮，Esc 可关，底部按钮吸底；主界面恢复两栏。
- 「导入文件」支持多选 / 多拖：一次最多 20 个文件、合计 800 万字符，按顺序逐个导入，对话框内显示「正在导入 3/8…」，结束后汇总成功与失败；超出上限的文件会被跳过并说明原因。
- 文档行的「移动」一步直达项目选择，不再先展开只有一项的菜单；表头拆成「操作」与「报告」两列，`⋯` 只放 HTML / CSV 报告。

### Fixed

- 项目文档行旁的「⋯」菜单点了没反应：菜单浮层是 `position:absolute`，被表格容器的 `overflow:auto` 裁掉。现在改为 `position:fixed` 并按按钮位置定位，靠近底部时向上翻。
- 项目文档列表一直按文件名排序，导致排序功能看似无效：`projectDetail` 里多余的 `localeCompare` 排序已删除，改为按项目顺序输出。
- 库界面点「新增」后条目详情面板没有关闭按钮、关闭后表单残留：面板改为对话框后，关闭即清空草稿与选中条目，界面恢复两栏。
- 从项目详情「导入文件」创建的文档会被丢进「未分类」：`importFile` 没有把 `projectId` 传给各格式解析器，现已贯穿到 `createDocument`。

## [1.2.7] - 2026-11-26

### Fixed

- 项目视图点开后崩溃（React #310）：项目详情把折叠状态的 `useState` 放在「尚未选中项目」的提前 return 之后，从占位切到详情时 hook 数量变化，React 直接抛错。现在所有 hook 都声明在 return 之前。
- 项目详情回归测试补「先渲染占位、再加载出项目」的切换用例，同类 hook 顺序问题不会再被单态渲染的用例漏过。

## [1.2.6] - 2026-11-26

项目详情页重排：文档清单上提并放大，设置项收进可折叠分区。

### Changed

- 项目详情改为「项目头 + 文档卡片 + 可折叠分区」：项目名 17px，客户 / 截止 / 篇数 / 句段 / 进度 / 工时 / 报价压成一行 meta。
- 「文档」分区标题 14px 并带篇数徽标，「新建文档 / 导入文件」放到该分区右侧；表格行高加大，文档名 13px 加粗，进度条与百分比并排。
- 文档行操作改为「→ 打开」+「⋯」菜单（HTML 报告 / CSV 报告 / 移出项目），不再常驻四个图标。
- 右上角「刷新分析 / HTML 报告 / CSV 报告」与「导出项目交付包」「删除项目」收进「更多 ▾」，删除仍需二次确认。
- 项目设置（名称 / 客户 / 截止 / 备注）、项目 brief、共享资源、交付与工时各为可折叠卡片，默认折叠，展开状态记在 localStorage（`cait.project.sections`）。
- 保存设置仍是唯一主按钮，只在有改动时可用；未保存提示移到项目头。

### Fixed

- 项目详情各分区标题使用 10px 全大写灰字、比正文还小，导致「文档」清单不醒目。

## [1.2.5] - 2026-11-26

欢迎页重做：新手从一张卡片开始，老手一屏续上。

### Changed

- 粘贴文本与导入文件合并成一张主卡片的两个标签页，不再并排三张动作卡；导入标签页支持拖放文件。
- “接着上次”改成标题行右侧的药丸按钮，直接显示要恢复的文档/项目名。
- “最近项目”与“已打开文档”合并成按更新时间排序的“继续工作”列表（最多 6 行）：项目/文档类型标签、迷你进度条、相对时间，右上角“全部项目 →”。
- “加载演示文档”只在新用户（没有任何项目与已打开文档）时以浅色链接出现，不再常驻。

### Fixed

- 欢迎页卡片在深色主题下几乎不可见（改用可见描边 + 分层底色）。
- 列表行信息此前被推到屏幕两端（meta 固定在右侧列），项目行与文档行现在有类型区分。

# Changelog

All notable changes to CAIT are documented here. The project follows
[Semantic Versioning](https://semver.org/) and the format is based on
[Keep a Changelog](https://keepachangelog.com/).

> 以下 `1.1.8` 及更早的条目属于上游 CAIT（作者 Jovi Lecca，Apache-2.0），
> 保留原文以便溯源。本分支 `dsh-ai-translation` 从 `1.0.1` 起独立编号。

## [1.2.4] - 2026-11-26

### Changed
- 顶栏按场景分组：「新建 / 导入」只在项目视图出现，首页、库、对齐、文档翻译都不再显示。
- 文档翻译工具条精简为 用量 · 预翻译 · 查找替换 · 交付 · 更多；批量、报价、导出收进「更多」下拉菜单。
- 文档区去掉「＋ 新开页面」与「打开已有文档」下拉，只留返回项目、已打开文档标签与进度；加文档回项目详情页。
- 清理 doc.openExisting、doc.clean 两个不再使用的文案键。

## [1.2.3] - 2026-11-26

### Fixed

- 点击文档后工作台停在空编辑器：打开失败时不再切换视图，成功才进入编辑器。
- 关闭最后一篇文档后停在空编辑器并报错：关闭后自动回到该文档所属的项目。
- 项目详情右侧一片空白：详情与分析解耦，详情先渲染，分析不再拖住它。
- 库列表反复重新加载、长时间转圈：去掉对全局 revision 的依赖，超时缩短到 8 秒并保留上一次的行。
- 加载失败时的提示显示原始键名（`error.load`）：补齐中英日文案，并给 12 秒未返回的加载加「重试」入口。

### Changed

- 项目页不再自动跑匹配分析：改为操作区的「刷新分析」按钮，按需计算并显示覆盖率与报价。

## [1.2.2] - 2026-11-26

### Added

- 欢迎页：打开插件先落在欢迎页，可直接粘贴文本、导入文件、加载演示文档或「接着上次继续」，并列出最近项目与已打开文档；老用户点顶栏「项目 / 库 / 对齐」进入工作台，点左上角品牌区随时回到欢迎页。
- 项目详情新增「新建文档 / 导入文件」入口，创建时自动归入当前项目，直接进入编辑器（不再弹归属对话框）；未分类项目不显示这两个入口。
- 项目文档表新增「更新时间」列，整行可点击进入编辑器。
- 「所有文档」总表扩为 8 列（名称 / 项目 / 状态 / 进度 / 句段 / 字数 / 更新时间 / 操作），整行可点击。

### Fixed

- 首次进入项目视图右侧详情空白：此前只有「从别的视图切过来」才载入项目详情，现在进入项目视图会自动载入。
- 点击当前已在载入的项目没有反应：同项目再次点击改为强制重新载入。
- 「所有文档」里点文档容易误触顶栏「新建」：文档名与项目名单元格不再冒泡，整行点击即打开文档。
- 中文语言包里「句段」表头写成了日文「セグメント」，projects.colWords 键重复定义两次。
- 记忆库页面加载失败会一直停在空白：现在有 15 秒超时、失败显示错误原因与「重试」，且不再因为状态刷新而反复重载。
- 工作台渲染出现异常时不再整窗白屏：新增错误边界，显示可复制的错误信息与「重试」。

## [1.2.1] - 2026-11-26

### Fixed

- 修复 1.2.0 打开工作台白屏：`client/components/workbench.js` 解构 `useWorkbenchController()` 时漏了 `rememberInclude`，传给项目页的 `onInclude` 引用未定义变量，整个工作台渲染即抛 `ReferenceError`，表现成「点侧边栏的 AI辅助翻译没有任何反应」。

### Added

- 回归测试 `_dev/test-workbench-mount.mjs`：用完整 `Workbench` 挂载真实数据，覆盖项目列表、项目详情、所有文档、返回后重进等路径，专抓「解构漏字段 / 引用未定义变量」导致整窗白屏的问题。
- 静态检查 `scripts/check-undef.mjs`（eslint `no-undef`，浏览器 + Node 全局），已接入 `npm run check`；没装 devDependencies 时自动跳过。

## [1.2.0] - 2026-11-26

项目（project）层：把「一个客户、一批文件、一份 brief、一套术语库」变成真正的数据结构，插件打开后先进项目，批量的分析、交付、报价与报告也终于能一次做完。

### Added

- 项目：新建项目（名称 / 客户 / 截止日期 / 备注），把多篇文档归到同一个项目。打开插件先进「项目」视图：左列项目列表，右侧项目详情（文档清单、四档状态与进度、句段 / 字数 / 工时 / 报价、匹配分析）。项目名可以随时自定义重命名。
- 「未分类」项目：没有归属的文档自动收进「未分类」（可改名，也能删除，文档会退回未分类）。新建或导入文档后会弹出归属对话框，让你选已有项目、新建项目，或先放「未分类」。
- 所有文档：项目视图的次级标签提供跨项目的文档总表，可按四档状态（未翻译 / 未完成 / 已译待确认 / 已完成）筛选、按名称搜索，并直接出报告或改归属。
- 共享 brief：项目可单独填写 domain / audience / tone / notes / do-not-translate / style sample，项目内每篇文档自动继承；文档自己的 brief 字段优先（空字段不覆盖项目值），AI 对话框、机器翻译与审校都按合并后的 brief 工作。
- 共享术语库 / 翻译记忆库：项目可绑定 TM 与术语库，其下文档默认继承；文档仍可显式覆盖或不读任何库，资源面板会标出「继承自项目」。
- 项目级分析：一次算出整个项目的句段 / 字数 / 重复 / 匹配档位分布，并顺带按同一批数字出报价（不再逐句段重查 TM）。
- 翻译报告：项目级与文档级都能出报告，HTML（可打印、内联样式）与 CSV 两种格式，含状态、进度、匹配分布、质检结果、工时与报价金额；项目详情里每篇文档行、项目列表行都有报告入口。
- 项目交付包：一次导出所有文档的目标稿与双语稿，并附汇总的分析 CSV、术语表、质检 CSV、批注汇总、工时 CSV 与交付说明。
- 工时：项目级秒表（同一时间只跑一个项目，重启后继续计时）加手动补记，可按客户统计投入。

### Changed

- store.json 版本仍为 8，但结构从「作业」换成「项目」：新增 `projects` 数组与文档的 `projectId` 字段。旧数据自动迁移：读到旧的 `jobs` / `jobId` 会转成项目与 `projectId`，没有归属的文档进「未分类」。
- 「文档」不再是独立的一级视图：它变成「项目」页里的编辑态，顶栏标签改为 项目 / 术语库 / 对齐；从项目里点开文档后，文档栏左侧显示返回项目的按钮。
- `tmIds` / `glossaryIds` 为空时按 mounts → project → doc 的顺序解析继承。

### Fixed

- 顶栏「交付 / 批量 / 报价」三个按钮此前没有接到点击处理，点了没有反应；现在与命令面板一致。
- 资源面板里项目级 TM / 术语库字段在没有项目时返回 `undefined`，导致 `cat_list_documents` 等 MCP 工具的输出无法通过 JSON 无损校验而报错；改为返回 `null`。
- 项目详情的文档清单为空：客户端把项目摘要里的文档数量当成了文档行数组，导致列表永远显示「这个项目还没有文档」；改为使用详情返回的真实文档行，并补回每行的「打开」按钮。
- 离开项目后左侧项目列表变空：列表组件只读选中项目的详情，回到项目视图时没有重新取列表；现在列表与详情分开维护，进入项目视图会刷新列表并保留当前选中。
- 状态措辞：全部有译文但尚未全部确认时显示「已译待确认」（英文 Translated, unconfirmed / 日文 翻訳済み・未確認），避免与 100% 已完成的误解；补上「字数」列的表头文案。
- 项目设置改为显式「保存设置」：名称、客户、截止日期、备注、项目 brief、共享库与交付勾选统一由这一个按钮提交；编辑不再每次操作都重拉详情与重算分析（分析改为打开时算一次，另有「刷新分析」）。
- 未保存提醒：项目设置有改动却没点「保存设置」就切换项目 / 标签 / 视图或打开文档时，弹出「保存并离开 / 放弃修改 / 取消」。
- 保存中的转圈与真正的保存分开：勾选文档、计时、导出等操作不再让「保存设置」按钮长时间转圈，也不再整包替换前端状态。
- 放弃修改不生效：选「放弃修改」后详情表单仍显示被放弃的输入（只在切换项目时才重新回填），现在每次重新加载详情都会回填一次。
- 计时中断后项目列表变空：项目已在计时时再次点「开始计时」，服务端早退分支没有带回项目列表，前端把列表写成 undefined；已补齐返回字段。

## [1.1.1] - 2026-11-25

补齐 v1.1.0 里被漏掉的持久化：三个新配置与译后编辑记录在重启后会丢失。

### Fixed

- 重启后丢失的设置：`settings.quote`、`settings.mtLocal`、`settings.postEdit` 之前没有写进 `store.json`，重开插件会退回默认值。本地 MT 端点、报价单价与译后编辑开关现在都会持久化。
- 重启后丢失的译后编辑记录：`segment.postEdit`（保留率快照）之前只在内存里，重新加载文档即消失，现在会随句段一起还原。
- 报价弹窗读不到客户 / 批次：`quoteDocument` 现在回传 `client` / `batch`，打开报价单时会带上已保存的标签。

## [1.1.0] - 2026-11-25

以自由译员的实际动作为中心补完工作流：交付、批量、报价、本地 MT。

### Added

- 交付包：交付前一屏检查（空译 / 未确认 / 源文照抄 / 批注未关 / QA 高危），一键打包目标稿 DOCX、双语稿 DOCX、术语表 CSV、质检 CSV、分析 CSV、批注与交付说明为 ZIP。
- 批量动作：按待译 / 未确认 / 高风险 / 重复 / 新句段 / 模糊匹配 / 已锁定 / 有批注筛选，批量确认、锁定、解锁、清空译文。
- 本地 MT：可把翻译请求发到本机 OpenAI 兼容端点（LM Studio / Ollama / vLLM），带连接测试与超时；API Key 只存本机 ~/.dsh/cait。
- 报价单：按匹配档位折扣（ICE / 100% / 85–99% / 70–84% / 新句段）计算金额，可导出 TXT / CSV / JSON。
- 译后编辑投入：确认句段时记录 MT 建议的保留率，统计平均保留率与分布。
- 项目 / 批次：给文档打客户与批次标签，按批次汇总进度与字数。

### Changed

- 客户端构建改为 node scripts/build-client.mjs 生成 client.js（模块 id 由 package.json 的 name 派生），不再手工镜像打包产物。
- settings 新增 mtLocal / quote / postEdit 三组配置并按白名单还原；文档新增 client / batch 字段并随 store.json 持久化。

## [1.0.5] - 2026-11-24

### Added

- 插件详情页提供本地化说明文档：`docs/DETAIL.zh.md`（中文）、`docs/DETAIL.md`（English）、`docs/DETAIL.ja.md`（日本語），通过 `locale/<lang>.json` 的 `meta.detail` 声明，详情页正文不再回退到英文 README。
- 特性插图 `docs/preview.svg`（640×300，无文字，明暗主题均可读），展示在 README 首页（详情页正文不插图，保持简洁）。

### Changed

- 插件说明（`locale/*/json` 的 `meta.description`）重写并压缩：突出相对上游 CAIT 的优势与已实现优化，并加一句向上游作者 Jovi Lecca（Apache-2.0）致谢。

## [1.0.4] - 2026-11-24

> 开发期的 `1.0.5` – `1.0.9` 是本机内部迭代，从未发布，已并入本版本。

### Added

- 术语库导出入口：工作台「术语」面板新增「导出」按钮，按项目实际使用的术语库导出 TBX / CSV / JSON。

### Changed

- 「库」页与「术语」面板不再常驻格式与库下拉：点「导入」或「导出」时统一弹出选择器（格式 + 库；导入时另选文件），面板保持整洁。
- 导出弹窗里的库选择器称「来源库 / Source library / ソースライブラリ」（数据来源），导入弹窗仍称「目标库」。
- 选择器与导出的默认库按项目解析：文档挂载的默认写入库优先，未挂载默认库时用文档的首个挂载库；「库」页仍可手动切换目标库。
- 「库」页的导出按钮文字改为「导出 / Export」，不再只显示格式代号。

### Fixed

- 修复「库」页「导入 / 导出」按钮点击无反应：打包产物 `LibraryPage` 的形参漏了 `onOpenIo`，回调为 `undefined` 时被可选调用静默跳过。
- 修复库列表的删除按钮点了没反应：页面已经确认后，控制器又弹了第二个确认框并被立即关闭，删除请求从未发出。

## [1.0.3] - 2026-11-23

### Security

- 旧版 Office 转换（`.doc` / `.xls` / `.ppt`）在打开文档前设置 `AutomationSecurity = msoAutomationSecurityForceDisable`，不可信文件里的宏不会在导入时以用户权限执行。

### Changed

- `OPTIMIZATIONS.md` 不再包含本机绝对路径与 Windows 账户名，改用 `%USERPROFILE%` / `<workspace>` 占位。

## [1.0.2] - 2026-11-23

### Added

- Import legacy binary Office documents (`.doc`, `.xls`, `.ppt`) by converting them to OOXML with the Microsoft Office installed on the DSH host; failures now explain how to proceed instead of reporting an empty file. See OPTIMIZATIONS.md 11.
- Plugin icon: folded document with two text lines and a brand-coloured sparkle, replacing the upstream chat-bubble mark (OPTIMIZATIONS.md 10).

## [1.0.1] - 2026-11-23

### Changed

- 以 `@scottzhb-hue/dsh-ai-translation` 名义发布：这是 CAIT（`dsh-cait@1.1.8`，作者 Jovi Lecca，
  Apache-2.0）的修改版。包名（含 npm scope）、Cordis 模块 id 与客户端模块 id 同步改为
  `@scottzhb-hue/dsh-ai-translation`；数据目录仍是 `~/.dsh/cait`，已有项目、翻译记忆与术语库可直接沿用。
- 界面名称统一为「AI辅助翻译」（英 `AI Translation`、日 `AI翻訳`）：侧边栏入口、面板标题、
  副标题、空状态标语、网络错误与服务端提示语都不再出现写死的 `CAIT`，品牌栏改为跟随语言表；
  插件元数据 `locale/*.json` 的 `meta.title` 同步更新。`CAIT` 仅作为上游项目名保留在溯源与署名中。
- 术语右键菜单改用 DSH 主题令牌（修复深色主题下白底浅灰字的对比度问题），位置按视口夹取，
  支持点击别处、滚动与 `Esc` 关闭。
- 相对上游的其它改动（DOCX 同段合并/拆分、AI 助手与项目说明、选中即建术语、未确认译文暂存、
  识图包装路由健壮性、Token 用量与费用统计）见 [OPTIMIZATIONS.md](OPTIMIZATIONS.md)。

### Added

- 发布流水线：`.github/workflows/publish-github-packages.yml` 在推送 `v*` 标签或手动触发时，
  先跑零依赖发布门禁 `scripts/check-publish.mjs`，再用 `GITHUB_TOKEN` 把包发布到
  GitHub Packages（`https://npm.pkg.github.com`，scope `@scottzhb-hue`）。因此不再依赖
  npmjs.com 的登录与 2FA。

---

## Upstream history (CAIT 1.1.8 and earlier)

> 以下条目来自上游 CAIT（作者 Jovi Lecca，Apache-2.0），逐字保留原文，仅用于溯源。

## [1.1.8] - 2026-11-10

### Added

- AI review covers the page being edited instead of always the first 20
  segments. `reviewDocument` accepts an explicit `indexes` list, the workbench
  sends the current page — or the high-risk segments from the check — in
  batches of 20, shows how many are done, and can be cancelled. The entry on the
  check tab is a primary button, and the palette command is called "review this
  page" again (`lib/review.js`, `client/workbench/controller.js`).
- Review findings are now kept on the document. Every row carries `open`,
  `applied` or `ignored`; re-running a review keeps decisions on findings that
  did not change, and confirming a segment marks its open findings as applied.
  The check tab filters by state, and the report exports as CSV or Markdown
  (`lib/review.js`, `lib/review-status.js`, `client/components/panels.js`).

### Fixed

- Batch machine translation could write one segment's text into another. The
  prompt used absolute document indices (`[S1042]`) and repeated each
  neighbour's source under every item, so a model that renumbered its answer
  from 1 shifted the whole block by one segment, and a model that merged two
  segments returned text covering both. Batches now carry local ids
  (`T1..Tn`), the payload is a flat JSON array without repeated context, and
  answers that duplicate or contain another answer are dropped and retried one
  segment at a time (`lib/mt-translate.js`).
- Error messages now follow the interface language. The server keeps sending a
  stable `code`, and the workbench translates it through `client/errors.js`
  (exact entry, then a family rule, then the server message) instead of showing
  the Chinese `message` to English and Japanese users.
- The review route is saved again. `settingsForStorage()` lists fields by hand
  and `review` was never added, so the configured review provider and model were
  dropped on every save and a restart fell back to "follow the translation
  model" (`lib/persistence.js`).

### Changed

- Selecting a segment no longer rescans the whole translation memory. `lookupTM`
  computes the query's bigrams and tokens once and skips entries whose bigram and
  token counts prove they cannot reach the threshold (`lib/similarity.js`). At
  20,000 segments with 10,000 TM entries a click went from 110 ms to 1 ms, and
  `bootstrap()` from 113 ms to 5 ms, with identical results.
- `store.json` is written as compact JSON. The pretty-printed copy cost 33 ms and
  11.9 MB at 20k segments versus 15 ms and 7.6 MB, and nobody reads a
  multi-megabyte data file by eye.
- `importTM` looks rows up through an identity index instead of scanning the
  memory per pair (2000 pairs: 70 ms → 37 ms). Imported context variants are
  capped in one pass at the end rather than one scan per row.
- Confirming a segment no longer copies the whole TM array for rollback. The
  upsert returns the previous row values, and `undoTMWrite` restores just that
  row (`confirmSegment`: 93 ms → 71 ms at 20k segments / 10k entries).
- `npm run check` gains `check:errors`, which fails when a code raised in `lib/`
  has no copy in all three dictionaries and no category rule to fall back on.

## [1.1.7] - 2026-11-10

Format-depth release: DOCX tables, headers, footers, and notes; Apple/Android
string catalogs and other localization formats; PowerPoint speaker notes,
multi-sheet XLSX, and subtitle timing controls.

### Added

- **DOCX content outside the body.** Import and export paragraphs in tables,
  headers, footers, footnotes, and endnotes, keyed by `docxPart` and
  `docxParagraph`; body-only documents keep the old path.
- **Localization string formats.** Apple `.strings` and `.stringsdict`, Android
  `strings.xml`/plurals, `.resx`, `.arb`, nested YAML, and Java `.properties`.
  Keys, comments, plural variants, block scalars, inline XML tags, and ARB
  metadata are preserved for round trips. Nested YAML supports mappings,
  sequences, scalars, block scalars, and comments; anchors, aliases, merge keys,
  and flow collections are rejected explicitly.
- **PowerPoint speaker notes.** Notes pages are imported as separate units and
  written back by part; slide text and notes stay in document order.
- **Multi-sheet XLSX with source-preserving export.** Every worksheet is
  imported with `sheet`/`sheetName` metadata and cell references. When the
  source workbook is retained, export patches the original cells instead of
  rebuilding the workbook, so styles, merged ranges, and other sheets survive;
  formula cells are skipped.
- **Subtitle timeline controls.** Merge adjacent cues, split a cue at a time
  point, and shift all cues by milliseconds. Overlapping cues are reported as a
  high-risk QA finding rather than being changed automatically.

### Changed

- Segment views include their metadata (`start`/`end`, `docxPart`, `sheetName`,
  key paths, and similar) so timeline and format context reaches the UI.

### Known limits

- Segment merge/split still only cover text formats; Office merge/split needs a
  paragraph-mapping contract.
- XLSX export needs a target column; formula cells are skipped, and workbooks
  imported before 1.1.7 have no retained source package to patch.
- Nested YAML rejects anchors, aliases, merge keys, and flow collections.
- Subtitle editing has no waveform/playhead; split uses a time point, merge uses
  the outer cue range.

## [1.1.6] - 2026-11-09

Review-workbench release: find and replace, a command palette, segment notes,
draft undo/redo, segment merge/split/lock, proper-name term discovery, and an
optional AI review pass that suggests fixes without writing to the document.

### Added

- **Find and replace.** Preview every match in source/target, apply in one step,
  and undo the last replacement. Confirmed segments are downgraded to review when
  their target changes; TM entries are left untouched.
- **Command palette and shortcuts.** `Ctrl/Cmd+K` opens a command palette;
  `Ctrl/Cmd+F` opens find and replace.
- **Segment notes.** Per-segment review comments with add, edit, and delete,
  persisted in the document JSON.
- **Draft undo/redo.** Per-segment editing history with `Ctrl/Cmd+Z`,
  `Ctrl/Cmd+Shift+Z`, and `Ctrl/Cmd+Y`.
- **Merge, split, and lock.** Merge adjacent text segments, split a segment at a
  source offset, and lock segments against edits, confirmation, replacement,
  pre-translation, propagation, and clearing.
- **Term discovery for one-off names.** Candidates now include quoted terms,
  capitalized names, and Chinese proper names that occur once, in addition to
  repeated n-grams. Candidates carry a type, confidence, and evidence; they are
  never added to the glossary automatically.
- **AI review.** `reviewDocument` asks the configured DSH route for structured
  issues (`severity`, `code`, `message`, `suggestion`) and the QA tab can jump to
  a segment or fill a suggestion into the draft. `cat_review` exposes the same
  pass to agents; it never writes the document.
- **Separate review route.** Settings can give AI review its own provider and
  model instead of following the pre-translation route. The default still
  inherits the MT route, so existing configurations keep working.

### Changed

- Store schema v7 adds `segment.notes` and `segment.locked`; v6 data migrates in
  place.
- The QA tab now separates mechanical checks (placeholders, numbers, terms,
  length, residue) from model review suggestions.

### Fixed

- Batch MT maps responses by stable segment id and rejects partial or renumbered
  output instead of shifting later translations by one segment.

## [1.1.5] - 2026-11-08

Project resources, delivery output, and TM upkeep: each document can bind its own
TM and glossary libraries, the workbench can price a job and hand off a bilingual
or XLIFF review package, and TM libraries can be merged, deduplicated, or pruned.

### Added

- **Per-document resources.** A document can inherit the global mounts or bind its
  own TM/glossary libraries and default write TM. Writes are checked against the
  document scope (`NO_TM_BOUND`, `TM_NOT_MOUNTED`, `TM_NOT_BOUND`), and deleting a
  library removes dangling document references.
- **Word count and leverage analysis.** `analyzeDocument` reports segments, words,
  characters, translated/confirmed counts, duplicates, ICE/exact/fuzzy/new buckets,
  match rate, and leverage. The workbench shows the breakdown and downloads it as
  CSV or JSON.
- **Bilingual review DOCX.** Export a three-column Source/Target/Status table for
  reviewers who do not use CAIT.
- **XLIFF 1.2 review packages.** Export carries the segment uid, target state, and
  a note; re-import applies only segments matched by uid, XLIFF id, or a unique
  source, refuses source mismatches, and reports unmatched entries.
- **TM maintenance.** Preview and confirm merge, deduplicate, and prune operations;
  merges preserve the target library and optionally delete the source.

### Changed

- Confirmations write to the document's default write TM when one is bound.
- TM lookup, glossary hits, QA term checks, and pre-translation all honor the
  document's effective resource scope.

## [1.1.4] - 2026-11-08

Brief and context: CAIT now carries a per-document translation brief and the
neighbouring source sentences into pre-translation and agent work, and lets a
reviewer undo a confirmation without losing the translation-memory record.

### Added

- **Document brief.** Six optional fields — domain, audience, tone, notes,
  do-not-translate terms, and a style sample — are stored with the document,
  editable from the workbench, and injected into single and batch MT prompts.
  Agents read and write it with `cat_get_brief` and `cat_set_brief`.
- **Context for agents.** `cat_get_context` returns the brief, the current
  segment, its previous/next source segments, and paragraph information, so an
  agent can resolve pronouns and omitted subjects before translating.
- **Context-aware batch pre-translation.** Pre-translation now sends up to eight
  segments per request with the brief and neighbouring source sentences, then
  falls back to one-segment calls for anything the model omits. A partial batch
  no longer aborts the document.
- **Terminology status.** Glossary entries can be marked `forbidden` (never use
  this rendering) or `preferred` (must use it when the source term appears).
  The flags survive CSV/JSON/TBX export, CSV import, the glossary UI, and
  `cat_add_terms`.
- **Risk-graded QA.** Findings are graded high / medium / low; forbidden terms
  and length drift are new checks. The report returns `risks` and `riskCounts`,
  and the rail can filter to segments that need attention.
- **QA panel and fixes.** A QA tab lists risk counts and findings with jump,
  copy-source, clear-target, and insert-term actions. A concordance tab and
  `cat_concordance` search every mounted TM for a word or phrase.
- **Undo confirmation.** `cat_unconfirm_segment` and the editor button revoke a
  confirmation, keep the text as a draft, and leave TM untouched. Editing a
  confirmed segment now revokes its confirmation automatically; confirming it
  again updates the same TM entry.
- **Stable segment identity.** Every segment gets a `uid`; the store schema moves
  to version 5 and migrates version 4 snapshots in place.
- **Bulk pre-translation cleanup.** The rail can clear every unconfirmed
  pre-translated or auto-propagated target in the document after a confirmation
  dialog that states the count and the MT/TM/auto breakdown. Confirmed segments,
  manual drafts, and saved TM entries are left untouched.

### Changed

- Pre-translation uses batched MT requests with per-segment fallback instead of
  one request per segment.
- `getQaReport` also reports `risks` and `riskCounts`; `counts` includes
  `TERM_FORBIDDEN` and `LENGTH_DRIFT`.
- `segmentView` includes `uid`; document summaries include `brief`; glossary CSV
  exports use seven columns including `forbidden` and `preferred`.

### Fixed

- Batch pre-translation now asks for stable segment ids and rejects ambiguous
  positional output; a dropped, merged, or renumbered entry falls back to
  one-segment calls instead of shifting later translations onto the wrong
  segment.
- `cat_concordance` renders the previous/next context of a match instead of
  assuming an array.
- TM and glossary toolbars now use the import/export icon in the direction the
  button actually moves data; the document toolbar follows the same convention.
- The library toolbar has an explicit **default write** selector again, and the
  scope checkboxes no longer silently choose which library receives new entries,
  imports, exports, or clears.
- Unconfirming a segment that was just auto-unconfirmed by saving an edit is
  treated as idempotent instead of showing a `NOT_CONFIRMED` error.

## [1.1.3] - 2026-11-07

Alignment, repetition and terminology: CAIT can now build a translation memory
out of two finished files, fill repeated sentences by itself, and propose
terminology with evidence instead of guessing.

### Added

- **Aligner.** Give it the source file and the translated file — two independent
  documents, different languages allowed — and it pairs them segment by segment.
  Scoring is cross-language: anchors (numbers, `{0}` placeholders, URLs,
  capitalised names), length normalised per language, and paragraph structure.
  Word-level similarity is deliberately not used, because it cannot compare two
  languages. Blocked dynamic programming admits 1:1, 1:0, 0:1, 2:1 and 1:2 pairs;
  rows are graded high / to-review / doubtful, and each row can be merged,
  split or removed before writing to a library.
- **`readUploadText`** reads text out of any supported upload (docx, epub, xlsx,
  pptx, html, csv, srt, vtt, po, json, rtf, xliff, markdown, plain text) without
  creating a document.
- **Automatic propagation.** Confirming a segment copies its translation into
  every other unconfirmed segment with the same source (`origin: auto`); editing
  a draft keeps those copies in sync. "Fill repeated segments" does the same for
  the whole document, and the rail only offers it when something would change.
- **Terminology mining.** `lib/term-extract.js` counts candidates — Latin word
  n-grams and repeated CJK substrings filtered by boundary entropy — and ranks
  them C-value style. The library workspace lists them with occurrence counts,
  existing glossary hits and any wording translation memory already contains.
- **Agent tools** `cat_propose_translation`, `cat_align`,
  `cat_consistency_report`, `cat_term_candidates` and `cat_add_terms`.

### Changed

- QA gained two checks: `UNTRANSLATED_RESIDUE` (the target is still the source)
  and `INCONSISTENT_TARGET` (one source, several translations). Both are advisory
  and never block confirming or exporting.
- `proposeTranslation` writes only a `suggestion` plus its reason, never the
  target: an agent can propose, the user keeps the last word.
- The fuzzy-match threshold now defaults to **70%** instead of 55%: below that a
  match usually shares only function words, so showing it costs review time and
  saves none. Settings explains this and offers a **Reset** button that appears
  only while the slider sits away from the default.

### Fixed

- Editing one copy of a repeated sentence no longer leaves its siblings stale.

## [1.1.2] - 2026-11-07

Context-aware translation memory: the same sentence can now keep one
translation per surrounding text, and an exact context match scores 101%.

### Added

- **Context matches (ICE).** Every confirmation stores the two neighbouring
  source segments with the entry, hashed into `contextHash`. When a segment is
  looked up with the same neighbours, it scores **101%** and is graded
  `context`; a text match with different neighbours stays at 100%. Covered in
  the review panel by a 101% badge and a `previous · next` line under the source.
- **Pre-translation uses context.** The block loop resolves ICE first, falls back
  to the generic entry, then to machine translation, and each filled segment
  reports `ice: true`, which `cat_pre_translate` summarises.
- **Library context column.** The library workspace shows each TM entry's
  neighbouring text, so variants of one source can be told apart.

### Changed

- Translation memory is keyed by `(library, language pair, normalised source,
  contextHash)` instead of the source alone. `addTM` / `importTM` without a
  context write the generic variant; confirming a segment writes its variant.
- Each key keeps at most 8 context variants; the oldest is evicted (the
  generic entry never is).
- TMX export writes `<prop type="x-context">` and import reads it back, so
  context survives a round-trip; TMX import now dedupes by key **and** context.
- Store version 4. Version 1–3 stores load unchanged: entries get a null
  context, which behaves exactly like before.

## [1.1.1] - 2026-11-07

A library workspace that works without a document open.

### Added

- **Library workspace.** A new top-level view (topbar `Documents` / `Libraries`)
  browses every translation-memory entry and glossary term, whether or not a
  document is open and whether or not the library is mounted. It pages through
  entries, filters by language, scopes the search to any combination of
  libraries, and edits entries in a side panel without leaving the table.
- **Library exports.** A translation-memory library exports to TMX and a
  glossary exports to TBX, CSV, or JSON, straight from the workspace.
- **Segment pagination.** The segment rail pages through filtered segments with a
  20/50/100/200 page size (remembered in `localStorage`) and accepts a typed
  segment number to jump to, clearing the filter when the target is hidden.
- **Panel-to-library jump.** The right panel's library button opens the workspace
  with the panel's current search text (and the glossary tab) applied, so looking
  something up in the panel continues in the full list.

### Changed

- The glossary tab no longer dumps the mounted glossary into the side panel with
  a hard 200-term cut-off. It lists only the terms that match the current
  segment and links to the workspace for everything else.
- Glossary entries can be edited or deleted in libraries that are not mounted;
  mounting a library is still the explicit toggle it was.

## [1.1.0] - 2026-11-07

Agent-assisted pre-translation and a stacked review workbench.

### Added

- **Pre-translation.** `cat_pre_translate` (and the `preTranslate` RPC) fills a
  block of segments from exact translation-memory matches first, then machine
  translation, in small concurrent batches. Confirmed segments and segments that
  already carry a target are skipped, so repeated or interrupted runs never
  overwrite human work. The workbench adds a topbar button that walks the
  document block by block, shows `done/total`, and can be stopped between blocks.
- **Stacked review.** The editor lays source, the machine/agent baseline, and the
  editable target out top to bottom, so each block gets the full pane width. The
  baseline is stored on `suggestion`, so editing the target always has the
  original to compare against.
- **Suggestion adoption.** `adoptSuggestion` copies a suggestion into the target
  while keeping its origin and the suggestion itself for later comparison.
- **Batch reading and confirmation for agents.** `cat_get_segments` lists a
  bounded window with status, origin, and suggestions; `cat_confirm_segments`
  confirms a list of indices or every segment awaiting review, reporting what it
  skipped instead of guessing.
- **Advisory QA.** A derived report flags missing placeholders/tags, mismatched
  numbers, unused glossary terms, and segments marked as translated but empty.
  Issues appear as a marker in the segment rail and as a banner in the export
  dialog; they never block an export and nothing is written to disk.
- **Translation memory and library maintenance.** Single TM entries can be
  edited or deleted from the match cards, and TM/glossary libraries can be
  renamed or deleted (the last library of a kind stays protected).
- **Theme adaptation.** The workbench follows the host light/dark theme: the
  root sets `color-scheme` (so native selects, checkboxes, and scrollbars match),
  primary button labels use the inverted label token, and the segment rail search
  now also matches suggestions.

### Changed

- Segments move through three states — `pending`, `translated`, `confirmed` —
  with `origin` (`tm`/`mt`/`agent`/`manual`) recording who produced the text.
  Progress now separates "awaiting review" from "pending" instead of counting
  both as unfinished.
- The store format is version 3. Versions 1 and 2 still load and migrate in
  place; a version-2 draft with text but no confirmation becomes `translated`
  with `origin: manual`.
- UI scaling is damped above the design size (`1 + (fit - 1) × 0.6`, capped at
  1.45×) so a maximized window no longer grows the interface far beyond the host
  UI.
- MT route discovery no longer filters providers by what the loader configuration
  happens to mention: every registered provider is listed, configured ones first,
  and providers without models stay visible but disabled.

### Fixed

- Adding a custom model provider no longer hides the built-in DeepSeek route from
  the model-route list.
- The selected segment and an unsaved draft are now persisted (debounced, plus a
  flush on unload) instead of only travelling along with unrelated writes.
- The primary button label no longer uses a surface token, which produced
  unreadable text in the dark theme.

## [1.0.5] - 2026-11-06

EPUB support, an import preprocessing stage, and format hardening.

### Added

- EPUB 3 import and export. Import walks the OPF spine, turns XHTML text blocks
  into segments, and keeps inline tags as placeholder tokens; export patches the
  translations back into the retained source package, preserving chapters,
  styles, images, and navigation. Documents created from plain text export as a
  fresh EPUB 3 package. DRM, fixed-layout, and scripted EPUBs are out of scope.
- Import preprocessing: whitespace normalization, invisible/control character
  stripping, and blank-line collapsing before segmentation. Each step has a
  settings toggle, applies to file imports and `createDocument`, and is stored
  with the other settings.
- A shared HTML/XHTML run scanner (`lib/html.js`) used by both HTML and EPUB, so
  headings and inline markup survive import and are patched back on export.
- CSV delimiter detection (comma, semicolon, tab, pipe) and richer RTF escapes
  (`\cell`, `\row`, `\page`, `\sect`, symbol characters).

### Changed

- PDF import is explicitly out of scope. All three READMEs explain why PDF is a
  poor fit for AI-assisted translation and recommend converting it with pandoc,
  Acrobat, or LibreOffice first.
- The supported-formats table, project layout, roadmap, and “Known limits”
  sections now describe EPUB, preprocessing, and the PDF policy.

### Fixed

- Settings persistence now stores `uiLang` and the preprocessing flags instead of
  falling back to defaults on reload.
- The EPUB `mimetype` entry is written uncompressed, as the OCF specification
  requires, and every other entry stays deflated.
- HTML import no longer flattens headings and inline markup into blank-line
  paragraphs.

### Development

- New `_dev/test-epub.mjs` and `_dev/test-preprocess.mjs` suites; the full suite
  count is 15.

## [1.0.4] - 2026-11-05

Provenance publishing.

### Added

- `README.md`, `README.zh-CN.md` and `README.ja.md` carry the live npm badge, so
  the package page and the repository show the published version.

### Changed

- Releases from this version on are produced by `.github/workflows/publish.yml`,
  which attaches npm provenance and validates the GitHub trusted publisher.
  `npm publish` from a local checkout still works and still asks for an OTP.

## [1.0.3] - 2026-11-05

npm distribution.

### Added

- The package can now be installed from the npm registry:
  `plugin_manager install_bundle target: dsh-cait` in DSH Desktop, or
  `dsh plugin --profile <name> add dsh-cait`. Pin a release with
  `dsh-cait@1.0.3`; the GitHub and local-checkout routes still work.
- `engines.dsh` (`>=0.2.2-rc.1`), so the plugin manager refuses an older host
  with a compatibility report instead of a broken mount.
- `publishConfig.access: public`, an `author` field, and the `dsh-plugin` /
  `cordis` keywords for the registry listing.
- `prepublishOnly` rebuilds the client bundle and syntax-checks it, so a
  release cannot ship a stale `client.js`.
- `.github/workflows/publish.yml` publishes a GitHub release through npm
  Trusted Publishing with `--provenance`; it checks the tag against
  `package.json`, runs the whole test suite, and never stores an npm token.
- `@deepseek-ai/schemastery` is a `devDependency` as well as a peer dependency,
  so a fresh checkout can run the tests.

### Changed

- `README.ja.md` ships in the package (`files`).
- The README install section leads with the npm route and keeps the GitHub and
  local-checkout routes as alternatives.
- The repository no longer tracks `node_modules/`; packed tarballs are ignored.

### Removed

- `"private": true`, which blocked `npm publish`.

## [1.0.2] - 2026-11-04

Interface-language fix.

### Added

- Japanese README (`README.ja.md`), linked from the language switcher of all
  three READMEs and listed in the project layout.

### Fixed

- **Follow DSH language** now follows the DSH locale instead of staying on
  English. The client plugin declared only `slots` in its inject list, so
  Cordis rejected the `ctx.locale` access with a throw that the registration
  `try`/`catch` swallowed: the DSH-bound translator stayed `null`, every lookup
  fell through to the English dictionary, and a Simplified-Chinese DSH looked
  English. `locale` is now a declared dependency.
- `auto` resolves the locale service snapshot itself (`zh-CN` → `zh`,
  `ja-JP` → `ja`, `en-US` → `en`) before consulting the DSH-bound translator,
  so a locale tag without a registered fallback chain no longer degrades to
  English. The export `resolveUiLang` covers this mapping.
- The workbench and the sidebar label subscribe to DSH locale changes, so
  switching the DSH language while `auto` is selected re-renders CAIT
  immediately instead of requiring a reload.

## [1.0.1] - 2026-11-04

UI languages and license metadata.

### Added

- Japanese (`ja`) UI dictionary. The workbench now ships three interface
  languages: Simplified Chinese, English, and Japanese.
- **Settings → Interface → Interface language**, with *Follow DSH language*
  (default), 简体中文, English, and 日本語. The choice is stored as
  `settings.uiLang` in the CAIT store, applies to the workbench and the sidebar
  label immediately, and only affects the CAIT interface — document source and
  target languages are untouched.
- `NOTICE`, the attribution supplement for Apache-2.0 (section 4(d)), and an
  explicit `license` field in `package.json`.

### Changed

- `LICENSE` appendix copyright line now reads `Copyright 2026 Jovi Lecca`.
- Version bumped to `1.0.1` (`package.json`, `CAIT_VERSION`, and the exported
  document metadata move together).
- Verified against DSH `0.2.2-rc.1`; the README badges and development notes use
  that version.

### Fixed

- `saveSettings` rejects an unsupported interface language with
  `INVALID_UI_LANG` instead of silently storing it.

## [1.0.0] - 2026-11-04

First public release. CAIT was developed as `0.1.0` and renumbered to `1.0.0`
for the first GitHub release.

The npm package and Cordis entry are named `dsh-cait`; the UI entry, data
directory (`$DSH_HOME/cait`), and API route (`/cait/api`) keep the CAIT name.

### Highlights

- A complete CAT workbench inside DeepSeek Harness: sidebar entry, main panel,
  segment list/editor, TM/glossary/MT side panel, and export flow.
- Seven agent tools that share the exact store used by the UI.
- Multiple TM and glossary libraries with mounted-only lookup and default write
  targets.
- Format-preserving DOCX and PPTX export, plus a broad text, subtitle,
  localization, and Office format matrix.
- Persistence with atomic snapshots, corrupt-file recovery, strict confirm
  writes, and revision polling between agents and the open workbench.

### Added

#### Plugin and UI

- Host + Client bundle structure (`index.js`, `client.js`, `cordis.patch.yml`,
  `package.json`, locale metadata, icon).
- New two-bubble A/文 icon: a bilingual speech-bubble pair that reads as
  source/target, used both for the package icon and the DSH sidebar mark.
- Left-sidebar entry `cait` and main panel `cait`; all styling uses DSH
  `--dsw-alias-*` theme tokens.
- English and Chinese UI dictionaries; plugin metadata locales.
- Workbench with document tabs, segment rail, source highlighting, glossary
  chips, target editor, confirm/next/previous/draft actions, progress, and
  responsive density scaling from 1× to 1.8×.
- Document tabs with close, reopen, new-page import, duplicate-import reuse,
  and a recent-document cleanup dialog for one or all closed documents.
- Settings modal for source/target languages, fuzzy threshold, TM result limit,
  MT route/model/temperature, and library mounts.
- Lightweight **库 / Libraries** modal to create, mount, and choose default TM
  and glossary libraries.
- Visual save-failure/stale banner and a two-second revision poll so
  agent-triggered document switches and confirmations appear in an open
  workbench without discarding a dirty draft.

#### Translation memory and glossary

- Multiple TM libraries with id, name, mount state, default write library, and
  per-library deduplication.
- Graded TM matching: `exact`, independent `near_exact` (ignores digits,
  punctuation, and whitespace), `high_fuzzy >= 0.85`,
  `medium_fuzzy 0.75–0.85`, `low_fuzzy < 0.75` above the configurable floor.
- Lexical fuzzy scoring: character-bigram Dice (72%) + token Jaccard (28%);
  Latin words and CJK characters are tokenized separately.
- Multiple glossary libraries, source-language filtering, live highlighting,
  click-to-insert terms, case-sensitive terms, CSV/TSV import, and notes.
- Mounted-only lookups in the UI and tools; unmounted write targets are rejected
  with `TM_NOT_MOUNTED` / `GLOSSARY_NOT_MOUNTED`.
- Clear operations default to mounted libraries, accept explicit mounted ids, and
  require `all: true` plus `confirm: true` to clear every library.
- Canonical language tags via `Intl.getCanonicalLocales` (`EN` → `en`,
  `ZH_cn` → `zh-CN`).

#### Agent tools

- `cat_get_segment` — current segment, TM matches, glossary hits.
- `cat_submit_translation` — confirm target, optional mounted `targetTmId`,
  write to TM, advance.
- `cat_lookup_tm` — mounted-library graded lookup.
- `cat_lookup_glossary` — mounted glossary query with language/case handling.
- `cat_list_documents` — document list and progress.
- `cat_switch_document` — switch active document.
- `cat_suggest_mt` — MT through the selected DSH route, or explicit offline
  glossary-substitution fallback.

#### MT

- MT provider-route selector built from `ctx.llm.listProviders()` and
  `ctx.llm.listModels()`, optionally filtered by `ctx.loader.entries()`.
- Calls through `ctx.llm.stream()`; concatenates `text-delta` chunks only.
- No CAIT-managed `baseUrl` or API key; DSH resolves credentials.
- Explicit offline fallback labelled **术语替换（离线） / Glossary substitution
  (offline)** (internal id `mock`) when no route/model is available.
- Host-only detailed logging of stream failures; clients receive the generic
  `MT_PROVIDER_FAILED`.

#### Persistence and configuration

- Schemastery `dataDir` config; default `$DSH_HOME/cait` or `~/.dsh/cait`.
- Versioned JSON snapshot (`version: 2`) containing documents, segments, open-tab
  ids, TM, glossary, libraries, mounts, and non-secret settings.
- Atomic temp-file + rename writes; strict confirm writes that roll back on disk
  failure and return `PERSISTENCE_FAILED` (503); best-effort structural writes
  with a visible storage-error banner.
- Corrupt/unknown-version snapshots are backed up as
  `store.json.corrupt-<timestamp>` and replaced with empty state.
- v1 → v2 migration to default TM/glossary libraries.
- DOCX and PPTX source sidecars under `sources/<document-id>.*` for
  format-preserving export; sidecars are removed when the document is deleted.
- Open tabs and `activeDocId` persist; draft text and per-document cursor do not.
- Duplicate import guard based on SHA-256 of languages, source, format, and
  exchange metadata.

#### Formats

- TXT, Markdown, DOCX body text, TMX 1.4, CSV, SRT, WebVTT, PO, XLIFF 1.2,
  basic XLIFF 2.0, basic SDLXLIFF, HTML, JSON string paths, XLSX, PPTX, and RTF
  import.
- Target-only TXT/Markdown/HTML/RTF/SRT/WebVTT export; bilingual
  Markdown/CSV/TMX; document exports for PO, XLIFF, XLSX, and PPTX;
  current-document JSON; structure-preserving JSON; DOCX source-package export.
- CSV column mapping by header name or 1-based number.
- SRT/VTT cue timing/settings/identifier metadata; semantic inline tags retained;
  invalid ranges rejected; untimed cues follow the previous cue end + 2 s.
- PO contexts, plural forms, translator comments, and obsolete `#~` entries.
- XLIFF inline placeholders converted to `{n}` tokens and expanded back on
  export; confirmation rejects dropped tokens with `PLACEHOLDER_MISMATCH`.
- DOCX export patches translated text into the original package, preserving
  paragraph/run properties, styles, numbering, images, headers, tables, and
  layout.
- PPTX export patches translated body text into the retained source package,
  preserving slides, masters, shapes, images, and layout.
- XLSX two-column Source/Target workbook import/export.
- JSON original-template preservation through `formatMeta.jsonTemplate`.

#### API and security

- Same-origin JSON bridge at `GET /cait/api/health` and
  `POST /cait/api/rpc`.
- `ctx.connection.requestRejection` browser/Origin check.
- 32 MB body limit (`413 BODY_TOO_LARGE`), JSON content-type check, and
  allow-listed handlers.
- `clearTM` / `clearGlossary` require `confirm: true` (`409
  CONFIRMATION_REQUIRED` otherwise).
- No API key in the browser, snapshot, RPC response, or logs.

### Changed

- Renamed the UI fallback from “mock” to **术语替换（离线） / Glossary
  substitution (offline)** while keeping internal ids compatible.
- Replaced CAIT-managed OpenAI-compatible HTTP calls with DSH provider routes.
- Split the 1,718-line `lib/store.js` into a `CatStore` facade plus
  `libraries.js`, `tm.js`, `glossary.js`, `persistence.js`,
  `import-export.js`, `store-utils.js`, and `errors.js`.
- Split the Web UI into `client/helpers.js`, `rpc.js`, `styles.js`,
  `components.js`, `locales.js`, and `entry.js`; `client.js` is now generated by
  `scripts/build-client.mjs`.
- JSON export was renamed from a purported “project backup” to
  `*.document.json` (current document only); structured JSON export is a
  separate `json-tree` format.
- Subtitle export now renumbers cues in file order and maintains a monotonic
  cursor for untimed cues instead of overlapping `index * 2s`.
- Removed the never-incremented `usageCount` TM metric.
- `cat_submit_translation` now returns `tm.count` as the mounted count and
  `tm.total` as the all-library count.
- Open documents persist `openDocIds` and `activeDocId`; settings persist, but
  drafts, cursor, and library-modal UI state do not.
- API key and endpoint fields were removed from settings; `publicSettings()`
  exposes only route/model/temperature.
- README rewritten for GitHub; this changelog added.

### Fixed

- Mount checkbox was disabled for every unmounted library when only one was
  mounted; unmounted libraries are now selectable and only the last mounted one
  is protected.
- `loadDemo()` TM entries were not persisted; demo state now survives reload.
- Save errors were swallowed and confirmations could report success without a
  disk write; strict confirm + rollback + banner now surface the failure.
- Agent-driven document switches/confirmations were invisible in an open
  workbench; revision polling and stale/draft handling fixed this.
- DOCX table paragraphs were flattened into the body text despite the docs; table
  blocks are now excluded during import.
- TMX inline `bpt/ept/ph` markup was silently dropped; imports now return a
  `TMX_INLINE_MARKUP_LOST` warning with a count.
- Glossary language matching was case-sensitive in hits but case-insensitive in
  the tool; both paths now canonicalize.
- XLIFF placeholders, PO plurals/comments/obsolete blocks, and subtitle semantic
  tags were dropped in earlier adapters; all are preserved now.
- Subtitle zero/negative-duration cues were silently rewritten; they now fail
  with an explicit parse error.
- Duplicate imports always created a new document; identical content now reuses
  the existing document.
- Closed documents could not be cleaned up; the recent-documents dialog can now
  delete one or all closed documents.
- `cat_lookup_glossary` parameter text still claimed case-insensitive matching
  after case-sensitive support was added; corrected.
- PPTX export no longer silently emits an unformatted deck when the source
  package is missing; it returns `PPTX_SOURCE_REQUIRED`.
- JSON `formatMeta.jsonTemplate`, XLSX metadata, and PPTX source sidecars were
  not preserved through reload in the first integration pass; fixed and tested.
- Save-label text was invisible in the settings modal because the generic button
  reset overrode `.cait-btn-primary`; fixed and covered by the mount test.

### Security

- Removed the CAIT-managed `baseUrl` and API key path, eliminating the SSRF /
  keyless-regex / remote-error-body findings from the audit.
- MT failures expose only `MT_PROVIDER_FAILED`; provider/model/code/status stay in
  the Host log.
- All RPC calls retain the DSH Origin/browser-trust check; clear methods require
  explicit confirmation.
- Snapshot excludes API keys by design; MT credentials remain inside DSH.

### Tests

- 13 suites: `test-core`, `test-imports`, `test-formats`,
  `test-second-tier`, `test-docx-export`, `test-api`, `test-plugin`,
  `test-persistence`, `test-documents`, `test-libraries`, `test-mounts`,
  `test-ui-scale`, and `test-mt`.
- Coverage includes TM grading and boundaries, multi-library mounts,
  mounted-only lookup, unmounted-target rejection, clear scope/confirmation,
  corruption fallback, v1 migration, strict persistence rollback, demo reload,
  document tabs/dedupe/delete, DOCX/XLSX/PPTX source preservation, CSV mapping,
  SRT/VTT timelines, PO plurals/comments/obsolete, XLIFF 1.2/2.0 placeholders,
  second-tier round-trips, API 413/403/404/409/415, and UI helper logic.
- Fixtures: `sample.docx`, `sample-table.docx`, `sample-format.docx` with
  `make-*.py` regeneration scripts.

### Documentation

- Replaced the long development README with a GitHub-oriented README: badges,
  quick start, feature overview, format matrix, install paths, configuration,
  tools, architecture, development, security, and limits.
- Added this changelog and set `package.json` version to `1.0.0`.
- Added a complete Simplified Chinese README (`README.zh-CN.md`) and a language
  switcher; the English README now contains English-only prose and UI labels.

### Known limitations

- No PDF, EPUB, or image/OCR import yet; no PDF layout-preserving export.
- DOCX: tables, headers/footers, footnotes, fields, alt text, and tracked
  deletions are not imported; mixed-run translation inherits the first run style.
- PPTX: body text only; notes, charts, SmartArt, and fields are not imported.
- XLSX: two-column table only; styles, formulas, merged cells, images, and extra
  sheets are not preserved.
- HTML/RTF export does not round-trip original styling; JSON only translates
  string values.
- TM matching is lexical, not semantic.
- Library rename/delete and per-tab mount state are not part of v1.0.0.
- Persistence is one snapshot with last-write-wins semantics, not a multi-user
  journal.
- No browser pixel/click test is included; the generated client is validated by
  `node --check`, helper tests, and plugin slot activation.

## Development history

| Date | Milestone |
| --- | --- |
| 2026-11-03 | Plugin skeleton, Host/Client split, CAT store, segmentation, TM, glossary, three tools, workbench UI, TXT/MD/DOCX/TMX import/export, mock MT. |
| 2026-11-03 | Persistence layer (`dataDir`, v1 snapshot, atomic writes, corrupt fallback), `tmId`/`glossaryId` reservations, reload/corruption tests. |
| 2026-11-03 | Graded `matchType` (`exact`/`near_exact`/three fuzzy bands) with locale labels and boundary tests. |
| 2026-11-03 | Four additional agent tools (`cat_lookup_glossary`, `cat_list_documents`, `cat_switch_document`, `cat_suggest_mt`). |
| 2026-11-03 | Multi-library TM/glossary mounts, `targetTmId`, v1→v2 migration, library modal, mounted-only semantics. |
| 2026-11-03 | Read-only audit and hardening: mount checkbox, MT route reuse, clear confirmation, mounted write boundaries, strict persistence, revision polling, language/metadata fixes, store/client split. |
| 2026-11-04 | Document tabs, close/reopen, duplicate fingerprint, recent-document cleanup. |
| 2026-11-04 | Source-format-preserving DOCX export with sidecar storage and fixtures. |
| 2026-11-04 | First-tier exchange formats: CSV mapping, SRT, WebVTT, PO, XLIFF 1.2, metadata persistence, timeline fixes. |
| 2026-11-04 | Second-tier formats: HTML, JSON, XLSX, PPTX, RTF; binary upload/export; source-preserving PPTX. |
| 2026-11-04 | Responsive UI density 1×–1.8×; button contrast fix; v1.0.0 release. |
| 2026-11-06 | EPUB 3 import/export with source-package patching, shared HTML/XHTML scanner, import preprocessing stage, CSV/RTF hardening, PDF out of scope; v1.0.5 release. |
