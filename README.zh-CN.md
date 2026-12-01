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
  <img alt="17 套测试" src="https://img.shields.io/badge/tests-17%20suites-brightgreen.svg" />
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
- **本分支**：`@scottzhb-hue/dsh-ai-translation`，基于上游 `1.1.8`，在 [OPTIMIZATIONS.md](OPTIMIZATIONS.md) 中逐条记录了 43 项优化（编号 01–43）——其中最重大的是**项目层**（多文件共享 brief 与 TM/术语库、项目级分析/报价/报告/交付/工时）、**交付与商务流程**（交付前检查、批量动作、报价单、译后编辑度量、本地端点），以及按任务场景重排的界面。
- **界面名称**：本分支在 DSH 里显示为「AI辅助翻译」（英 `AI Translation`、日 `AI翻訳`），侧边栏入口、工作台标题与界面提示语统一用这个名字；`CAIT` / `dsh-cait` 只作为上游项目名出现。
- **许可与署名**：仍为 Apache-2.0。[LICENSE](LICENSE) 原文保留，[NOTICE](NOTICE) 保留上游声明并补充本分支信息；任何再分发都必须保留这两份文件。
- **致谢**：本代码库的绝大部分来自上游——CAT 工作台、翻译记忆、术语库、多格式导入导出与 21 个 Agent 工具均为 Jovi Lecca 的设计与实现。感谢原作者把这样一个完整的工作台开源出来。上游 CAIT 的功能说明与完整更新记录不在本仓库维护，请访问上游仓库：<https://github.com/JoviLecca/dsh-CAIT>。


## 为什么选择 AI辅助翻译

上游 CAIT 提供的是一套可靠的 CAT 内核：翻译记忆、术语库、多格式导入导出、句段编辑器。本分支保留这套内核，并在它之上补了译员真正用来「交付与收钱」的那一层，同时修掉一批会让人用不下去的问题。

| | |
|---|---|
| **项目层（新增）** | 一个客户、一批文件、一份说明（brief）、一套术语库 = 一个项目：共享 brief 与 TM/术语库（文档可覆盖）、项目级分析 / 报价 / 报告 / 交付包、项目工时秒表、文档上下排序、「未分类」与跨项目「所有文档」总表。 |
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

### 本插件最近三个版本

#### 1.2.31 补写记忆库与预设整理

- 把文档移入项目后，可把「已确认」译文补写进项目默认写库；写入前会说明记忆库是共享的，写入后 10 秒内可撤销。
- 项目没有默认写库时会明确提示将写入全局记忆库，并再确认一次。
- 预设弹窗的六个字段收进可折叠的标题条，并新增「清空预设」（二次确认）。


#### 1.2.30 提醒按钮、资源库与入口收拢

- CAT 助手顶部与未分类 AI 说明都改成感叹号「提醒」按钮：点开才显示库策略（命中只用已挂载库、确认不写记忆库、导入清空影响所有挂载项目），不占版面。
- 未分类文档标题行新增「移至」，与「导出」并排；提醒里不再给移动入口，避免两处重复。
- 「库」统一改名「资源库」，导航、按钮与说明同步。
- CAT 助手侧栏移除重复的「AI 助理」标签；指令条与 AI 助理弹窗标题改用橙红强调。

#### 1.2.29 归纳帮助与文档校正

- 「从参考文件归纳」旁新增**帮助**按钮：说明三种模式各自的输入、重复归纳默认只补空缺、优先级、配额与学习记录。
- 文档数字按当前版本校正：17 套测试、43 项优化（01–43）、1109 个文案键；未分类文档的 AI 说明同步到 1.2.28 的实际行为。
