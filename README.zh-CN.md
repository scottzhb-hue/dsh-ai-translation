<p align="center">
  <img src="icon.svg" width="76" alt="dsh-ai-translation 图标" />
</p>

<h1 align="center">dsh-ai-translation</h1>

<p align="center">
  <strong>在 DeepSeek Harness 中完成计算机辅助翻译。</strong><br/>
  翻译记忆库 · 术语库 · 句段编辑器 · AI 翻译 · 文档标签页 · Office / 字幕 / 本地化格式<br/>
  <sub>基于 <a href="https://github.com/JoviLecca/dsh-CAIT">CAIT</a>（作者 Jovi Lecca）的分支，详见 <a href="#来源与致谢">来源与致谢</a>。</sub>
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="https://github.com/scottzhb-hue/dsh-ai-translation/releases"><img alt="release" src="https://img.shields.io/github/v/tag/scottzhb-hue/dsh-ai-translation.svg" /></a>
  <img alt="DSH 0.2.x" src="https://img.shields.io/badge/DSH-0.2.x-4d6bfe.svg" />
  <img alt="13 套测试" src="https://img.shields.io/badge/tests-13%20suites-brightgreen.svg" />
  <img alt="无需 API Key" src="https://img.shields.io/badge/API%20key-not%20required-6b7280.svg" />
</p>

<p align="center">
  <img src="docs/preview.svg" width="640" alt="AI辅助翻译工作台：左侧英文原文与右侧中文译文，中间是双向对照与 AI 建议标记" />
</p>

**AI辅助翻译**（侧边栏入口与面板标题都用这个名字；上游项目名为 CAIT）为 DSH Web UI 和 DSH 桌面端增加一个 CAT 翻译工作台。它从左侧栏入口打开，
工作台与二十一个 MCP 工具共用一个数据存储，覆盖从导入源文件到导出译文的完整流程。

> **已在 DSH `0.2.2-rc.1` 中验证。** AI辅助翻译使用 DSH 自己的模型路由和凭据，
> 不会要求用户填写 API Key。内部回退提供方仍叫 `mock`，界面显示为
> **术语替换（离线）**。

## 来源与致谢

本仓库是 **CAIT 的修改版（fork）**，不是原创项目：

- **上游项目**：CAIT（`dsh-cait`），作者 **Jovi Lecca**，仓库 <https://github.com/JoviLecca/dsh-CAIT>，Apache-2.0 许可。
- **本分支**：`@scottzhb-hue/dsh-ai-translation`，在上游 `1.1.8` 的基础上继续开发；[OPTIMIZATIONS.md](OPTIMIZATIONS.md) 按编号记录 71 个编号（01–71，另含 45b），每条标注来源——「上游基线」表示对 CAIT 原有能力的改动，其余为本分支新增。最重大的是**项目层**（多文件共享 brief 与 TM/术语库、项目级分析/报价/报告/交付/工时）、**交付与商务流程**（交付前检查、批量动作、报价单、译后编辑度量、本地端点），以及按任务场景重排的界面。
- **界面名称**：本分支在 DSH 里显示为「AI辅助翻译」（英 `AI Translation`、日 `AI翻訳`），侧边栏入口、工作台标题与界面提示语统一用这个名字；`CAIT` / `dsh-cait` 只作为上游项目名出现。
- **许可与署名**：仍为 Apache-2.0。[LICENSE](LICENSE) 原文保留，[NOTICE](NOTICE) 保留上游声明并补充本分支信息；任何再分发都必须保留这两份文件。
- **致谢**：本代码库的绝大部分来自上游——CAT 工作台、翻译记忆、术语库、多格式导入导出与 21 个 Agent 工具均为 Jovi Lecca 的设计与实现。感谢原作者把这样一个完整的工作台开源出来。上游 CAIT 的功能说明与完整更新记录不在本仓库维护，请访问上游仓库：<https://github.com/JoviLecca/dsh-CAIT>。


## 为什么选择 AI辅助翻译

上游 CAIT 提供的是一套可靠的 CAT 内核：翻译记忆、术语库、多格式导入导出、句段编辑器。本分支保留这套内核，并在它之上补了译员真正用来「交付与收钱」的那一层，同时修掉一批会让人用不下去的问题。

| | |
|---|---|
| **项目层（新增）** | 一个客户、一批文件、一份说明（brief）、一套术语库 = 一个项目：共享 brief 与 TM/术语库（文档可覆盖）、项目级分析 / 报价 / 报告 / 交付包、项目工时秒表、文档上下排序、「中转站」与跨项目「所有文档」总表。 |
| **交付与商务（新增）** | 交付前检查 + 一键 ZIP（目标稿、双语稿、术语表、质检、分析、批注、交付说明）、按状态与风险筛选的批量动作、按匹配档位计价的报价单、译后编辑保留率、本机 OpenAI 兼容的本地端点。 |
| **翻译内核改进** | 句段合并放开（Shift 可跨段落）、DOCX 同段拆分、`Aug.` / `St.` 等缩写不再断句、中英拼接不再硬插空格、选中即建术语、未确认译文自动暂存并在重开后恢复。 |
| **AI 与成本** | 新建后的 brief 引导、预翻译前的指令确认、把多轮对话整理成项目说明、跳过图像识别路由并透出真实错误、Token 用量与费用按官方价与峰谷统计。 |
| **界面按场景组织** | 打开即欢迎页（粘贴/导入/接着上次/继续工作）；「新建 / 导入」只出现在项目页；编辑器只留 用量 · 预翻译 · 查找替换 · 交付 · 更多；渲染异常有错误边界，库加载有超时与重试。 |
| **原生集成 DSH** | 真正的侧栏入口、主工作台、DSH 主题令牌，以及人和 Agent 共用的同一份数据。不是 iframe，也不是另一个独立应用。 |
| **可解释的翻译记忆** | 支持多个 TM 库、仅检索已挂载库、上下文 101%、精确/近似精确/高/中/低模糊等级，确认句段时自动写回。 |
| **真实格式覆盖** | TXT、Markdown、DOCX、EPUB、TMX、CSV、SRT/VTT、PO、XLIFF 1.2/2.0/SDLXLIFF、HTML、JSON、XLSX、PPTX、RTF。旧版 `.doc` / `.xls` / `.ppt` 会先借运行 DSH 那台机器上安装的 Microsoft Office 转成 OOXML 再导入（转换前强制关闭宏）。 |
| **面向 AI 助理** | 二十一个 MCP 工具共享当前文档和存储，AI 助理（或 Agent）可以与用户同时翻译。 |

## 快速开始

1. 安装后从左侧栏的 **AI辅助翻译** 入口打开。
2. 在欢迎页选择 **粘贴文本** 或 **导入文件**，拖入源文件或粘贴文本。
3. 设置源语言和目标语言。
4. 翻译当前句段；CAT 助手会显示翻译记忆库匹配、术语命中与 AI 翻译建议。
5. 点击 **确认并下一句**，句对会写入默认挂载的 TM。
6. 导出纯译文、双语对照，或保留源格式的文档。

编辑器中的输入只是草稿，保存在内存里。确认句段（或执行明确的结构性修改）时
才会写入快照。打开的工作台每两秒轮询一次 Host revision，因此 AI 助理或 Agent 触发的修改
无需手动刷新即可出现。

## 功能

以下「翻译记忆库 / 术语库 / 库视图 / 对齐 / 工作台 / 预处理 / AI 翻译」等 CAT 能力继承自上游 CAIT 1.1.8；本插件在其上补齐了项目层、交付与商务流程、AI 工作区与界面重排。上游的功能说明与完整更新记录见 <https://github.com/JoviLecca/dsh-CAIT>。

### 本插件最近的几个版本

#### 1.2.60 修复：兼容 DSH 0.3.0（工作台打不开）

- DSH 0.3.0 移除了旧的 `connection.requestRejection` 接口，插件服务端所有接口因此报错，工作台显示「加载工作台失败：AI 辅助翻译服务发生内部错误。」。现在旧版 DSH 沿用原来的同源检查，0.3.0 起改用 DSH Web 服务自带的鉴权；翻译数据与界面功能不受影响。

#### 1.2.59 修复：预翻译排队、项目报告命名与宽表导入

- 预翻译：点「停止」后立刻再点「继续」不再被吞掉——上一轮请求收尾后会自动重新开始，进度从头计。
- 项目级报告文件名改为统一规则「项目名-文档名-报告-日期.csv」，不再是「项目名.report.csv」。
- XLSX 导入：没有 source/target 表头的宽表（检验标准、台账之类）逐格导入，不再只读前两列；两列表格行为不变。

#### 1.2.55–1.2.58 改动：批量操作、撤销导入、CAT 栏收起与改原文

这一批把 1.2.55 到 1.2.58 四次改动合并发布（此前只打包安装、没有单独发版）。

- 批量操作：项目详情、中转站、所有文档三处可逐行勾选，批量移动 / 定稿 / 报告 / 导出 / 删除；报告合并一份，导出打包一个 zip。
- 撤销本次导入：首屏与项目页都有入口，只删本次新建、尚未归属的文档，有译文的跳过并提示。
- 行内操作收敛为 改名 / 排序 / 定稿 / ⋯：排序含置顶置底，⋯ 里的移动与导出是二级菜单。
- CAT 助手可整列收起成窄条，点窄条入口直接展开并切到对应标签。
- CSV 统一带 UTF-8 BOM，中文 Windows 的 Excel 不再乱码；报告、定稿、导出包按「项目名-首篇名等N篇-动词-日期」命名。
- 导入与归属按语言族判断语言对（en ≡ en-GB ≡ en-US）；编辑器可修改原文，锁定段禁止，已确认退回「已译待确认」并迁移记忆库条目。
- 服务端脚本有改动，升级后需完全退出 DSH 再重开。

#### 1.2.54 改动：判重规则细化、语言下拉清理与查重

- **判重更精确**：同一篇原文翻成英式英语与美式英语，现在可以各存一篇；语言对完全相同、或只是源语言变体不同（en / en-GB / en-US）而目标语言相同的，仍然默认拦下，确认后可强制导入。
- **语言下拉不再出现「通用」项**：英语、法语、葡萄牙语、西班牙语只列地区变体；日语、韩语、德语、俄语、阿拉伯语、意大利语保留基础码；老数据里的基础码作为当前值仍会显示。
- **同名导入确认框**：写明已存在那篇所在的项目，并说明副本与它各自独立、之后译文不会合并。
- **「所有文档」页新增「查重」**：按「同原文 + 同目标语言」列出重复文档组，只列不合并。

#### 1.2.53 改动：中转站、格式标签与全库判重

- 原「未分类」改名为「中转站」（英文 Transit、日文 中継所）；默认名一并迁移，自己改过的名字不动。
- 文档列表在名称后显示格式标签，同名文档补一个小圆点。
- 判重覆盖全库，只看「原文文本 + 目标语言族」，源语言变体不再造成重复导入。
- 项目内导入完成后停在项目页，不再自动跳进编辑器。

#### 1.2.52 修复：中转站的删除与刷新

- 从项目把文档移到中转站，不再误报「删除没有生效，请刷新页面后重试」：现在「移到中转站」只核对归属是否变成中转站，只有彻底删除才核对文档是否还在。
- 删除或移出文档后，项目列表的篇数与当前项目详情页的文档表会一起刷新，中转站也会刷新（不再硬编码跳过伪项目）。
- 中转站的删除弹窗不再提供「移到中转站」，只保留「彻底删除」。
#### 1.2.51 修复：语言对按语言族判定、中转站可改语言对

- 语言对比较改成按语言族：`en` / `en-GB` / `en-US` 视为同族，可以互进项目；`zh-CN` 与 `zh-TW` 仍分族；方向相反照样拦。
- 中转站文档可以在编辑器头部的语言标签上改语言对；项目内的文档仍由项目决定，改的时候会提示先移回中转站。
- 语言下拉重新提供基础语言码，并加「通用」前缀（`通用英语 · en`），选过 `en-US` 也能切回 `en`。
- 移动被语言对拦下时改成需要确认的弹窗，写明文档名、两边语言对与目标项目名；文档行移动、项目内勾选移入、AI 门禁三处一致。
- 欢迎页选好的语言对会预填进导入弹窗。
- 修：同名同内容导入的确认框被忙碌状态锁死；从项目页删除文档后列表不刷新；英文与日文界面里那条中转站说明还是中文原文。
#### 1.2.48 修复：项目语言对回补、文档列对齐

- 项目语言对不再在重启后丢失：读取项目时保留该字段，旧项目在加载时按项目内第一篇文档自动补回。
- 项目详情：文档名单元格恢复垂直居中，名字换行时各行不再上下错位。
- 所有文档表：补上漏掉的序号列宽度（更新时间列不再被撑宽、操作列不再竖排），字数列改为按原文实际计算，不再恒为 0。
#### 1.2.47 改动：不译段、表格序号与搜索、导入清单

- 混排文档：原文与目标语相同的句段标出「同目标语」，译文框上方给出提示，可一键「不译（复制原文）」；批量里新增「与目标语相同」筛选与同一动作；确认这类句段不再写入记忆库。
- 两处文档表：项目详情表新增序号列与「按文档名搜索」；所有文档表新增序号列；表格换行、行尾按钮顺序统一、删除按钮改为描边淡红底。
- HTML / MHTML 导入：文档名取页面标题，正文第一段也保留标题。
- 欢迎页拖入文件改为先进导入弹窗（逐篇清单、就地改名、源语言识别）。
- 归属弹窗按语言对把不符的项目置灰。

#### 1.2.46 修复：语言对门禁、项目批次、旧格式导入与文档 id 失效

- 单篇移入项目也要过语言对校验；项目内导入/新建文档时语言对只读。
- 项目「批次」保存后不再丢失，项目头部显示批次。
- .doc / .xls / .ppt 导入不再报「文件内容为空。」。
- 批量导入只保留第一篇标签；归属失败不再切换界面；文档 id 失效时提示「这篇文档已不存在」。

#### 1.2.45 修复：移入项目时提前标出语言对不符

- 项目选择列表每行显示该项目的语言对（如 `en → zh-CN`）。
- 所选文档语言对与项目不一致时，项目直接变灰并标注「语言对不同，不能加入」，不用提交后才看到错误。
- 未设定语言对的项目不受影响，仍可接收任何文档。
- 语言对锁死规则本身（创建后不可改、项目内导入强制沿用、混合方向不能同项目）在前一版已生效，本版只补界面提示与回归测试。
#### 1.2.44 改动：导入前清单、逐篇改名与源语言识别

- 选好文件后先列出清单：可取消勾选跳过、就地改名（默认保留扩展名的原名）；多篇时不再共用一个「文档名称」框。
- 自动识别源语言（中日韩/俄/阿拉伯等脚本 + 拉丁虚词投票）并预选，把握不大时标注；在项目内导入时若与项目源语言不一致会逐行提醒。
- 判重只看内容指纹：同一份原文换个名字不会再被当成新文档。

#### 1.2.43 改动：预翻译面板与正文提取（含 1.2.42）

- 预翻译搬进 CAT 助手：点「预翻译」标签在面板内展开，四个数字（总句段 / 已确认 / 已预译 / 待译）、进度条与停止都在面板里；停止后停在同一页，显示本次已翻多少段、还剩多少段，并给「继续预翻译」；已翻的译文本来就已经保存。
- 导入 HTML / MHTML 只取正文：导航、页脚、相关阅读不再进句段；正文容器虽短但占整页一半以上（MHTML 内层页常见）也采信；认不出正文时回退整页并提示「未能识别正文区域」。
- 项目详情页补回「报价设置」（币种、计量单位、单价、最低收费、五档系数）；导出的报价单改中文表头并带 BOM。
- 两个文档表的行操作统一为「排序 / 移动 / 定稿 / 报告 / 导出 / 改名 / 删除」，删除按钮描边加淡红底更醒目；长标题换行不再挤压相邻列。

#### 1.2.41 改动：定稿打包、整项目报价、文档删除与 MHTML 导入

- 定稿：客户 / 批次从项目设置带出；勾「同时导出双语对照」时，目标译文与双语文件打成一个 zip。
- 报价：面板新增「整项目报价」；CSV 文件名改为「项目名」或「首篇名等 N 篇 + 报价单」；字数与字符数分列。
- 删除文档：项目详情行尾可选「移到中转站 / 彻底删除」，「所有文档」页只给彻底删除。
- 支持导入 MHTML（.mhtml / .mht），只取网页可见文字。

#### 1.2.40 改动：语言名、单标签条、改名回显与导入修正

- 中文变体改用「简体中文 / 繁體中文（台灣）/ 繁體中文（香港）」。
- 标签条只显示当前文档，其余收进「其余 N 个」下拉。
- 改名后即时回显；导入判重改为「同名且同内容」才提示（默认仍然导入）；HTML 导入只取可见文字；中转站恢复预翻译 / 查找替换 / 批量；长文件名换行；设置页选本地端点时隐藏多余的路由块。

#### 1.2.39 改动：预翻译 / 查找替换 / 批量移入 CAT 助手

- 文档右侧「CAT 助手」标签行最前面新增预翻译、查找替换与批量三个入口，排在翻译记忆库之前。查找替换带 ↗ 标记，点击仍打开原弹窗；预翻译点击即开始，进行中工具栏仍显示进度与取消。
- 文档视图工具栏只剩 AI 控制台、用量、返回与设置。

#### 1.2.38 新增：逐篇定稿、按篇报价与项目批次

- 项目详情文档行新增「定稿」：按原文格式生成目标译文（字幕仍是字幕、表格仍是表格），可选双语对照（目前仅 DOCX / XLSX）。
- 「交付与工时」上方新增报价面板：整项目或勾选若干篇计算，逐篇小计与合计，结果可导出 CSV；项目设置新增「批次」。
- 工具栏移除「交付」与「更多」，批量、报价、导出都有了新位置。

#### 1.2.37 改动：项目详情表格整理

- 报告列并入行尾操作列，一个「报告」按钮打开格式弹窗；去掉「打开」按钮，改名移到文档名后面。
- 上移 / 下移收进「排序」菜单，导出进操作列，单元格自动换行不再被截断。

#### 1.2.36 新增：「已打开文档」常驻入口

- 顶栏在非文档视图（项目、库、对齐、首页）里显示「已打开 N」按钮，位置正好是文档视图标签条所在的地方。点开可看到已打开文档的名称与进度，点一行直接跳回那篇文档，点右侧 × 不离开当前页面就能关掉它；一篇都没打开时不显示。

#### 1.2.35 新增与改动（含 1.2.34）

- 预设弹窗默认全折叠：归纳区、字段区和六张字段卡一打开都收起，只显示字段名和一行摘要。
- 学科背景 / 目标读者 / 译文风格改成可滚动多行框，长内容不再被右边截断。
- 冲突按钮改为「保留现有 / 采用文件 / 两者合并」，提示逐条说明结果；每行有「差异」、标题有「查看全部差异」，按句列出「只在现有 / 只在文件」并给两栏全文；两边一样的字段不再列出。
- 预设文件模板（DOCX / XLSX）左列改用界面的新字段名并保留英文，旧字段名仍可导入。

#### 1.2.33 新增与改动

- **翻译预设字段改为六张独立折叠卡**：学科背景 / 目标读者 / 译文风格 / 翻译细则 / 不译说明 / 风格样例，上下排列、各自可折叠并显示摘要，整体收进「翻译预设字段」大折叠卡。
- 字段与归纳区改名（领域→学科背景等），中转站说明改为「当前已支持 / 当前不支持」两行。

#### 1.2.32 小修：项目名、门禁列表与中转站说明

- 新建项目不再显示成 `[object Object]`。
- 「移至」弹窗先加载项目列表，不再误报「还没有其它项目」。
- 语言下拉在有地区变体时只显示具体变体（旧文档的 `en` 仍正常显示）。
- 中转站详情页说明收到标题卡：支持与暂不支持各一行。


#### 1.2.31 补写记忆库与预设整理

- 把文档移入项目后，可把「已确认」译文补写进项目默认写库；写入前会说明记忆库是共享的，写入后 10 秒内可撤销。
- 项目没有默认写库时会明确提示将写入全局记忆库，并再确认一次。
- 预设弹窗的六个字段收进可折叠的标题条，并新增「清空预设」（二次确认）。




### 翻译记忆

- 支持多个 TM 库，每个库有 id、名称、挂载状态和默认写入库。
- **上下文匹配（ICE）为 101%。** 每次确认都会记录前后两句源文；之后相邻句相同的
  句段得 101%，等级为 `context`；文本相同但相邻句不同仍为 100%。每个 key 最多保留
  8 条上下文变体，并且始终保留无上下文的那一条。
- 支持精确、近似精确和三个模糊等级：
  - `near_exact` 使用忽略数字、标点和空白后的 key 比较，不依赖分数阈值。
  - `high_fuzzy` 为 `>= 0.85`，`medium_fuzzy` 为 `0.75–0.85`，
    `low_fuzzy` 低于 `0.75`（高于可配置下限，默认 `0.70`）。
- 模糊评分是词法级的：72% 字符二元组 Dice + 28% token Jaccard。
  拉丁文本按单词切分，CJK 文本按单字切分；不做词干、同义词或语义匹配。
- 检索只查已挂载的库。`cat_submit_translation` 支持可选 `targetTmId`；
  未挂载的目标库会以 `TM_NOT_MOUNTED` 拒绝写入。
- `bootstrap().tm.entries` 是已挂载条目的 40 条预览；
  `bootstrap().tm.count` 是已挂载数量，`bootstrap().tm.total` 是所有库的总数。
  完整数据请使用 `cat_lookup_tm` 或库视图。
- 支持 TMX 1.4 `<tu>/<tuv>/<seg>` 导入/导出。TMX 内联占位符会扁平化为
  纯文本，并给出明确警告。上下文以 `<prop type="x-context">` 往返，所以 CAIT
  自己导出的文件再导入后仍保留 101% 匹配。

### 术语库

- 支持多个术语库，每个库有挂载状态和默认写入库。
- 源文行内高亮，点击术语 chip 即可插入。
- 支持 CSV/TSV 导入、术语备注、源语言过滤，以及工作台和
  `cat_lookup_glossary` 都遵循的 `caseSensitive` 标记。
- 语言代码会规范化（`EN` → `en`，`ZH_cn` → `zh-CN`）。
- 任何库（无论是否挂载）里的条目都能编辑或删除；挂载状态只决定工作台搜索
  和写入哪些库。
- **术语提取**：术语库工具栏的「从文档提取术语」会列出候选词，带出现次数、
  翻译记忆库里已有的译法和「已有」标记。统计负责找候选并排序（拉丁 n-gram；
  中日韩重复子串用左右邻接熵过滤），模型只判断一份短名单——这正是模型擅长
  的部分。

### 库页面

顶栏的「项目 / 库 / 对齐」在三个工作区之间切换，库视图不需要打开文档。

- TM 一张表、术语一张表，支持分页（20/50/100/200，会记住）、语言筛选，以及
  可限定在任意若干库内的搜索。
- 右侧边栏直接编辑选中的条目、新增条目，并在有未保存改动时提示。
- TM 导出 **TMX**；术语库导出 **TBX**、**CSV** 或 **JSON**。导入与清空仍在同一
  个工具栏里。
- CAT 助手的库按钮会把当前搜索词一起带进库视图，在助手栏里查到的东西
  可以接着在完整列表里看。

### 对齐

顶栏的「对齐」视图用两份成品文件建翻译记忆库：源文一份、
译文一份，可以是完全不同的语言，格式任选。

- 跨语言打分：共享锚点（数字、`{0}` 占位符、URL、首字母大写的名字）、按语言
  归一化的长度比例、段落结构。刻意不用字面相似度，因为它比不了两种语言。
- 分块动态规划可以配对 1:1、1:0、0:1、2:1、1:2；每行分高置信 / 待确认 / 可疑
  三档，只有高置信默认勾选。
- 写入前每行都能与下一行合并、按换行拆开或删除；目标库在工具栏里选，完全
  相同的条目会被跳过而不是重复写入。

### 工作台

- 按段落/句子切分，并逐句编辑译文。
- 句段三态：**待译** → **已译待确认** → **已确认**，同时记录每句译文的来源
  （`tm` 翻译记忆库、`mt` AI 翻译、`agent` AI 助理、`manual` 手动）。句段栏可按状态筛选，搜索覆盖原文、
  译文和建议。
- **句段分页**：句段栏按 20/50/100/200 的页大小分页，并有一个输入框可直接
  跳到某个编号。如果目标句段被当前筛选隐藏，跳转时会先清空筛选。
- **预翻译** 用翻译记忆库精确命中加 AI 翻译把整篇铺底：按小块推进，显示
  `已完成/总数`，可在块与块之间停止；已确认或已有译文的句段永远不会被覆盖。
- **上下排列的审校区**：原文、AI 翻译 / AI 助理基线、可编辑译文从上到下依次排列，
  每一块都占满面板宽度。**全部确认** 在一次确认弹窗后接受所有已译待确认句段。
- 支持保存草稿、确认并下一句、上一句/下一句导航和进度。当前句段与草稿会
  防抖落盘，重启后能回到原位。
- **重复句段自动同步**：确认一句后，本文档里其它相同原文的未确认句段会填上
  同一译文（来源 `auto`），编辑草稿也会同步；「铺满重复句段」可一次性处理整篇。
  已确认的句段永远不动。
- 句段栏里的 QA 提醒与导出前的汇总：占位符/标签缺失、数字不一致、
  术语未使用、空译文、译文仍是原文、同一原文多种译法。只提醒，不阻挡导出，
  也不写盘。
- 文档标签页；关闭标签页不会删除文档，可从项目详情或欢迎页「继续工作」重新打开。
- **设置 → 界面** 提供界面语言切换：跟随 DSH 语言（默认）、简体中文、English、
  日本語。工作台与侧栏名称立即生效，且只改 CAIT 界面，不会改动文档的源语言或
  目标语言。
- 下拉框旁的垃圾桶按钮可删除一个或全部已关闭文档；删除是永久性的，
  不会影响 TM、术语库或其他文档。
- 同格式、同内容的再次导入会复用已有文档，而不是新建重复文档。
  指纹覆盖语言、源文、格式和交换元数据。
- 响应式密度：工作台测量自身 DSH 面板，并应用经过衰减的 1×–1.45× `--cait-u`
  缩放系数。1600×900 面板约为 1.17×，最大化的 4K 面板停在 1.45×：
  大窗口贴近 DSH 自带界面，不再比宿主明显放大。
- 工作台跟随 DSH 的亮/暗主题，包括原生控件（`color-scheme`），
  下拉框、复选框和滚动条都与面板一致。

### 预处理

导入的源文在切句之前会经过预处理阶段：

- 折叠重复空格与制表符、去掉行首缩进、合并连续空行。
- 移除零宽字符和多余的控制字符。
- 占位符 token（`{1}`、`{2}`…）、标点、大小写和段落顺序保持不变，
  因此 XLIFF/HTML/EPUB 的内联标记仍可正确往返。
- 三个步骤可在 **设置 → 预处理** 中分别开关，并随其他设置一起持久化。
  它们作用于新导入和 `createDocument` 调用，不会改写已有文档。

### AI 翻译

**AI 控制台**（`Ctrl+Shift+A`，工具栏「用量」左侧）把 AI 翻译、AI 审校与 AI 助理的路由、开关、上下文和注入收在一处。弹窗有「本项目 / 全局默认」两个作用域：项目只存改过的键，其余跟随全局。上下文默认「AI 重译」前 3 后 0、「AI 审校」前 3 后 1、「AI 助理」0/0，前后合计上限 8 句，每条 600 字。目标稿仍属「中转站」时，预翻译、AI 重译、审校、AI 助理与控制台会先要求归属到项目，移动成功后自动继续原动作。

AI辅助翻译不持有 endpoint 或 key，选择器完全来自 DSH：

- `ctx.llm.listProviders()` 提供已注册的提供方路由。
- 可用时通过 `ctx.loader.entries()` 查询 `config.providers`。
- `ctx.llm.listModels(provider)` 提供模型 id；AI辅助翻译默认选择第一个模型。
- `ctx.llm.stream({ provider, model, messages, temperature, purpose: 'cait-mt' })`
  执行调用；CAIT 只拼接 `text-delta` chunk。

如果没有可用路由、所选路由消失或没有模型，AI辅助翻译会回退到离线术语替换，
并在 UI 和 `cat_suggest_mt` 结果中明确说明。流式调用失败时，Host 日志记录
provider/model/code/status，客户端只会收到 `MT_PROVIDER_FAILED`。

## 支持的格式

| 格式 | 导入 | 导出 | 说明 |
| --- | :---: | :---: | --- |
| TXT / Markdown | ✅ | ✅ | 按段落和句子切分 |
| CSV | ✅ | ✅ | 自动识别逗号、分号、制表符或竖线分隔；可通过表头名称或从 1 开始的列号指定源/目标列；现有双语导出 |
| DOCX | ✅ | ✅ | 正文段落；导入时排除表格块。导出会修改原包，保留样式、编号、图片、页眉、表格和版式。 |
| EPUB | ✅ | ✅ | 按 EPUB 3 spine 顺序读取 XHTML 文本块，内联标记保留为 token 并回写到保留的源包。不支持 DRM、固定版式和脚本化 EPUB。 |
| TMX 1.4 | ✅ | ✅ | 常见 `<tu>/<tuv>/<seg>` 子集；内联标记扁平化并警告；上下文用 `<prop type="x-context">` 往返 |
| SRT / WebVTT | ✅ | ✅ | 一个字幕 cue 对应一个句段；保留时间轴/设置/标识；保留语义标签；非法时间范围会拒绝 |
| PO | ✅ | ✅ | 支持上下文、复数形式、译者注释和废弃 `#~` 条目 |
| XLIFF 1.2 | ✅ | ✅ | 内联标签转换为 `{n}` token；缺少 token 时阻止确认 |
| XLIFF 2.0 | ✅ | ✅ | 基础 `<unit><segment><source>/<target>` 子集 |
| SDLXLIFF | ✅ | ✅ | 走基础 XLIFF 1.2 路径；SDL 专有扩展不会完整往返 |
| HTML | ✅ | ✅ | 保留文本块与内联标签；不重建文档级 CSS/版式 |
| JSON | ✅ | ✅ | 字符串路径子集；通过模板保留对象/数组结构；key 和数字不翻译 |
| XLSX | ✅ | ✅ | 全部工作表；识别源/目标列或表头；保留源文件时按单元格回写，样式、合并区域和其他工作表不丢；公式单元格跳过 |
| PPTX | ✅ | ✅* | 保留源格式导出；需要导入时保留的 `.pptx` 包。仅正文；备注/图表/SmartArt 不导入。 |
| RTF | ✅ | ✅ | 基础段落、`\uN`、`\'hh`、控制字；不往返原始样式 |

\* 如果保留的源包不存在，PPTX 导出会以 `PPTX_SOURCE_REQUIRED` 失败，
而不是静默生成一个没有格式的演示文稿。

交换元数据（字幕时间轴、PO 上下文/复数/注释、XLIFF id 和内联 token 映射、
JSON 路径/模板、XLSX 行号、PPTX 幻灯片/段落位置、EPUB spine href 和块序号）
会保存在文档/句段上，并随快照持久化。

### 不支持 PDF

CAIT 不导入 PDF，后续版本也不会加入 PDF 支持。PDF 是固定版式的打印格式，
没有逻辑段落、阅读顺序或内联标记；从中提取的文本会散落在绘图指令之间，
丢失标题、表格和内联强调，切出的句段对翻译记忆和 MT 都是很差的输入——
也就是说，PDF 极其不适合 AI 相关工作。

如果需要翻译 PDF 内容，请先转换成支持的格式，例如：

```sh
pandoc input.pdf -t docx -o output.docx   # 或 -t html、-t markdown
```

也可以使用 Adobe Acrobat 的 **导出为 Word/HTML**、LibreOffice，或其他能生成
DOCX、HTML、EPUB 或纯文本的工具。扫描版 PDF 在转换前还需要 OCR；
CAIT 没有图片 OCR 阶段。

## 安装

CAIT 以 DSH bundle 的形式安装；发布的 npm 包名为 `@scottzhb-hue/dsh-ai-translation`，插件本身在左侧栏显示为
**AI辅助翻译**。`desktop` 配置档由应用的 plugin manager 管理，请通过它安装，不要手写配置档的
`package.json`。

> `plugin_manager …` 是 DSH 的**工具调用**（在对话里让代理执行，或在应用的插件管理器界面里填同样的 spec），不是 PowerShell / shell 命令。

### 从 npm 安装

在 DSH 桌面端（或任何带有 `plugin_manager` 工具的配置档）中：

GitHub Packages 需要在 `.npmrc` 里配置 `@scottzhb-hue:registry=https://npm.pkg.github.com`，并配一个具备 `read:packages` 权限的令牌；从本仓库直装（下面的 `github:` 方式）不需要 registry 鉴权。

```text
plugin_manager install_bundle target: @scottzhb-hue/dsh-ai-translation
```

需要固定版本时写 `@scottzhb-hue/dsh-ai-translation@1.1.1`，需要最新版时写 `@scottzhb-hue/dsh-ai-translation@latest`。管理器会解析 registry
上的包、应用 bundle patch 并激活插件，不需要手工在配置档里加行。

一次性配置 registry（PowerShell），跑完上面的命令才可用：

```powershell
# 把 GitHub Packages 登记到用户级 .npmrc（令牌需要 read:packages 权限）
$secure = Read-Host "GitHub token (read:packages)" -AsSecureString
$token  = [Runtime.InteropServices.Marshal]::PtrToStringBSTR(
            [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
$npmrc  = Join-Path $env:USERPROFILE ".npmrc"
Add-Content -LiteralPath $npmrc -Value "@scottzhb-hue:registry=https://npm.pkg.github.com"
Add-Content -LiteralPath $npmrc -Value "//npm.pkg.github.com/:_authToken=$token"

npm.cmd view "@scottzhb-hue/dsh-ai-translation" version --registry=https://npm.pkg.github.com
```

`npm view` 能打印出版本后，回到 DSH 执行上面那条 `plugin_manager install_bundle …`。令牌等同于密码：
只放在 `.npmrc` 里，并设置过期时间。

使用 CLI 管理的配置档：

```sh
dsh plugin --profile web add @scottzhb-hue/dsh-ai-translation
```

将 `web` 替换为你的配置档名称。如果 Host 需要重启，请重启 `dsh web`。

### 从本仓库安装

GitHub：

```text
plugin_manager install_bundle target: github:scottzhb-hue/dsh-ai-translation
```

本地目录：

```text
plugin_manager install_bundle target: /absolute/path/to/dsh-ai-translation
```

然后重新加载 DSH。左侧栏会出现 **AI辅助翻译** 入口。

### 从源码安装

```sh
git clone <this-repository> dsh-ai-translation
cd dsh-ai-translation
npm run build:client
```

本地 `--patch` 覆盖层可以添加一行指向当前目录：

```yaml
# _dev/cait.patch.yml
- insert:
    - id: cait-dev
      name: 'C:\absolute\path\to\dsh-ai-translation'
```

```powershell
dsh web --patch C:\absolute\path\to\dsh-ai-translation\_dev\cait.patch.yml
```

`--patch` 是启动器选项；放在应用名（`web`）之后、应用自身参数之前。
覆盖层和配置档中已安装的 bundle 二选一，不要同时使用。

## 配置

| 选项 | 默认值 | 含义 |
| --- | --- | --- |
| `dataDir` | `""` | `store.json` 和 `sources/` 的目录。为空时使用 `$DSH_HOME/cait`。支持绝对路径、相对路径和 `~/...`。 |

```yaml
- id: dsh-ai-translation
  name: "@scottzhb-hue/dsh-ai-translation"
  config:
    dataDir: 'D:\CAT\cait-data'
```

快照保存文档、打开的标签页、TM、术语库、库、挂载关系和非敏感设置。
导入的 DOCX/PPTX/EPUB 源包放在 `sources/` 下。

界面内的**设置**保存在快照里，而不是上面的 YAML：源语言/目标语言、模糊阈值、
TM 返回条数、AI 翻译路由/模型/温度，以及界面语言（`uiLang`：`auto` | `zh` | `en` |
`ja`，默认 `auto` 即跟随 DSH 语言）。

句段确认使用严格写入：如果快照无法写入，确认会以 `PERSISTENCE_FAILED`（503）
失败，并回滚内存中的确认。其他结构性修改采用尽力写入，并通过工作台横幅显示
`bootstrap().storage.error`。

如果快照损坏或版本未知，AI辅助翻译会记录警告，将其移动到
`store.json.corrupt-<timestamp>`，然后以空状态启动，而不是让插件激活失败。
版本 1、2 快照会迁移到版本 3，并创建默认 TM 和术语库；版本 2 里「有译文但未
确认」的草稿会变成 `translated`，来源记为 `manual`。

## MCP 工具

二十一个工具供 AI 助理与 DSH Agent 调用，与界面共用 `CatStore`。

| 工具 | 用途 |
| --- | --- |
| `cat_get_segment` | 获取当前句段及 TM 匹配、术语命中 |
| `cat_submit_translation` | 确认译文，写入已挂载 TM（可选 `targetTmId`），前进到下一句 |
| `cat_lookup_tm` | 在已挂载库中按等级检索 TM |
| `cat_lookup_glossary` | 查询已挂载术语库；遵循 `caseSensitive` |
| `cat_list_documents` | 列出文档和进度 |
| `cat_switch_document` | 选择活动文档 |
| `cat_suggest_mt` | 通过所选 DSH 路由调用 AI 翻译，或使用明确的离线回退 |
| `cat_pre_translate` | 用翻译记忆库 + AI 翻译填一块，跳过已确认/已有译文的句段，返回 `next` |
| `cat_get_segments` | 取一段有界句段窗口，含状态、来源和建议 |
| `cat_confirm_segments` | 确认索引列表、一段窗口，或全部已译待确认句段 |
| `cat_propose_translation` | 只留下建议和理由，不动已确认的译文 |
| `cat_align` | 对齐两段文本，报告高置信 / 待确认 / 可疑的配对 |
| `cat_consistency_report` | 按原文分组列出译文不一致的句段 |
| `cat_term_candidates` | 术语候选短名单：频次、例句、翻译记忆库里已有的译法 |
| `cat_add_terms` | 一次性把选中的术语写进术语库 |
| `cat_review` | 请求模型给出结构化审校建议；不会直接写文档 |

因此 AI 助理（或 Agent）可以完全不点界面就把整篇铺底：反复调用 `cat_pre_translate`
（`from: next`）直到 `next` 为 `null`，用 `cat_get_segments` 查看，再用
`cat_confirm_segments` 批量接受。做术语时读 `cat_term_candidates`，判断这份
短名单，再用 `cat_add_terms` 写入。

工作台和工具共用一个 `CatStore`，因此 AI 助理可以翻译用户当前打开的同一份文档。

## 架构

```mermaid
flowchart LR
  UI["DSH Web UI<br/>(侧栏 + 工作台)"] --> Client["client.js<br/>生成的 Web bundle"]
  Client --> API["/cait/api/rpc<br/>同源 JSON"]
  Tools["21 个 MCP 工具"] --> Store["CatStore"]
  API --> Store
  Store --> Snapshot[("store.json<br/>+ sources/")]
```

- **Host**（`index.js`、`lib/`）负责存储、持久化、导入/导出、工具和私有 API。
- **Client**（`client/`）是通过 DSH 模块加载器加载的普通 React，渲染到
  `sidebar.panellist` 和 `main`。样式只使用 `--dsw-alias-*` 令牌。
- `client.js` 是生成文件；请修改 `client/*.js`，然后运行 `npm run build:client`。

<details>
<summary><strong>项目结构</strong></summary>

```text
cait/
├─ index.js                 # Host 端：存储 + 工具 + 私有 API
├─ client.js                # 生成的 Web bundle（不要手改）
├─ client/                  # Client 端源码
│  ├─ index.js              # slot 与 locale 装配
│  ├─ helpers.js            # 纯函数，不 import 其他模块
│  ├─ rpc.js                # fetch 封装与传输层错误
│  ├─ errors.js             # 错误码 → 文案
│  ├─ react.js              # 唯一 import React 的模块
│  ├─ styles.js             # CSS + px→var(--cait-u) 缩放
│  ├─ locales.js            # ZH/EN/JA 字典（各 1031 键）
│  ├─ components/           # 一个界面区域一个模块
│  └─ workbench/            # controller.js（状态）+ workbench.js（视图）
├─ lib/                     # Host 模块；文件地图见 OPTIMIZATIONS.md 附录 B
│  ├─ store.js              # CatStore 门面，装配 store-mixins.js
│  ├─ store-mixins.js       # store 模块的唯一注册表
│  ├─ api.js                # 私有 RPC + 唯一的写操作清单
│  ├─ tools.js              # 21 个 MCP 工具
│  └─ …                     # 文档、句段、库、格式、持久化
├─ scripts/                 # 构建、契约检查、测试 runner、基准
├─ locale/{en,zh,ja}.json   # 只放包元数据字符串
├─ docs/                    # 市场详情（DETAIL.zh / DETAIL / DETAIL.ja）
└─ _dev/                    # 测试套件 + fixture
```

每个模块的职责、依赖方向，以及「新增 store 方法 / RPC handler / 格式 / 错误码」
的规则见 [OPTIMIZATIONS.md](OPTIMIZATIONS.md) 的附录 B 与各章「实现」小节。
这里只留一个短草图，避免它再次过期。

</details>

## 开发

需要 Node.js 22+ 和 DSH `0.2.x`。已在 DSH `0.2.2-rc.1`、Node `26.7.0` 中测试。

```sh
npm install               # 只需一次
npm run build:client      # 从 client/ 重新生成 client.js
npm test                  # 跑 _dev/ 下 13 个套件
npm run check:publish     # CI 用的产物校验（包内全部 JS 模块按 ESM 解析）
```

契约检查：

| 步骤 | 证明什么 |
| --- | --- |
| `check:locales` | ZH/EN/JA 键集相同（1031 个），`{占位符}` 相同，且默认严格模式拒绝死键 |
| `check:errors` | `lib/` 里抛出的每个错误码都能查到文案 |
| `check:store` | 每个 store mixin 都已登记，且没有重名覆盖 |
| `check:formats` | 每个导出格式、每种导入扩展名都接通并在界面上可选 |
| `check:shared` | 客户端与服务端的共享常量一致 |
| `check:tokens` | `client/` 里引用的 `--dsw-*` 令牌都在 DSH 快照内（`--refresh` 可刷新快照） |
| `check:api` | 每个 RPC handler 在 store 上存在，客户端调用的方法也都存在 |
| `check:client` | 磁盘上的 `client.js` 与 `client/` 构建结果一致 |
| `check:undef` | 源码里没有未定义标识符（ESM 语法 + 运行时符号表） |
| `test` | `_dev/` 的 13 个套件，逐个进程运行 |

CI（`.github/workflows/publish-github-packages.yml`）在推送 `v*` tag 时只跑
`check:publish`：它用 `--experimental-vm-modules` 把包内全部 JS 模块逐个按 ESM
解析，确认产物可加载，不跑界面测试。

`npm run bench` 用来测量规模路径（默认 `--segments 20000 --tm 10000`）；
改动与这些数字相关的东西之前先跑一遍。

导入/导出 fixture 为 `_dev/sample.docx`、`_dev/sample-table.docx` 和
`_dev/sample-format.docx`；可用对应的 `python _dev/make-*.py` 脚本重新生成。

### 发布

发布分两步，都由本仓库的脚本完成：

1. **打 tag 并推送**（`v` + `package.json` 的版本号）。推送 tag 会触发
   `.github/workflows/publish-github-packages.yml`，它先跑 `check:publish`，
   再把同版本发布到 GitHub Packages（`@scottzhb-hue` scope）。工作流是幂等的：
   若该版本已存在，发布步骤会跳过而不是报错。
2. **建 Release 并上传安装包**。Release 资产名固定为 `dsh-ai-translation.tgz`，
   digest 由市场用来校验。资产由 `npm pack` 生成，`package.json` 的
   `prepublishOnly` 会先重建 `client.js` 并跑 `check:publish`，因此发布出去的
   既不会是过期 bundle，也不会带着失败的契约检查。

市场安装读的是 Release 资产，不读 npm 包；两者的版本与内容应始终一致。

## 安全模型

- Host API 挂载在 `/cait/api`，通过 `ctx.connection.requestRejection`
  限制为同源/受信任请求。
- RPC 请求体为 JSON，上限 32 MB；超过时返回 `413 BODY_TOO_LARGE`。
- `clearTM` / `clearGlossary` 除了浏览器信任检查外，还要求
  `params.confirm === true`；UI 会在发送前询问。
- CAIT 从不接收、存储或返回 API Key。DSH 凭据保留在所选提供方适配器内部。
- 持久化使用单个快照，语义为最后写入者获胜；它不是多用户日志。

## 已知限制与路线图

- 不支持 PDF 导入；PDF 已被明确排除在范围外（见
  [不支持 PDF](#不支持-pdf)）。暂不支持图片 OCR。
- EPUB 导入只覆盖 spine 中的正文 XHTML 文本块；不支持 DRM、固定版式、
  脚本化以及大量使用 MathML 的电子书。
- DOCX 导入覆盖正文、表格、页眉、页脚、脚注和尾注；域、替代文本和修订删除
  仍保持源语言。
- DOCX/PPTX 中混合 run 的段落会继承第一个 run 的格式。
- PPTX 导入覆盖正文和演讲者备注，不包含图表或 SmartArt。
- XLSX 导出需要目标列才能回写；公式单元格会跳过；较早版本导入的文档没有
  保留源工作簿，只能重建新表。
- 嵌套 YAML 支持 mapping、sequence、scalar、块标量和注释；锚点、别名、
  merge key 和 flow 集合会以 `LOCALIZATION_YAML_UNSUPPORTED` 拒绝。
- HTML/RTF 导出不往返原始样式；JSON 只翻译字符串值。
- TM 匹配是词法级的，不是语义级；没有词干、同义词或向量。
- 每个上下文下，同一原文存一条译文：重复的句子会为每种相邻句组合保留一条变体，
  每个 key 上限 8 条；相邻句不同时回落到无上下文的通用条目。
- 上下文只取前后两句源文，不包含文档、客户或项目元数据。
- TBX 与 JSON 术语导出是单向的；只有 TMX 和 CSV 能再导入回来。
- 工作台界面提供中文、English、日本語三种语言，可在设置中切换；README 提供英文、简体中文和日文三个版本，以英文版为准。

后续计划：通过多模态 DSH 路由支持图片/视觉输入、Office 段落映射后的合并/拆分，
以及字幕波形/播放头。

## 变更日志与版本

见 [CHANGELOG.md](CHANGELOG.md)。本插件自 `1.0.1` 起独立编号：`1.0.x` 把插件接入 DSH、统一三语命名并建立发布流水线，`1.1.x` 补完交付包、批量动作、报价、本地端点与译后编辑，`1.2.x` 引入项目层、报告与交付包、AI 工作区、AI 控制台与预设体系；当前版本是 `1.2.59`。两套版本号互不对应：上游 CAIT 的版本历史（含 `1.1.8` 及更早）只在 <https://github.com/JoviLecca/dsh-CAIT> 维护，本仓库不收录那些版本，也不沿用它们的编号。

> **License：** Apache License 2.0，见 [LICENSE](LICENSE)。再分发时需保留
> [NOTICE](NOTICE) 中的署名信息。
