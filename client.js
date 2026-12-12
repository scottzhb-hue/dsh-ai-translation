// 由 scripts/build-client.mjs 从 client/ 构建生成，请勿手工修改。
window.__ModuleLoader__.load({
  id: "@scottzhb-hue/dsh-ai-translation",
  factory(require) {
    const module = { exports: {} }
    const exports = module.exports
    ;(function (module, exports, require) {
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// client/index.js
var index_exports = {};
__export(index_exports, {
  default: () => index_default
});
module.exports = __toCommonJS(index_exports);

// client/react.js
var React = __toESM(require("react"), 1);
var { useState, useEffect, useMemo, useRef, Fragment } = React;
var h = React.createElement;

// client/helpers.js
var SYNC_POLL_MS = 2e3;
var PRETRANSLATE_BLOCK_SIZE = 8;
function isMountToggleDisabled({ mounted, mountedCount, busy = false } = {}) {
  return Boolean(busy) || Boolean(mounted) && Number(mountedCount) <= 1;
}
function computeNextMountIds(currentIds, id, checked) {
  const current = Array.isArray(currentIds) ? currentIds : [];
  if (!checked && current.length <= 1) return null;
  return checked ? [.../* @__PURE__ */ new Set([...current, id])] : current.filter((item) => item !== id);
}
function shouldAdoptRemote({ currentRevision, nextRevision, dirty = false } = {}) {
  return !dirty && Number(nextRevision) !== Number(currentRevision);
}
var LANGUAGES = [
  ["en", "English"],
  ["zh-CN", "简体中文"],
  ["zh-TW", "繁體中文"],
  ["ja", "日本語"],
  ["ko", "한국어"],
  ["fr", "Français"],
  ["de", "Deutsch"],
  ["es", "Español"],
  ["pt", "Português"],
  ["ru", "Русский"],
  ["ar", "العربية"],
  ["it", "Italiano"]
];
var CAIT_UNIT_VAR = "--cait-u";
var CAIT_UI_BASE = { width: 1100, height: 680 };
var CAIT_UI_MIN_UNIT = 1;
var CAIT_UI_MAX_UNIT = 1.45;
var CAIT_UI_DAMPING = 0.6;
function computeCaitUnit({ width, height } = {}) {
  const w = Number(width);
  const h2 = Number(height);
  if (!(w > 0) || !(h2 > 0)) return CAIT_UI_MIN_UNIT;
  const fit = Math.min(w / CAIT_UI_BASE.width, h2 / CAIT_UI_BASE.height);
  const grown = 1 + (fit - 1) * CAIT_UI_DAMPING;
  const unit = Math.min(CAIT_UI_MAX_UNIT, Math.max(CAIT_UI_MIN_UNIT, grown));
  return Math.round(unit * 1e3) / 1e3;
}
var CSS_PX_RE = /(-?(?:\d+\.?\d*|\.\d+))px/g;
function scaleCssChunk(chunk, unitVar) {
  return chunk.replace(CSS_PX_RE, (whole, value) => {
    if (Math.abs(Number(value)) <= 1) return whole;
    return `calc(${value}px * var(${unitVar}, 1))`;
  });
}
function scaleCssLengths(css, unitVar = CAIT_UNIT_VAR) {
  const source = String(css ?? "");
  let output = "";
  let index = 0;
  while (index < source.length) {
    const at = source.indexOf("@", index);
    if (at === -1) {
      output += scaleCssChunk(source.slice(index), unitVar);
      break;
    }
    output += scaleCssChunk(source.slice(index, at), unitVar);
    let cursor = at;
    let depth = 0;
    while (cursor < source.length) {
      const ch = source[cursor];
      if (ch === "(") depth += 1;
      else if (ch === ")") depth = Math.max(0, depth - 1);
      else if (depth === 0 && (ch === "{" || ch === ";")) break;
      cursor += 1;
    }
    output += source.slice(at, cursor + 1);
    index = cursor + 1;
  }
  return output;
}
var CAIT_THEME_ATTR = "data-cait-theme";
function detectThemeKind(doc) {
  const root = doc?.documentElement;
  const body = doc?.body;
  if (body?.hasAttribute?.("data-ds-dark-theme")) return "dark";
  const explicit = root?.getAttribute?.("data-theme") || body?.getAttribute?.("data-theme");
  if (explicit === "dark") return "dark";
  return "light";
}
var PAGE_SIZE_OPTIONS = [20, 50, 100, 200];
var PAGE_SIZE_DEFAULT = 50;
var PAGE_SIZE_STORAGE_KEY = "cait:pageSize";
function normalizePageSize(value) {
  if (value === null || value === void 0 || value === "") return PAGE_SIZE_DEFAULT;
  const size = Number(value);
  if (!Number.isFinite(size)) return PAGE_SIZE_DEFAULT;
  let best = PAGE_SIZE_OPTIONS[0];
  let bestGap = Infinity;
  for (const option of PAGE_SIZE_OPTIONS) {
    const gap = Math.abs(option - size);
    if (gap < bestGap) {
      best = option;
      bestGap = gap;
    }
  }
  return best;
}
function readPageSize(storage) {
  try {
    return normalizePageSize(storage?.getItem?.(PAGE_SIZE_STORAGE_KEY));
  } catch {
    return PAGE_SIZE_DEFAULT;
  }
}
function writePageSize(storage, value) {
  const size = normalizePageSize(value);
  try {
    storage?.setItem?.(PAGE_SIZE_STORAGE_KEY, String(size));
  } catch {
  }
  return size;
}
function pageCount(total, pageSize) {
  const size = normalizePageSize(pageSize);
  const count = Number(total);
  if (!Number.isFinite(count) || count <= 0) return 1;
  return Math.max(1, Math.ceil(count / size));
}
function clampPage(page, total, pageSize) {
  const last = pageCount(total, pageSize);
  const wanted = Number(page);
  if (!Number.isFinite(wanted)) return 1;
  return Math.min(last, Math.max(1, Math.trunc(wanted)));
}
function pageBounds(page, total, pageSize) {
  const size = normalizePageSize(pageSize);
  const count = Math.max(0, Number(total) || 0);
  const current = clampPage(page, count, size);
  const start = count === 0 ? 0 : (current - 1) * size + 1;
  const end = Math.min(count, current * size);
  return { page: current, pageSize: size, start, end, total: count, pages: pageCount(count, size) };
}
function segmentNumberToIndex(value, total) {
  const text = String(value ?? "").trim();
  if (!/^\d+$/.test(text)) return null;
  const number = Number(text);
  const count = Number(total);
  if (!Number.isFinite(count) || number < 1 || number > count) return null;
  return number - 1;
}
var DEFAULT_FUZZY_THRESHOLD = 0.7;
function fuzzyPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return Math.round(DEFAULT_FUZZY_THRESHOLD * 100);
  return Math.round(Math.min(1, Math.max(0, number)) * 100);
}

// client/locales-workflow.js
var ZH_WORKFLOW = {
  "deliver.open": "交付",
  "deliver.title": "交付包",
  "deliver.hint": "交付前先看一遍下面这些检查项；确认无误后一次性打包下载（目标稿、双语稿、术语表、质检、分析、说明）。",
  "deliver.client": "客户",
  "deliver.batch": "批次",
  "deliver.blocking": "阻断",
  "deliver.review": "需复核",
  "deliver.notice": "提示",
  "deliver.unconfirmed": "未确认",
  "deliver.clean": "没有发现需要处理的问题。",
  "deliver.includeTarget": "目标稿（DOCX）",
  "deliver.includeBilingual": "双语对照稿（DOCX）",
  "deliver.includeGlossary": "术语表（CSV）",
  "deliver.includeQa": "质检报告（CSV）",
  "deliver.includeAnalysis": "分析报告（CSV）",
  "deliver.includeNotes": "批注（Markdown）",
  "deliver.includeReadme": "交付说明（TXT）",
  "deliver.download": "下载交付包",
  "deliver.done": "已导出交付包：{entries} 个文件，跳过 {skipped} 项。",
  "deliver.noDocument": "请先打开一个文档。",
  "batch.open": "批量",
  "batch.title": "批量操作",
  "batch.hint": "按条件筛出句段，再一次性确认、锁定或清空；清空只清译文，不动原文。",
  "batch.filter.pending": "待译",
  "batch.filter.unconfirmed": "未确认",
  "batch.filter.risk": "高风险",
  "batch.filter.duplicate": "重复句段",
  "batch.filter.new": "新句段",
  "batch.filter.fuzzy": "模糊匹配",
  "batch.filter.locked": "已锁定",
  "batch.filter.notes": "有批注",
  "batch.filter.sameAsTarget": "与目标语相同",
  "batch.selected": "已选中 {count} 段",
  "batch.confirm": "批量确认",
  "batch.lock": "锁定",
  "batch.unlock": "解锁",
  "batch.clear": "清空译文",
  "batch.copySource": "不译（复制原文）",
  "batch.done": "已处理 {count} 段。",
  "batch.noDocument": "请先打开一个文档。",
  "quote.open": "报价",
  "quote.title": "报价单",
  "quote.hint": "单价 × 匹配档位折扣 = 这一档的金额；改完单价或系数后点「保存单价」再「导出报价单」。",
  "quote.currency": "币种",
  "quote.rate": "单价",
  "quote.minimum": "最低收费",
  "quote.unit": "计量单位",
  "quote.unitWords": "每千词",
  "quote.unitChars": "每千字符",
  "quote.unitPerWord": "每词",
  "quote.bucket": "档位",
  "quote.segments": "句段",
  "quote.words": "字数",
  "quote.discount": "系数",
  "quote.amount": "金额",
  "quote.subtotal": "小计",
  "quote.total": "合计",
  "quote.postEdit": "译后编辑",
  "quote.postEditValue": "已记录 {entries} 段，平均保留 {keep}%",
  "quote.save": "保存单价",
  "quote.saved": "报价设置已保存。",
  "quote.refresh": "重新计算",
  "quote.export": "导出报价单",
  "quote.exported": "报价单已导出。",
  "quote.saveLabels": "保存客户/批次",
  "quote.labelsSaved": "客户与批次已保存。",
  "quote.noDocument": "请先打开一个文档。",
  "mtlocal.apiKey": "API Key（可留空）",
  "mtlocal.timeout": "超时（毫秒）",
  "mtlocal.clearKey": "清除已保存的 API Key",
  "mtlocal.test": "测试连接",
  "mtlocal.testOk": "连接正常：{ms} ms · {model}",
  "mtlocal.testFailed": "连接失败：{message}"
};
var EN_WORKFLOW = {
  "deliver.open": "Deliver",
  "deliver.title": "Delivery package",
  "deliver.hint": "Review the checks below, then download one package with the target DOCX, bilingual DOCX, glossary, QA, analysis and readme.",
  "deliver.client": "Client",
  "deliver.batch": "Batch",
  "deliver.blocking": "Blocking",
  "deliver.review": "Review",
  "deliver.notice": "Notice",
  "deliver.unconfirmed": "Unconfirmed",
  "deliver.clean": "Nothing to fix.",
  "deliver.includeTarget": "Target DOCX",
  "deliver.includeBilingual": "Bilingual DOCX",
  "deliver.includeGlossary": "Glossary (CSV)",
  "deliver.includeQa": "QA report (CSV)",
  "deliver.includeAnalysis": "Analysis (CSV)",
  "deliver.includeNotes": "Notes (Markdown)",
  "deliver.includeReadme": "Delivery note (TXT)",
  "deliver.download": "Download package",
  "deliver.done": "Package exported: {entries} files, {skipped} skipped.",
  "deliver.noDocument": "Open a document first.",
  "batch.open": "Batch",
  "batch.title": "Batch actions",
  "batch.hint": "Select segments by condition, then confirm, lock or clear them. Clearing only removes translations.",
  "batch.filter.pending": "Untranslated",
  "batch.filter.unconfirmed": "Unconfirmed",
  "batch.filter.risk": "High risk",
  "batch.filter.duplicate": "Duplicates",
  "batch.filter.new": "New",
  "batch.filter.fuzzy": "Fuzzy",
  "batch.filter.locked": "Locked",
  "batch.filter.notes": "Has notes",
  "batch.filter.sameAsTarget": "Already in target language",
  "batch.selected": "{count} segments selected",
  "batch.confirm": "Confirm all",
  "batch.lock": "Lock",
  "batch.unlock": "Unlock",
  "batch.clear": "Clear translations",
  "batch.copySource": "Copy source",
  "batch.done": "{count} segments processed.",
  "batch.noDocument": "Open a document first.",
  "quote.open": "Quote",
  "quote.title": "Quotation",
  "quote.hint": "Rate x match discount = the amount for that band. Save the rate, then export the quotation.",
  "quote.currency": "Currency",
  "quote.rate": "Rate",
  "quote.minimum": "Minimum",
  "quote.unit": "Unit",
  "quote.unitWords": "Per 1k words",
  "quote.unitChars": "Per 1k chars",
  "quote.unitPerWord": "Per word",
  "quote.bucket": "Band",
  "quote.segments": "Segments",
  "quote.words": "Words",
  "quote.discount": "Factor",
  "quote.amount": "Amount",
  "quote.subtotal": "Subtotal",
  "quote.total": "Total",
  "quote.postEdit": "Post-editing",
  "quote.postEditValue": "{entries} segments recorded, {keep}% kept on average",
  "quote.save": "Save rate",
  "quote.saved": "Quotation settings saved.",
  "quote.refresh": "Recompute",
  "quote.export": "Export quotation",
  "quote.exported": "Quotation exported.",
  "quote.saveLabels": "Save client/batch",
  "quote.labelsSaved": "Client and batch saved.",
  "quote.noDocument": "Open a document first.",
  "mtlocal.apiKey": "API key (optional)",
  "mtlocal.timeout": "Timeout (ms)",
  "mtlocal.clearKey": "Clear saved API key",
  "mtlocal.test": "Test connection",
  "mtlocal.testOk": "Connected: {ms} ms · {model}",
  "mtlocal.testFailed": "Connection failed: {message}"
};
var JA_WORKFLOW = {
  "deliver.open": "納品",
  "deliver.title": "納品パッケージ",
  "deliver.hint": "下のチェックを確認してから、訳文稿・対訳稿・用語集・QA・分析・説明をまとめてダウンロードします。",
  "deliver.client": "クライアント",
  "deliver.batch": "バッチ",
  "deliver.blocking": "要修正",
  "deliver.review": "要確認",
  "deliver.notice": "参考",
  "deliver.unconfirmed": "未確定",
  "deliver.clean": "対応が必要な問題はありません。",
  "deliver.includeTarget": "訳文稿（DOCX）",
  "deliver.includeBilingual": "対訳稿（DOCX）",
  "deliver.includeGlossary": "用語集（CSV）",
  "deliver.includeQa": "QA レポート（CSV）",
  "deliver.includeAnalysis": "分析レポート（CSV）",
  "deliver.includeNotes": "コメント（Markdown）",
  "deliver.includeReadme": "納品メモ（TXT）",
  "deliver.download": "パッケージをダウンロード",
  "deliver.done": "{entries} 件を書き出しました（{skipped} 件スキップ）。",
  "deliver.noDocument": "先に文書を開いてください。",
  "batch.open": "一括",
  "batch.title": "一括操作",
  "batch.hint": "条件でセグメントを絞り込み、まとめて確定・ロック・クリアします。",
  "batch.filter.pending": "未訳",
  "batch.filter.unconfirmed": "未確定",
  "batch.filter.risk": "高リスク",
  "batch.filter.duplicate": "重複",
  "batch.filter.new": "新規",
  "batch.filter.fuzzy": "ファジー",
  "batch.filter.locked": "ロック済み",
  "batch.filter.notes": "コメントあり",
  "batch.filter.sameAsTarget": "目標言語と同じ",
  "batch.selected": "{count} 件選択中",
  "batch.confirm": "一括確定",
  "batch.lock": "ロック",
  "batch.unlock": "解除",
  "batch.clear": "訳文をクリア",
  "batch.copySource": "原文をコピー",
  "batch.done": "{count} 件を処理しました。",
  "batch.noDocument": "先に文書を開いてください。",
  "quote.open": "見積",
  "quote.title": "見積書",
  "quote.hint": "単価 × マッチ帯の係数 = その帯の金額。単価を保存してから書き出します。",
  "quote.currency": "通貨",
  "quote.rate": "単価",
  "quote.minimum": "最低料金",
  "quote.unit": "計量単位",
  "quote.unitWords": "1千語あたり",
  "quote.unitChars": "1千文字あたり",
  "quote.unitPerWord": "1語あたり",
  "quote.bucket": "帯",
  "quote.segments": "セグメント",
  "quote.words": "語数",
  "quote.discount": "係数",
  "quote.amount": "金額",
  "quote.subtotal": "小計",
  "quote.total": "合計",
  "quote.postEdit": "ポストエディット",
  "quote.postEditValue": "{entries} 件を記録、平均保持率 {keep}%",
  "quote.save": "単価を保存",
  "quote.saved": "見積設定を保存しました。",
  "quote.refresh": "再計算",
  "quote.export": "見積を書き出す",
  "quote.exported": "見積を書き出しました。",
  "quote.saveLabels": "クライアント/バッチを保存",
  "quote.labelsSaved": "クライアントとバッチを保存しました。",
  "quote.noDocument": "先に文書を開いてください。",
  "mtlocal.apiKey": "API キー（任意）",
  "mtlocal.timeout": "タイムアウト（ms）",
  "mtlocal.clearKey": "保存済み API キーを消去",
  "mtlocal.test": "接続テスト",
  "mtlocal.testOk": "接続 OK：{ms} ms · {model}",
  "mtlocal.testFailed": "接続失敗：{message}"
};
var WORKFLOW_DICTS = { zh: ZH_WORKFLOW, en: EN_WORKFLOW, ja: JA_WORKFLOW };
var ZH_PROJECTS = {
  "projects.title": "项目",
  "projects.backToProject": "← 项目",
  "projects.hint": "同一批交付的文档放进一个项目：共享翻译预设与术语库/TM，按项目汇总、交付、出报告并记录工时。文档自己的设置优先于项目。",
  "projects.tabProjects": "项目",
  "projects.tabDocs": "所有文档",
  "projects.newPlaceholder": "新项目名称…",
  "projects.empty": "还没有项目。先建一个，导入文档时再选归属。",
  "projects.pick": "从左边选一个项目，或新建一个。",
  "projects.detailHint": "点文档名开始翻译；状态与进度实时更新。",
  "projects.inboxTag": "中转站",
  "projects.inboxHint": "没有归属的文档都在这里。可以改名，也可以把文档移到别的项目。",
  "projects.documents": "文档",
  "projects.deliveryTime": "交付与工时",
  "projects.settings": "项目设置",
  "projects.note": "备注",
  "projects.rowMore": "更多操作",
  "projects.docsUnit": "篇",
  "projects.segments": "句段",
  "projects.words": "字数",
  "projects.percent": "进度",
  "projects.minutes": "分钟",
  "projects.minutesUnit": "分钟",
  "projects.completed": "已完成",
  "projects.quote": "报价",
  "projects.analysis": "匹配分析",
  "projects.refreshAnalysis": "刷新分析",
  "projects.analysisStale": "文档有变动，分析结果可能过期",
  "projects.analysisNone": "打开项目后计算；点「刷新分析」可重算。",
  "projects.analysisValue": "TM 覆盖 {matched}%，新句段 {fresh} 段",
  "projects.fieldName": "项目名称",
  "projects.client": "客户",
  "projects.quotePanel": "报价",
  "projects.noProject": "未归档项目",
  "projects.checkDuplicates": "查重",
  "duplicateCheck.title": "重复文档",
  "duplicateCheck.hint": "下面这些文档原文相同、目标语言相同，会共用同一份译文思路。这里只做提示，不会自动合并。",
  "duplicateCheck.empty": "没有发现重复文档。",
  "duplicateCheck.close": "关闭",
  "projects.quoteHint": "默认按整个项目报价；也可以只对选中的几篇文档单独报价。",
  "projects.quoteByDoc": "按文档报价…",
  "projects.quoteSelect": "选择要报价的文档",
  "projects.quoteCalc": "计算",
  "projects.quoteResult": "报价结果",
  "projects.quoteTotal": "合计",
  "projects.dueAt": "截止日期",
  "projects.overdue": "已过截止日期 {dueAt}，仍有未确认句段。",
  "projects.overdueShort": "已超期",
  "projects.saveSettings": "保存设置",
  "projects.settingsSaved": "设置已保存。",
  "projects.unsavedHint": "有未保存的设置改动",
  "projects.unsavedTitle": "有未保存的设置",
  "projects.unsavedBody": "名称、翻译预设、共享资源或交付勾选还没保存。要保存后再离开吗？",
  "projects.unsavedSave": "保存并离开",
  "projects.unsavedDiscard": "放弃修改",
  "projects.export": "导出项目交付包",
  "projects.exported": "项目交付包已导出：{entries} 个文件，跳过 {skipped} 项。",
  "projects.delete": "删除项目",
  "projects.deleteConfirm": "确认删除？文档会移到中转站",
  "projects.deleted": "项目已删除，{released} 篇文档已移到中转站。",
  "projects.docs": "文档",
  "projects.docsHint": "每篇文档都可以单独出报告；交付包按项目整体打包。",
  "projects.colDocument": "文档",
  "projects.colProject": "项目",
  "projects.colStatus": "状态",
  "projects.colProgress": "进度",
  "projects.colSegments": "句段",
  "projects.colWords": "字数",
  "projects.colUpdated": "更新时间",
  "projects.colActions": "操作",
  "projects.colReports": "报告",
  "projects.docReport": "报告",
  "projects.sort": "排序",
  "projects.colExport": "导出",
  "projects.format": "格式",
  "projects.newDoc": "新建文档",
  "projects.importDoc": "导入文件",
  "projects.noDocs": "这个项目还没有文档。导入文档时选它，或在下面把已有文档勾进来。",
  "projects.noMatch": "没有符合条件的文档。",
  "projects.searchDocs": "按文档名搜索…",
  "projects.searchCount": "匹配 {matched} / 共 {total} 篇",
  "projects.searchClear": "清空",
  "projects.searchEmpty": "没有匹配的文档。",
  "projects.batch": "批次",
  "projects.deleteDoc": "删除文档",
  "projects.deleteDocHint": "彻底删除不可恢复；项目里的文档也可以先移到中转站，之后再做决定。",
  "projects.deletePermanent": "彻底删除",
  "projects.moveToInbox": "移到中转站",
  "projects.docDeleted": "文档已删除",
  "projects.docDeleteFailed": "删除没有生效，请刷新页面后重试。",
  "projects.movedToInbox": "已移到中转站",
  "projects.moveToInboxFailed": "没有移到中转站，请刷新页面后重试。",
  "projects.duplicateName": "列表里还有同名文档，注意区分。",
  "projects.quoteWords": "字数",
  "projects.quoteChars": "字符",
  "projects.quoteWhole": "整项目报价",
  "projects.quoteSettings": "报价设置",
  "projects.quoteSettingsHint": "单价按计量单位计算，再乘每个匹配档位的系数；「最低收费」在合计低于它时生效。",
  "projects.finalize": "定稿",
  "projects.finalizeHint": "单篇定稿只生成目标译文文件，格式跟随原文；交付包、双语对照包仍在「交付与工时」里。",
  "projects.finalizeBilingual": "同时导出双语对照",
  "projects.finalizeBilingualOff": "该格式暂无双语对照",
  "projects.finalizeExport": "导出定稿",
  "projects.batchHint": "如同一个客户的第几批，可留空",
  "projects.batchCount": "已选 {count} 篇",
  "projects.batchClear": "取消选择",
  "projects.batchMove": "移动",
  "projects.batchFinalize": "定稿",
  "projects.batchReport": "报告",
  "projects.batchExport": "导出",
  "projects.batchDelete": "删除",
  "projects.batchDeleteTitle": "批量删除文档",
  "projects.batchFormatHint": "选一种格式，多篇会合并成一个压缩包或一份报表。",
  "projects.batchDeleteHint": "{count} 篇文档将被彻底删除，无法恢复（已有译文的一并删除）。",
  "projects.batchDeleted": "已删除 {count} 篇文档。",
  "projects.batchDeletePartial": "已删除 {done} 篇，{rest} 篇未能删除。",
  "projects.more": "更多操作",
  "modal.import.langHint": "识别为 {detected}，与所选的源语言不一致。",
  "modal.import.langUse": "改成 {detected}",
  "projects.moveUp": "上移",
  "projects.moveTop": "置顶",
  "projects.moveBottom": "置底",
  "projects.moveGateHint": "AI 辅助功能只对项目内的文档开放，先选一个项目；语言对不符的项目不能选。",
  "projects.moveDown": "下移",
  "projects.moveToProject": "移动",
  "projects.moveTitle": "移到其他项目",
  "projects.moveHint": "选择要接收「{name}」的项目：",
  "projects.moveEmpty": "没有其他项目可移动。",
  "projects.docCount": "{count} 篇",
  "projects.openDoc": "打开",
  "projects.moveHint": "改归属",
  "projects.addDocs": "把已有文档加入本项目",
  "projects.current": "当前",
  "projects.brief": "项目翻译预设",
  "projects.briefHint": "项目翻译预设会作为默认值继承给每篇文档，文档自己的翻译预设覆盖同名字段。",
  "projects.domain": "领域",
  "projects.audience": "读者",
  "projects.tone": "语气",
  "projects.notes": "备注",
  "projects.doNotTranslate": "不译项",
  "projects.styleSample": "风格样例",
  "projects.resources": "共享资源",
  "projects.tm": "翻译记忆库",
  "projects.glossary": "术语库",
  "projects.defaultTm": "默认写入库",
  "projects.inherit": "继承全局挂载",
  "projects.none": "不读任何库",
  "projects.auto": "自动（取第一个）",
  "projects.delivery": "交付内容",
  "projects.time": "工时",
  "projects.start": "开始计时",
  "projects.stop": "停止计时",
  "projects.running": "计时中",
  "projects.timeNote": "这单做了什么…",
  "projects.deleteTime": "删除这条工时",
  "projects.addTime": "补记",
  "projects.report": "项目报告",
  "projects.reportTitle": "选择报告格式",
  "projects.reportHintProject": "「{name}」的项目级报告：HTML 便于阅读和打印，CSV 便于核对数字。",
  "projects.reportHintDoc": "「{name}」的文档级报告：HTML 便于阅读和打印，CSV 便于核对数字。",
  "projects.reportHtml": "HTML 报告",
  "projects.reportCsv": "CSV 报告",
  "projects.reportReady": "报告已生成。",
  "projects.created": "项目已创建。",
  "projects.statusAll": "全部",
  "projects.statusDone": "已完成",
  "projects.statusTranslated": "已译待确认",
  "projects.statusIncomplete": "未完成",
  "projects.statusUntranslated": "未翻译",
  "projects.search": "按文档名或项目名搜索…",
  "projects.assignTitle": "这篇文档属于哪个项目？",
  "projects.assignHint": "「{name}」已创建。选一个项目，或者先放中转站，之后随时可以移动。",
  "projects.assignNew": "新建项目",
  "projects.leaveTitle": "这篇文档还没归属",
  "projects.leaveHint": "这次新建的 {count} 篇文档还没放进项目。要留在中转站（之后可随时移出或删除），还是现在就删掉？",
  "projects.leaveBack": "返回继续选择",
  "projects.leaveInbox": "留在中转站",
  "projects.leaveDelete": "删除这 {count} 篇",
  "projects.assignInbox": "放入中转站（之后可改名或转移）",
  "projects.assign": "确定归属",
  "projects.assigned": "文档已归入项目。",
  "projects.moved": "文档已移动。",
  "deliver.projectHint": "本文档属于项目「{name}」；整批交付请到「项目」页导出项目交付包。",
  "projects.colUpdated": "更新时间",
  "projects.newDoc": "新建文档",
  "projects.importDoc": "导入文件",
  "library.loadFailed": "翻译记忆库加载失败，请重试。",
  "library.retry": "重试",
  "home.open": "回到欢迎页",
  "home.title": "开始一次新的翻译",
  "home.tabsPaste": "粘贴文本",
  "home.tabsFile": "导入文件",
  "home.fileHint": "把文件拖到这里，或点击选择；支持 DOCX / TMX / SRT / XLIFF / CSV 等",
  "home.pickFile": "选择文件",
  "home.subtitle": "粘贴文本、导入文件，或接着上次的项目继续。",
  "home.statsDocs": "{n} 篇文档",
  "home.statsSegments": "{n} 个句段",
  "home.statsTm": "{n} 条记忆",
  "home.startImport": "导入并开始",
  "home.workTitle": "继续工作",
  "home.allProjects": "全部项目",
  "home.kindProject": "项目",
  "home.kindDoc": "文档",
  "home.resumeShow": "继续上次：{name}",
  "home.timeNow": "刚刚",
  "home.timeMins": "{n} 分钟前",
  "home.timeHours": "{n} 小时前",
  "home.timeDays": "{n} 天前",
  "home.pasteHint": "源文会按空行/换行切分成句段；创建后在弹窗里选择归属项目。",
  "home.pastePlaceholder": "在此粘贴源文…",
  "home.pasteNote": "创建后会先让你确认项目归属。",
  "home.undoHint": "本次导入的文档还没定归属，可以整批撤销。",
  "home.undoImport": "撤销本次导入",
  "home.create": "创建并开始翻译",
  "home.demo": "加载演示文档",
  "home.resume": "接着上次继续",
  "home.projectMeta": "{docs} 篇 · {percent}%",
  "home.docMeta": "{segments} 段 · {percent}%"
};
var EN_PROJECTS = {
  "projects.title": "Projects",
  "projects.backToProject": "← Projects",
  "projects.hint": "Group documents delivered together into one project: shared translation preset and TM/glossary, aggregated analysis, one delivery package, reports and tracked time. Document settings win over project settings.",
  "projects.tabProjects": "Projects",
  "projects.tabDocs": "All documents",
  "projects.newPlaceholder": "New project name…",
  "projects.empty": "No projects yet. Create one, then pick it when you import documents.",
  "projects.pick": "Pick a project on the left, or create one.",
  "projects.detailHint": "Click a document name to start translating; status and progress update live.",
  "projects.inboxTag": "Transit",
  "projects.inboxHint": "Documents without a project land here. Rename it, or move documents to another project.",
  "projects.documents": "Documents",
  "projects.deliveryTime": "Delivery & time",
  "projects.settings": "Project settings",
  "projects.note": "Note",
  "projects.rowMore": "More actions",
  "projects.docsUnit": "docs",
  "projects.segments": "Segments",
  "projects.words": "Words",
  "projects.percent": "Progress",
  "projects.minutes": "min",
  "projects.minutesUnit": "min",
  "projects.completed": "Done",
  "projects.quote": "Quote",
  "projects.analysis": "Match analysis",
  "projects.refreshAnalysis": "Refresh analysis",
  "projects.analysisStale": "Documents changed; analysis may be stale",
  "projects.analysisNone": "Computed when the project opens; press Refresh analysis to recompute.",
  "projects.checkDuplicates": "Find duplicates",
  "duplicateCheck.title": "Duplicate documents",
  "duplicateCheck.hint": "These documents share the same source text and target language. Listing them is all this does — nothing is merged automatically.",
  "duplicateCheck.empty": "No duplicates found.",
  "duplicateCheck.close": "Close",
  "projects.analysisValue": "TM coverage {matched}%, {fresh} new segments",
  "projects.fieldName": "Project name",
  "projects.client": "Client",
  "projects.quotePanel": "Quote",
  "projects.noProject": "No project",
  "projects.quoteHint": "Quotes the whole project by default; you can also quote only the selected documents.",
  "projects.quoteByDoc": "Quote by document…",
  "projects.quoteSelect": "Documents to quote",
  "projects.quoteCalc": "Calculate",
  "projects.quoteResult": "Quote result",
  "projects.quoteTotal": "Total",
  "projects.dueAt": "Due date",
  "projects.overdue": "Past due {dueAt} with unconfirmed segments.",
  "projects.overdueShort": "overdue",
  "projects.saveSettings": "Save settings",
  "projects.settingsSaved": "Settings saved.",
  "projects.unsavedHint": "Unsaved settings changes",
  "projects.unsavedTitle": "Unsaved settings",
  "projects.unsavedBody": "Name, translation preset, shared resources or delivery options are not saved yet. Save before leaving?",
  "projects.unsavedSave": "Save and leave",
  "projects.unsavedDiscard": "Discard changes",
  "projects.export": "Export project delivery",
  "projects.exported": "Project package exported: {entries} files, {skipped} skipped.",
  "projects.delete": "Delete project",
  "projects.deleteConfirm": "Delete? Documents move to Unfiled",
  "projects.deleted": "Project deleted; {released} documents moved to Unfiled.",
  "projects.docs": "Documents",
  "projects.docsHint": "Each document can produce its own report; the delivery package covers the whole project.",
  "projects.colDocument": "Document",
  "projects.colProject": "Project",
  "projects.colStatus": "Status",
  "projects.colProgress": "Progress",
  "projects.colSegments": "Segments",
  "projects.colWords": "Words",
  "projects.colActions": "Actions",
  "projects.colReports": "Reports",
  "projects.docReport": "Report",
  "projects.sort": "Order",
  "projects.colExport": "Export",
  "projects.format": "Format",
  "projects.noDocs": "No documents yet. Pick this project when importing, or tick existing documents below.",
  "projects.noMatch": "No documents match.",
  "projects.searchDocs": "Search documents by name…",
  "projects.searchCount": "{matched} of {total} documents",
  "projects.searchClear": "Clear",
  "projects.searchEmpty": "No matching documents.",
  "projects.batch": "Batch",
  "projects.deleteDoc": "Delete document",
  "projects.deleteDocHint": "Deleting is permanent. Inside a project you can also move the document to Inbox first.",
  "projects.deletePermanent": "Delete permanently",
  "projects.moveToInbox": "Move to Transit",
  "projects.docDeleted": "Document deleted",
  "projects.docDeleteFailed": "The document is still there; refresh the page and try again.",
  "projects.movedToInbox": "Moved to Transit",
  "projects.moveToInboxFailed": "The document was not moved to the transit area; refresh the page and try again.",
  "projects.duplicateName": "Another document in this list has the same name.",
  "projects.quoteWords": "words",
  "projects.quoteChars": "chars",
  "projects.quoteWhole": "Quote whole project",
  "projects.quoteSettings": "Quote settings",
  "projects.quoteSettingsHint": "The rate applies per unit, multiplied by each match band factor; the minimum wins when the total falls below it.",
  "projects.finalize": "Finalize",
  "projects.finalizeHint": "Finalizing one document only exports its target text, keeping the source format; delivery and bilingual packages stay under Delivery & time.",
  "projects.finalizeBilingual": "Also export a bilingual copy",
  "projects.finalizeBilingualOff": "No bilingual export for this format",
  "projects.finalizeExport": "Export final",
  "projects.batchHint": "e.g. the second batch for one client; may be empty",
  "projects.batchCount": "{count} selected",
  "projects.batchClear": "Clear selection",
  "projects.batchMove": "Move",
  "projects.batchFinalize": "Finalize",
  "projects.batchReport": "Report",
  "projects.batchExport": "Export",
  "projects.batchDelete": "Delete",
  "projects.batchDeleteTitle": "Delete documents",
  "projects.batchFormatHint": "Pick one format; multiple documents go into one archive or one report.",
  "projects.batchDeleteHint": "{count} documents will be deleted permanently and cannot be restored.",
  "projects.batchDeleted": "{count} documents deleted.",
  "projects.batchDeletePartial": "{done} deleted, {rest} left.",
  "projects.more": "More actions",
  "modal.import.langHint": "Detected {detected}, which differs from the chosen source language.",
  "modal.import.langUse": "Use {detected}",
  "projects.moveUp": "Move up",
  "projects.moveTop": "Move to top",
  "projects.moveBottom": "Move to bottom",
  "projects.moveGateHint": "AI help only works inside a project. Choose one; projects with a different language pair cannot be selected.",
  "projects.moveDown": "Move down",
  "projects.moveToProject": "Move",
  "projects.moveTitle": "Move to another project",
  "projects.moveHint": "Pick the project that should receive “{name}”:",
  "projects.moveEmpty": "No other project to move into.",
  "projects.docCount": "{count} docs",
  "projects.openDoc": "Open",
  "projects.moveHint": "Move to",
  "projects.addDocs": "Add existing documents to this project",
  "projects.current": "current",
  "projects.brief": "Project translation preset",
  "projects.briefHint": "The project translation preset is inherited by every document; a document preset overrides the same fields.",
  "projects.domain": "Domain",
  "projects.audience": "Audience",
  "projects.tone": "Tone",
  "projects.notes": "Notes",
  "projects.doNotTranslate": "Do not translate",
  "projects.styleSample": "Style sample",
  "projects.resources": "Shared resources",
  "projects.tm": "Translation memory",
  "projects.glossary": "Glossary",
  "projects.defaultTm": "Default write TM",
  "projects.inherit": "Inherit mounted libraries",
  "projects.none": "Read no library",
  "projects.auto": "Auto (first one)",
  "projects.delivery": "Delivery contents",
  "projects.time": "Time",
  "projects.start": "Start timer",
  "projects.stop": "Stop timer",
  "projects.running": "running",
  "projects.timeNote": "What did you work on…",
  "projects.deleteTime": "Delete entry",
  "projects.addTime": "Add time",
  "projects.report": "Project report",
  "projects.reportTitle": "Choose a report format",
  "projects.reportHintProject": "Project-level report for “{name}”: HTML to read and print, CSV to check the numbers.",
  "projects.reportHintDoc": "Document report for “{name}”: HTML to read and print, CSV to check the numbers.",
  "projects.reportHtml": "HTML report",
  "projects.reportCsv": "CSV report",
  "projects.reportReady": "Report generated.",
  "projects.created": "Project created.",
  "projects.statusAll": "All",
  "projects.statusDone": "Done",
  "projects.statusTranslated": "Translated, unconfirmed",
  "projects.statusIncomplete": "Incomplete",
  "projects.statusUntranslated": "Untranslated",
  "projects.search": "Search by document or project name…",
  "projects.assignTitle": "Which project does this document belong to?",
  "projects.assignHint": '"{name}" was created. Pick a project, or file it under Unfiled and move it later.',
  "projects.assignNew": "New project",
  "projects.leaveTitle": "This document has no project yet",
  "projects.leaveHint": "The {count} document(s) just created are not in a project yet. Keep them in Transit for now, or delete them right away?",
  "projects.leaveBack": "Back to picker",
  "projects.leaveInbox": "Keep in Transit",
  "projects.leaveDelete": "Delete {count}",
  "projects.assignInbox": "File under Transit (rename or move later)",
  "projects.assign": "Assign",
  "projects.assigned": "Document assigned to the project.",
  "projects.moved": "Document moved.",
  "deliver.projectHint": 'This document belongs to project "{name}"; use the Projects page to export the whole batch.',
  "projects.colUpdated": "Updated",
  "projects.newDoc": "New document",
  "projects.importDoc": "Import file",
  "library.loadFailed": "The library failed to load. Try again.",
  "library.retry": "Retry",
  "home.open": "Back to the welcome page",
  "home.title": "Start a new translation",
  "home.tabsPaste": "Paste text",
  "home.tabsFile": "Import file",
  "home.fileHint": "Drop a file here or click to choose — DOCX / TMX / SRT / XLIFF / CSV and more",
  "home.pickFile": "Choose a file",
  "home.subtitle": "Paste text, import a file, or resume your last project.",
  "home.statsDocs": "{n} documents",
  "home.statsSegments": "{n} segments",
  "home.statsTm": "{n} TM entries",
  "home.startImport": "Import and start",
  "home.workTitle": "Continue working",
  "home.allProjects": "All projects",
  "home.kindProject": "Project",
  "home.kindDoc": "Document",
  "home.resumeShow": "Resume: {name}",
  "home.timeNow": "just now",
  "home.timeMins": "{n} min ago",
  "home.timeHours": "{n} h ago",
  "home.timeDays": "{n} d ago",
  "home.pasteHint": "The source is split into segments at line breaks; pick a project right after creating it.",
  "home.pastePlaceholder": "Paste the source text here…",
  "home.pasteNote": "You will be asked to choose a project after creating.",
  "home.undoHint": "Documents from this import have no project yet; you can undo the whole batch.",
  "home.undoImport": "Undo this import",
  "home.create": "Create and start",
  "home.demo": "Load demo document",
  "home.resume": "Resume last session",
  "home.projectMeta": "{docs} docs · {percent}%",
  "home.docMeta": "{segments} segments · {percent}%"
};
var JA_PROJECTS = {
  "projects.title": "プロジェクト",
  "projects.backToProject": "← プロジェクト",
  "projects.hint": "一緒に納品する文書を 1 つのプロジェクトにまとめます。翻訳プリセット・用語集/TM を共有し、分析・納品・レポート・作業時間をプロジェクト単位で管理します。文書側の設定が優先されます。",
  "projects.tabProjects": "プロジェクト",
  "projects.tabDocs": "すべての文書",
  "projects.newPlaceholder": "新しいプロジェクト名…",
  "projects.empty": "プロジェクトがまだありません。作成してから文書を取り込みます。",
  "projects.pick": "左からプロジェクトを選ぶか、新規作成してください。",
  "projects.detailHint": "文書名をクリックすると翻訳を開始します。状態と進捗は自動更新されます。",
  "projects.inboxTag": "中継所",
  "projects.inboxHint": "所属のない文書はここに入ります。名前の変更や他のプロジェクトへの移動ができます。",
  "projects.documents": "文書",
  "projects.deliveryTime": "納品と作業時間",
  "projects.settings": "プロジェクト設定",
  "projects.note": "備考",
  "projects.rowMore": "その他の操作",
  "projects.docsUnit": "件",
  "projects.segments": "セグメント",
  "projects.words": "語数",
  "projects.percent": "進捗",
  "projects.minutes": "分",
  "projects.minutesUnit": "分",
  "projects.completed": "完了",
  "projects.checkDuplicates": "重複を探す",
  "duplicateCheck.title": "重複した文書",
  "duplicateCheck.hint": "原文と目標言語が同じ文書です。ここでは一覧にするだけで、自動統合はしません。",
  "duplicateCheck.empty": "重複した文書はありません。",
  "duplicateCheck.close": "閉じる",
  "projects.quote": "見積",
  "projects.analysis": "マッチ分析",
  "projects.refreshAnalysis": "分析を更新",
  "projects.analysisStale": "文書が変わったため分析が古い可能性があります",
  "projects.analysisNone": "プロジェクトを開いた時に計算します。「分析を更新」で再計算できます。",
  "projects.analysisValue": "TM カバー {matched}%、新規 {fresh} セグメント",
  "projects.fieldName": "プロジェクト名",
  "projects.client": "クライアント",
  "projects.quotePanel": "見積り",
  "projects.noProject": "未分類（プロジェクトなし）",
  "projects.quoteHint": "既定ではプロジェクト全体で見積ります。選択した文書だけの見積りもできます。",
  "projects.quoteByDoc": "文書ごとに見積る…",
  "projects.quoteSelect": "見積る文書を選択",
  "projects.quoteCalc": "計算",
  "projects.quoteResult": "見積り結果",
  "projects.quoteTotal": "合計",
  "projects.dueAt": "納期",
  "projects.overdue": "納期 {dueAt} を過ぎていますが未確認のセグメントがあります。",
  "projects.overdueShort": "期限超過",
  "projects.saveSettings": "設定を保存",
  "projects.settingsSaved": "設定を保存しました。",
  "projects.unsavedHint": "未保存の設定変更があります",
  "projects.unsavedTitle": "未保存の設定",
  "projects.unsavedBody": "名前・翻訳プリセット・共有リソース・納品項目が未保存です。保存してから離れますか？",
  "projects.unsavedSave": "保存して移動",
  "projects.unsavedDiscard": "変更を破棄",
  "projects.export": "プロジェクト納品を書き出す",
  "projects.exported": "納品パッケージを書き出しました：{entries} ファイル、{skipped} 件スキップ。",
  "projects.delete": "プロジェクトを削除",
  "projects.deleteConfirm": "削除しますか？文書は中継所へ移動します",
  "projects.deleted": "プロジェクトを削除しました。{released} 件の文書を中継所へ移動しました。",
  "projects.docs": "文書",
  "projects.docsHint": "文書ごとのレポートも出力できます。納品パッケージはプロジェクト全体をまとめます。",
  "projects.colDocument": "文書",
  "projects.colProject": "プロジェクト",
  "projects.colStatus": "状態",
  "projects.colProgress": "進捗",
  "projects.colSegments": "セグメント",
  "projects.colWords": "文字数",
  "projects.colActions": "操作",
  "projects.colReports": "レポート",
  "projects.docReport": "レポート",
  "projects.sort": "並べ替え",
  "projects.colExport": "書き出し",
  "projects.format": "形式",
  "projects.noDocs": "文書がありません。取り込み時にこのプロジェクトを選ぶか、下の一覧から追加してください。",
  "projects.noMatch": "条件に合う文書がありません。",
  "projects.searchDocs": "文書名で検索…",
  "projects.searchCount": "{matched} / {total} 件",
  "projects.searchClear": "クリア",
  "projects.searchEmpty": "一致する文書がありません。",
  "projects.batch": "バッチ",
  "projects.deleteDoc": "文書を削除",
  "projects.deleteDocHint": "完全に削除すると元に戻せません。プロジェクト内なら中継所へ移すこともできます。",
  "projects.deletePermanent": "完全に削除",
  "projects.moveToInbox": "中継所へ移す",
  "projects.docDeleted": "文書を削除しました",
  "projects.docDeleteFailed": "削除できませんでした。再読み込みしてからやり直してください。",
  "projects.movedToInbox": "中継所へ移しました",
  "projects.moveToInboxFailed": "中継所へ移動できませんでした。再読み込みしてからやり直してください。",
  "projects.duplicateName": "同じ名前の文書が他にもあります。",
  "projects.quoteWords": "語数",
  "projects.quoteChars": "文字数",
  "projects.quoteWhole": "プロジェクト全体を見積",
  "projects.quoteSettings": "見積設定",
  "projects.quoteSettingsHint": "単価は計量単位あたりで、マッチ帯の係数を掛けます。合計が最低料金を下回る場合は最低料金になります。",
  "projects.finalize": "確定",
  "projects.finalizeHint": "1 文書の確定は訳文のみを書き出します。形式は原文に従います。納品パッケージと対訳版は「納品と作業時間」にあります。",
  "projects.finalizeBilingual": "対訳版も書き出す",
  "projects.finalizeBilingualOff": "この形式に対訳版はありません",
  "projects.finalizeExport": "確定版を書き出す",
  "projects.batchHint": "同一クライアントの何回目か。空欄可",
  "projects.batchCount": "{count} 件選択",
  "projects.batchClear": "選択を解除",
  "projects.batchMove": "移動",
  "projects.batchFinalize": "確定",
  "projects.batchReport": "レポート",
  "projects.batchExport": "書き出し",
  "projects.batchDelete": "削除",
  "projects.batchDeleteTitle": "文書を一括削除",
  "projects.batchFormatHint": "形式を 1 つ選んでください。複数の文書は 1 つのアーカイブまたはレポートにまとまります。",
  "projects.batchDeleteHint": "{count} 件の文書を完全に削除します。元に戻せません。",
  "projects.batchDeleted": "{count} 件の文書を削除しました。",
  "projects.batchDeletePartial": "{done} 件削除、{rest} 件は削除できませんでした。",
  "projects.more": "その他の操作",
  "modal.import.langHint": "{detected} と判定されました。選択した原文言語と異なります。",
  "modal.import.langUse": "{detected} にする",
  "projects.moveUp": "上へ",
  "projects.moveTop": "先頭へ",
  "projects.moveBottom": "末尾へ",
  "projects.moveGateHint": "AI 補助機能はプロジェクト内の文書でのみ使えます。プロジェクトを選んでください（言語ペアが違うものは選べません）。",
  "projects.moveDown": "下へ",
  "projects.moveToProject": "移動",
  "projects.moveTitle": "別のプロジェクトへ移動",
  "projects.moveHint": "「{name}」を受け取るプロジェクトを選んでください：",
  "projects.moveEmpty": "移動先のプロジェクトがありません。",
  "projects.docCount": "{count} 件",
  "projects.openDoc": "開く",
  "projects.moveHint": "移動先",
  "projects.addDocs": "既存の文書をこのプロジェクトに追加",
  "projects.current": "現在",
  "projects.brief": "プロジェクト翻訳プリセット",
  "projects.briefHint": "プロジェクト翻訳プリセットは各文書に継承されます。文書側の同名項目が優先されます。",
  "projects.domain": "分野",
  "projects.audience": "読者",
  "projects.tone": "トーン",
  "projects.notes": "メモ",
  "projects.doNotTranslate": "翻訳しない語",
  "projects.styleSample": "スタイル例",
  "projects.resources": "共有リソース",
  "projects.tm": "翻訳メモリ",
  "projects.glossary": "用語集",
  "projects.defaultTm": "既定の書き込み TM",
  "projects.inherit": "マウント済みを継承",
  "projects.none": "どのライブラリも読まない",
  "projects.auto": "自動（先頭）",
  "projects.delivery": "納品内容",
  "projects.time": "工数",
  "projects.start": "計測開始",
  "projects.stop": "計測停止",
  "projects.running": "計測中",
  "projects.timeNote": "何をしたか…",
  "projects.deleteTime": "この記録を削除",
  "projects.addTime": "追記",
  "projects.report": "プロジェクトレポート",
  "projects.reportTitle": "レポート形式を選択",
  "projects.reportHintProject": "「{name}」のプロジェクトレポート: HTML は閲覧・印刷向け、CSV は数値確認向けです。",
  "projects.reportHintDoc": "「{name}」の文書レポート: HTML は閲覧・印刷向け、CSV は数値確認向けです。",
  "projects.reportHtml": "HTML レポート",
  "projects.reportCsv": "CSV レポート",
  "projects.reportReady": "レポートを生成しました。",
  "projects.created": "プロジェクトを作成しました。",
  "projects.statusAll": "すべて",
  "projects.statusDone": "完了",
  "projects.statusTranslated": "翻訳済み・未確認",
  "projects.statusIncomplete": "未完了",
  "projects.statusUntranslated": "未翻訳",
  "projects.search": "文書名・プロジェクト名で検索…",
  "projects.assignTitle": "この文書はどのプロジェクトに属しますか？",
  "projects.assignHint": "「{name}」を作成しました。プロジェクトを選ぶか、中継所に入れて後で移動できます。",
  "projects.assignNew": "新しいプロジェクト",
  "projects.leaveTitle": "この文書はまだプロジェクトに未所属です",
  "projects.leaveHint": "今回作成した {count} 件はまだプロジェクトに入っていません。中継所に残すか、今すぐ削除しますか？",
  "projects.leaveBack": "選択に戻る",
  "projects.leaveInbox": "中継所に残す",
  "projects.leaveDelete": "{count} 件を削除",
  "projects.assignInbox": "中継所に入れる（後で改名・移動可）",
  "projects.assign": "決定",
  "projects.assigned": "文書をプロジェクトに割り当てました。",
  "projects.moved": "文書を移動しました。",
  "deliver.projectHint": "この文書はプロジェクト「{name}」に属します。一括納品は「プロジェクト」画面から書き出してください。",
  "projects.colUpdated": "更新日時",
  "projects.newDoc": "新規文書",
  "projects.importDoc": "ファイル取込",
  "library.loadFailed": "ライブラリを読み込めませんでした。再試行してください。",
  "library.retry": "再試行",
  "home.open": "ホーム画面に戻る",
  "home.title": "新しい翻訳を始める",
  "home.tabsPaste": "テキストを貼り付け",
  "home.tabsFile": "ファイルを取り込む",
  "home.fileHint": "ここにドロップ、またはクリックして選択 — DOCX / TMX / SRT / XLIFF / CSV など",
  "home.pickFile": "ファイルを選択",
  "home.subtitle": "テキストを貼り付けるか、ファイルを取り込むか、前回の続きから再開できます。",
  "home.statsDocs": "{n} 文書",
  "home.statsSegments": "{n} セグメント",
  "home.statsTm": "{n} 件のメモリ",
  "home.startImport": "取り込んで開始",
  "home.workTitle": "作業を続ける",
  "home.allProjects": "すべてのプロジェクト",
  "home.kindProject": "プロジェクト",
  "home.kindDoc": "文書",
  "home.resumeShow": "前回の続き：{name}",
  "home.timeNow": "たった今",
  "home.timeMins": "{n} 分前",
  "home.timeHours": "{n} 時間前",
  "home.timeDays": "{n} 日前",
  "home.pasteHint": "原文は改行でセグメントに分割されます。作成後にプロジェクトを選択します。",
  "home.pastePlaceholder": "ここに原文を貼り付けてください…",
  "home.pasteNote": "作成後にプロジェクトの所属先を確認します。",
  "home.undoHint": "今回取り込んだ文書はまだプロジェクト未割り当てです。まとめて取り消せます。",
  "home.undoImport": "今回の取り込みを取り消す",
  "home.create": "作成して開始",
  "home.demo": "デモ文書を読み込む",
  "home.resume": "前回の続きから",
  "home.projectMeta": "{docs} 文書 · {percent}%",
  "home.docMeta": "{segments} セグメント · {percent}%"
};
var PROJECT_DICTS = {
  zh: ZH_PROJECTS,
  en: EN_PROJECTS,
  ja: JA_PROJECTS
};

// client/locales.js
var ZH = {
  "app.title": "AI辅助翻译",
  "app.subtitle": "翻译工作台",
  "nav.new": "新建",
  "nav.import": "导入",
  "nav.export": "导出",
  "nav.settings": "设置",
  "nav.more": "更多",
  "doc.cleanTitle": "已关闭的文档",
  "doc.cleanHint": "这些文档已关闭但仍保存在 AI辅助翻译中。删除后文档及其句段会被永久移除。",
  "doc.cleanAll": "删除全部已关闭文档",
  "doc.cleanAllMessage": "确定永久删除全部 {count} 个已关闭文档吗？该操作不可撤销。",
  "doc.cleanEmpty": "没有已关闭的文档。",
  "doc.delete": "删除文档",
  "doc.deleteTitle": "删除文档",
  "doc.deleteMessage": "确定永久删除“{name}”吗？该文档的句段也会被删除。",
  "tabs.title": "打开的文档",
  "tabs.close": "关闭文档",
  "tabs.new": "新开页面",
  "tabs.openCount": "已打开 {count}",
  "tabs.openList": "已打开的文档",
  "tabs.restTabs": "其余 {count} 个",
  "status.pending": "待翻译",
  "status.confirmed": "已确认",
  "common.loading": "正在加载工作台…",
  "common.retry": "重试",
  "common.refresh": "刷新",
  "storage.saveFailed": "保存失败：",
  "storage.stale": "数据已在其他窗口或 AI 助理操作中更新；当前草稿未被覆盖。保存后可刷新同步。",
  "workbench.loadFailed": "无法加载 AI辅助翻译工作台",
  "rail.title": "句段",
  "rail.search": "筛选句段…",
  "rail.empty": "没有匹配的句段",
  "editor.segment": "句段",
  "editor.source": "原文",
  "editor.target": "译文",
  "editor.targetPlaceholder": "在此输入译文…",
  "editor.sameLangTip": "原文语种与目标语相同",
  "editor.sameLangTag": "同目标语",
  "editor.sameLangHint": "这段与目标语相同，可直接照抄原文。",
  "editor.copySource": "不译（复制原文）",
  "editor.copySourceDone": "已复制原文并标记完成，未写入记忆库。",
  "editor.confirm": "确认并写入翻译记忆库",
  "editor.sameAsTargetTitle": "与目标语相同",
  "editor.confirmNoTm": "确认译文（不写记忆库）",
  "editor.update": "更新译文并入库",
  "editor.updateNoTm": "更新译文（不写记忆库）",
  "editor.next": "下一句",
  "editor.prev": "上一句",
  "editor.save": "保存草稿",
  "editor.unsaved": "未保存",
  "editor.chars": "字符",
  "editor.hint": "⌘/Ctrl + Enter 确认 · Alt + ↑/↓ 切换",
  "editor.emptyTarget": "请先输入译文",
  "editor.done": "全部句段已确认",
  "editor.confirmedAt": "确认于",
  "editor.suggestion": "预翻译结果",
  "editor.revise": "AI 重译",
  "editor.reviseHint": "结合项目与文档翻译预设、术语库，以及前面几条已译句段重新翻译。",
  "editor.reviseRun": "重新生成译文建议",
  "editor.revising": "正在重译…",
  "editor.reviseAt": "{time} 生成 · {model}",
  "editor.reviewTitle": "AI 审校",
  "editor.reviewHint": "留空时审校译文栏里的当前内容，也可以粘贴一段译文来审。",
  "editor.reviewIssue": "问题 · {code}",
  "editor.reviewMs": "{ms} ms",
  "editor.reviewNote": "回填只改草稿，保存后才写入文档。",
  "editor.reviewEmpty": "点上面的按钮，针对当前句段给出审校意见。",
  "editor.adopt": "采纳",
  "editor.adoptHint": "把建议填入译文，保留它的来源",
  "editor.remaining": "句待确认",
  "status.translated": "已译待确认",
  "rail.filter.all": "全部",
  "rail.filter.pending": "待译",
  "rail.filter.translated": "已译待确认",
  "rail.filter.confirmed": "已确认",
  "rail.filter.risk": "高风险",
  "rail.clearPretranslated": "清理预翻译",
  "rail.clearPretranslatedHint": "清空未确认的预翻译与自动填充译文，保留人工草稿和已确认句段",
  "modal.confirm.clearPretranslatedTitle": "清理预翻译译文？",
  "modal.confirm.clearPretranslatedMessage": "将清空当前文档中 {count} 句未确认的预翻译译文（MT {mt}、TM {tm}、自动传播 {auto}）。已确认句段和人工编辑的译文不会受影响；TM 中已保存的内容也不会删除。清理后这些句段回到未翻译状态，且无法撤销。",
  "modal.confirm.clearPretranslatedConfirm": "清理 {count} 句",
  "toast.pretranslatedCleared": "已清理 {count} 句预翻译译文",
  "toast.nothingToClear": "没有可清理的未确认预翻译",
  "rail.confirmAll": "全部确认",
  "rail.confirmAllHint": "确认当前所有「已译待确认」句段并写入翻译记忆",
  "rail.confirmAllMessage": "将确认 {count} 个已译待确认句段并写入翻译记忆，句段译文不会经过逐句复核。确定继续？",
  "toast.confirmedMany": "已确认 {count} 段",
  "qa.warn": "检查提醒",
  "qa.exportBanner": "导出前检查发现 {count} 条提醒（不影响导出）：",
  "qa.counts": "占位符 {placeholder} · 数字 {number} · 术语 {term} · 空译文 {empty}",
  "qa.code.PLACEHOLDER_MISSING": "占位符缺失",
  "qa.code.NUMBER_MISMATCH": "数字不一致",
  "qa.code.TERM_NOT_USED": "术语未使用",
  "qa.code.EMPTY_TARGET": "空译文",
  "toast.suggestionAdopted": "已采纳建议",
  "pretranslate.start": "预翻译",
  "editor.noSuggestion": "暂无建议，可直接翻译，或让 AI 助理先出一版",
  "editor.baselineHint": "中间栏是 AI 翻译或 AI 助理的第一版译稿，右侧可以对照着改",
  "pretranslate.title": "用翻译记忆与 AI 翻译先整篇翻一遍，之后逐句审校",
  "pretranslate.running": "预翻译中",
  "pretranslate.cancel": "停止预翻译",
  "pretranslate.begin": "开始预翻译",
  "pretranslate.total": "总句段",
  "pretranslate.confirmed": "已确认",
  "pretranslate.translated": "已预译",
  "pretranslate.pending": "待译",
  "pretranslate.stopped": "本次已翻 {filled} 段，剩余 {left} 段；已翻的译文已经保存。",
  "pretranslate.failedLine": "其中 {count} 段没能生成建议，可以重试。",
  "pretranslate.continue": "继续预翻译",
  "pretranslate.inboxHint": "中转站文档第一次运行会先确认上下文范围。",
  "toast.preDone": "预翻译完成，填充 {count} 段",
  "toast.preCancelled": "已停止预翻译",
  "toast.preFailed": "预翻译结束，{count} 段失败",
  "empty.title": "开始一次 CAT 翻译",
  "load.failed": "加载工作台失败",
  "load.slow": "插件的请求超过 12 秒没有返回，可能后台任务卡住或宿主未响应。",
  "empty.backToProject": "← 返回项目",
  "empty.openDocs": "打开已有文档",
  "empty.desc": "粘贴文本、拖入文件，或加载演示文档。AI辅助翻译会把源文切成句段，并同时查询翻译记忆与术语库；确认译文后自动入库。",
  "empty.paste": "粘贴文本",
  "empty.file": "导入文件",
  "empty.textPlaceholder": "在此粘贴源文本…",
  "empty.create": "创建文档",
  "empty.demo": "加载演示文档",
  "empty.demoHint": "没有素材？",
  "empty.drop": "拖入文件，或点击选择",
  "empty.formats": "支持 TXT · Markdown · DOCX · EPUB · TMX · CSV · SRT · VTT · PO · XLIFF · HTML · MHTML · JSON · RTF · XLSX · PPTX · DOC · XLS · PPT（旧版 Office 需本机安装 Office）",
  "empty.features.tm": "翻译记忆",
  "empty.features.tmDesc": "精确 + 模糊匹配",
  "empty.features.glossary": "术语库",
  "empty.features.glossaryDesc": "命中高亮与提示",
  "empty.features.mt": "AI 翻译",
  "empty.features.mtDesc": "可配置兼容接口",
  "modal.import.title": "导入文件",
  "modal.import.submit": "导入文件",
  "modal.import.submitMany": "导入 {count} 个文件",
  "modal.import.pickedMany": "已选 {count} 个文件",
  "modal.import.limits": "可多选，最多 20 个文件、合计 800 万字符；单文件超过 28 MB 或超长时会跳过。导入按顺序进行。",
  "modal.import.duplicate": "已存在同名同内容的文档「{name}」。仍然导入一篇副本吗？",
  "modal.import.duplicateDetail": "已存在的那篇在「{project}」里。副本与它各自独立，之后的译文不会合并。",
  "modal.import.stillImport": "仍然导入",
  "modal.import.importing": "正在导入 {done}/{total} · {name}",
  "modal.import.cancel": "取消导入",
  "toast.importCancelled": "已取消导入：成功 {done} 篇，剩余 {rest} 篇未导入",
  "projects.assignedMany": "已加入项目（{count} 篇）",
  "projects.pickMany": "把 {count} 篇文档放入：",
  "projects.langMismatchPick": "语言对不同，不能加入",
  "modal.import.skipped": "{count} 个文件已跳过：{names}",
  "modal.import.nameNote": "已选择 {count} 个文件，名称在下方列表里逐个确认或修改。",
  "modal.import.listHint": "已识别 {count} 个文件，取消勾选可跳过；名称与语言确认后再导入。",
  "modal.import.previewing": "正在识别文档语言…",
  "modal.import.langDetected": "识别为 {lang}",
  "modal.import.langMismatch": "与项目源语言不一致（{lang}）",
  "modal.import.confLow": "把握不大",
  "modal.import.progress": "正在导入 {done}/{total}…",
  "modal.new.joinProject": "加入当前项目：{name}",
  "modal.new.title": "新建文档",
  "modal.new.name": "文档名称",
  "modal.clearPaste": "清除本次粘贴",
  "modal.clearFiles": "清除已选文件",
  "modal.clearedPaste": "已清空本次粘贴的内容",
  "modal.clearedFiles": "已清空已选文件",
  "modal.undoClear": "撤销",
  "modal.new.namePlaceholder": "例如：产品手册",
  "modal.new.sourceLang": "源语言",
  "modal.new.targetLang": "目标语言",
  "modal.new.create": "创建文档",
  "modal.new.importing": "正在导入…",
  "modal.new.dropHint": "TXT · Markdown · DOCX · EPUB · TMX · CSV · SRT · VTT · PO · XLIFF · HTML · MHTML · JSON · RTF · XLSX · PPTX · DOC · XLS · PPT",
  "modal.new.csvSource": "CSV 源文列",
  "modal.new.csvTarget": "CSV 译文列",
  "modal.new.csvColumnPlaceholder": "列名或列号，例如 Source / 2",
  "modal.new.csvHint": "可选。留空时自动识别 Source/Target 表头，或使用前两列。",
  "modal.new.sample": "没有素材？",
  "modal.new.demo": "加载演示文档",
  "panel.title": "CAT 助手",
  "panel.collapse": "收起 Cat 助手",
  "panel.expand": "展开 Cat 助手",
  "panel.live": "实时",
  "libraries.open": "管理挂载的资源库",
  "libraries.short": "资源库",
  "libraries.defaultTm": "默认写入",
  "libraries.defaultGlossary": "默认新增",
  "libraries.created": "库已创建并自动挂载",
  "libraries.renamed": "库已重命名",
  "libraries.deleted": "库已删除",
  "libraries.mountSaved": "挂载设置已保存",
  "panel.tm": "翻译记忆库",
  "panel.glossary": "术语库",
  "panel.currentMatches": "当前句段匹配",
  "panel.searchResults": "搜索结果",
  "panel.searchPlaceholder": "搜索翻译记忆库…",
  "panel.search": "搜索",
  "panel.noMatches": "没有匹配结果。确认句段后会自动写入翻译记忆库。",
  "panel.noCurrentMatches": "当前句段暂无匹配。确认译文后即可复用。",
  "match.exact": "精确",
  "match.near_exact": "近似精确",
  "match.high_fuzzy": "高模糊",
  "match.medium_fuzzy": "中模糊",
  "match.low_fuzzy": "低模糊",
  "match.context": "上下文匹配",
  "panel.contextPrev": "上文",
  "panel.contextNext": "下文",
  "panel.apply": "应用",
  "panel.importTmx": "导入 TMX",
  "panel.clearTm": "清空翻译记忆库",
  "panel.tmHint": "确认句段时自动写入；模糊阈值可在「插件设置 → 翻译记忆」中调整。",
  "panel.termHits": "本句命中",
  "panel.noHits": "本句暂无术语命中",
  "panel.cancel": "取消",
  "panel.delete": "删除",
  "panel.edit": "编辑",
  "panel.saveEntry": "保存修改",
  "panel.importCsv": "导入 CSV/TSV",
  "panel.clearGlossary": "清空术语库",
  "panel.reviewRun": "审校当前句段",
  "panel.reviewRunning": "审校中…",
  "panel.reviewPaste": "粘贴一条译文来审（可留空）",
  "panel.reviewClean": "没有发现问题",
  "panel.reviewApply": "回填译文",
  "panel.reviewClear": "清除",
  "panel.reviewApplied": "已回填到译文栏，记得保存。",
  "panel.copy": "复制",
  "panel.reviseReady": "已生成重译建议",
  "panel.reviseApplied": "已把重译填进译文栏（未保存）",
  "mt.mock": "离线术语替换",
  "modal.export.title": "导出",
  "modal.export.desc": "导出当前文档。双语格式保留原文与译文对照，仅译文格式适合直接交付。",
  "modal.export.bilingual": "双语对照",
  "modal.export.target": "仅译文",
  "modal.export.current": "当前文档",
  "modal.export.bilingualMd": "Markdown 表格",
  "modal.export.bilingualCsv": "CSV 表格",
  "modal.export.tmx": "TMX 记忆交换",
  "modal.export.targetTxt": "纯文本",
  "modal.export.targetMd": "Markdown",
  "modal.export.docx": "Word DOCX",
  "modal.export.bilingualDocx": "双语审校稿 DOCX",
  "modal.export.bilingualXlsx": "双语对照 XLSX",
  "modal.export.docxGroup": "保留源格式",
  "modal.export.epub": "EPUB 电子书",
  "modal.export.epubGroup": "保留源排版",
  "modal.export.json": "文档 JSON",
  "modal.export.subtitleGroup": "字幕",
  "modal.export.localizationGroup": "本地化交换",
  "modal.export.srt": "SRT 字幕",
  "modal.export.vtt": "WebVTT 字幕",
  "modal.export.po": "PO 本地化",
  "modal.export.appleStrings": ".strings 字符串",
  "modal.export.appleStringsdict": ".stringsdict 复数",
  "modal.export.android": "Android strings.xml",
  "modal.export.resx": ".resx 资源",
  "modal.export.arb": "ARB 应用资源",
  "modal.export.yaml": "YAML 本地化",
  "modal.export.properties": ".properties 属性",
  "modal.export.xliff": "XLIFF 1.2",
  "modal.export.xliffReview": "XLIFF 审校包",
  "modal.export.reviewImport": "回填审校包",
  "modal.export.reviewImportHint": "选择外部返回的 XLIFF 审校包，只更新能按 id 或源文对上的句段。",
  "toast.reviewApplied": "审校包已回填 {applied} 段，{unmatched} 段未匹配",
  "modal.export.xliff2": "XLIFF 2.0",
  "modal.export.sdlxliff": "SDL XLIFF（基础）",
  "modal.export.webGroup": "网页与结构化文本",
  "modal.export.officeGroup": "办公文档",
  "modal.export.html": "HTML 网页",
  "modal.export.jsonTree": "JSON（保留结构）",
  "modal.export.rtf": "RTF 富文本",
  "modal.export.xlsx": "Excel XLSX",
  "modal.export.pptx": "PowerPoint PPTX",
  "modal.settings.title": "AI 辅助翻译 · 设置",
  "modal.settings.ui": "界面",
  "modal.settings.uiLanguage": "界面语言",
  "modal.settings.uiAuto": "跟随 DSH 语言",
  "modal.settings.uiHint": "只影响 AI辅助翻译界面，不会改变文档的源语言和目标语言。",
  "modal.settings.startAtHome": "总是从欢迎页开始",
  "modal.settings.startAtHomeHint": "默认关闭：工作台会回到你上次停留的项目、文档或库。打开后每次都从欢迎页开始。",
  "modal.settings.languages": "语言",
  "modal.settings.languagesHint": "只决定新建文档的默认语言，不改动已有文档。",
  "modal.settings.preprocess": "预处理",
  "modal.settings.preprocessHint": "在导入切句之前清理源文，占位符与标点不会被改写。",
  "modal.settings.pre.normalizeWhitespace": "折叠多余空格与制表符",
  "modal.settings.pre.stripInvisible": "移除零宽字符与控制字符",
  "modal.settings.pre.collapseBlankLines": "合并连续空行",
  "modal.settings.tm": "翻译记忆",
  "modal.settings.fuzzy": "模糊匹配阈值",
  "modal.settings.fuzzyHint": "低于 70% 的匹配通常只共享虚词，改起来比重译更慢；70% 是主流 CAT 工具的默认值。",
  "modal.settings.resetDefault": "恢复默认",
  "modal.settings.limit": "返回匹配数",
  "modal.settings.mtModeRoute": "DSH 模型路由",
  "modal.settings.mtModeLocal": "本地端点（OpenAI 兼容）",
  "modal.settings.mtModeHint": "本地端点只接管 AI 翻译（预翻译与重译）。AI 审校、AI 助理与温度在 AI 控制台里设置，可按项目覆盖全局。",
  "modal.settings.mt": "AI 翻译",
  "modal.settings.provider": "模型路由",
  "modal.settings.routeHint": "AI辅助翻译只保存路由名和模型；API Key 由 DSH 凭据服务解析，AI辅助翻译不接触。",
  "modal.settings.routeMissing": "已失效的路由",
  "modal.settings.noRoutes": "未检测到可用的 DSH 模型路由，当前使用术语替换（离线）。",
  "modal.settings.noModels": "该路由没有可用模型",
  "modal.settings.wrapperRoute": "图像识别路由，文本翻译不可用",
  "modal.settings.model": "模型",
  "modal.settings.aiTitle": "AI 审校、AI 助理与模型路由",
  "modal.settings.aiHint": "AI 翻译的温度、AI 审校与 AI 助理的路由、功能开关、上下文条数和注入内容，都在 AI 控制台里设置；可按项目覆盖全局。",
  "modal.settings.openConsole": "打开 AI 控制台",
  "modal.settings.save": "保存设置",
  "modal.settings.cancel": "取消",
  "modal.settings.mockHint": "离线术语替换：不联网，只使用术语库。",
  "modal.confirm.title": "确认操作",
  "modal.confirm.clearTm": "清空当前挂载的翻译记忆库？未挂载的库不受影响。此操作无法撤销。",
  "modal.confirm.clearGlossary": "清空当前挂载的术语？未挂载的库不受影响。此操作无法撤销。",
  "modal.confirm.deleteTerm": "删除术语",
  "modal.confirm.deleteTm": "删除翻译记忆库条目",
  "modal.confirm.ok": "确认",
  "modal.gotIt": "知道了",
  "modal.languageMismatch": "该文档与目标项目的语言对不一致，无法移入。",
  "modal.confirm.cancel": "取消",
  "toast.confirmed": "句段已确认并写入翻译记忆库",
  "toast.created": "文档已创建",
  "toast.docClosed": "文档已关闭，可在首页「继续工作」或项目页重新打开",
  "toast.documentMissing": "这篇文档已不存在，列表已刷新。",
  "toast.docDeleted": "文档已删除",
  "toast.docsCleared": "已清理 {count} 个已关闭文档",
  "toast.docAlreadyOpen": "该文档已在工作台打开",
  "toast.imported": "导入完成",
  "toast.importedMany": "已导入 {count} 个文件",
  "toast.importedManyPartial": "已导入 {done} 个，{failed} 个失败",
  "toast.importedManyFailed": "导入失败：{names}",
  "toast.draftSaved": "草稿已保存",
  "toast.draftRestored": "已恢复未确认的草稿",
  "toast.termSaved": "术语已保存",
  "toast.termDeleted": "术语已删除",
  "toast.tmUpdated": "翻译记忆库条目已更新",
  "toast.tmDeleted": "翻译记忆库条目已删除",
  "toast.tmImported": "TMX 已导入",
  "toast.tmxMarkupLost": "TMX 已导入；{count} 个内联占位符/格式标签已按纯文本处理，格式信息丢失。",
  "toast.glossaryImported": "术语已导入",
  "toast.tmCleared": "翻译记忆库已清空",
  "toast.glossaryCleared": "术语库已清空",
  "toast.settingsSaved": "设置已保存",
  "toast.exported": "文件已导出",
  "toast.importUndone": "已撤销本次导入，删除 {count} 篇。",
  "toast.importUndoNothing": "这些文档已不属于本次导入，无法撤销。",
  "toast.importUndoKept": "已跳过 {count} 篇有译文的文档，未删除。",
  "toast.copied": "已复制到剪贴板",
  "toast.mtReady": "译文建议已生成",
  "nav.libraries": "资源库",
  "library.title": "翻译记忆与术语库",
  "library.tmTab": "翻译记忆",
  "library.glossaryTab": "术语库",
  "library.scope": "搜索范围",
  "library.scopeAll": "全部库",
  "library.search": "搜索原文或译文…",
  "library.language": "全部语言",
  "library.pageSize": "每页",
  "library.pageInfo": "第 {start}–{end} 条 / 共 {total} 条",
  "library.prev": "上一页",
  "library.next": "下一页",
  "library.empty": "这个库里还没有条目。",
  "library.noMatch": "没有匹配的条目。",
  "library.add": "新增",
  "library.import": "导入",
  "library.export": "导出",
  "library.clear": "清空",
  "tm.maintain.dedupe": "去重",
  "tm.maintain.prune": "清理空译文",
  "tm.maintain.dedupeHint": "将删除 {count} 条重复条目，保留最新一条。",
  "tm.maintain.pruneHint": "将删除 {count} 条空译文条目。",
  "tm.maintain.done": "TM 维护完成：{count} 条",
  "library.newLibrary": "新建库",
  "library.rename": "重命名",
  "library.deleteLibrary": "删除库",
  "library.deleteLibraryMessage": "删除「{name}」？库里的条目也会一起删除。",
  "library.colSource": "原文",
  "library.colTarget": "译文",
  "library.colNote": "备注",
  "library.colContext": "上下文",
  "library.colLang": "语言",
  "library.colCase": "区分大小写",
  "library.colUpdated": "更新时间",
  "library.detail": "条目详情",
  "library.closePanel": "关闭",
  "library.saveAndClose": "保存并关闭",
  "library.deleteEntry": "删除条目",
  "library.entryCreated": "已新增条目",
  "library.entrySaved": "已保存",
  "library.entryDeleted": "已删除",
  "library.exported": "已导出",
  "library.ioHintImport": "选择要导入的文件与目标库。",
  "library.ioHintExport": "选择导出格式与来源库。",
  "library.ioLibrary": "目标库",
  "library.ioSource": "来源库",
  "library.ioFormat": "格式",
  "library.ioFile": "文件",
  "library.ioChooseFile": "选择文件…",
  "library.ioNoFile": "尚未选择文件",
  "library.caseSensitiveHint": "区分大小写时只匹配完全一致的写法。",
  "library.noDocHint": "不用打开文档也能管理库。",
  "rail.pageInfo": "第 {start}–{end} 条 / 共 {total} 条",
  "rail.goto": "跳到编号",
  "rail.gotoInvalid": "编号超出范围。",
  "panel.searchInLibrary": "在库中搜索",
  "panel.viewAll": "在库页面查看全部",
  "panel.glossaryMatchesOnly": "这里只显示当前句段命中的术语。",
  "nav.align": "对齐",
  "align.title": "对齐两个文件",
  "align.hint": "分别放入源文件和译文文件，AI辅助翻译会按段落逐句配对。两个文件可以是完全不同的语言。",
  "align.sourceFile": "源文件",
  "align.targetFile": "译文文件",
  "align.pick": "未选择文件",
  "align.choose": "选择",
  "align.chars": "{count} 字符",
  "align.run": "开始对齐",
  "align.running": "对齐中…",
  "align.needFiles": "请先选择源文件和译文文件。",
  "align.readError": "读取文件失败。",
  "align.sourceLang": "源语言（可选）",
  "align.targetLang": "目标语言（可选）",
  "align.langHint": "可留空；例如 zh-CN、en",
  "align.tm": "写入翻译记忆库",
  "align.tmHint": "对齐结果写入这个翻译记忆库",
  "align.tmOption": "翻译记忆库：{name}",
  "align.noTm": "暂无已挂载的翻译记忆库",
  "align.stats": "高置信 {high} · 待确认 {medium} · 可疑 {low}",
  "align.unpairedSource": "未配对原文",
  "align.unpairedTarget": "未配对译文",
  "align.blocked": "文件较大，已按段落分块对齐，结果可能不如整体对齐稳定。",
  "align.confidence": "置信度",
  "align.merge": "与下一行合并",
  "align.split": "按换行拆开",
  "align.remove": "删除这一行",
  "align.write": "写入翻译记忆库",
  "align.writeCount": "写入选中的 {count} 条",
  "align.writeMessage": "将写入 {count} 条，完全相同的条目会被跳过。",
  "align.written": "已写入 {written} 条，跳过 {skipped} 条。",
  "align.nothing": "没有可写入的行。",
  "rail.propagate": "铺满重复句段",
  "rail.propagateMessage": "把已有译文填到本文档中其它相同原文的句段（已确认的不会动）。",
  "toast.propagated": "已铺满 {count} 个句段。",
  "term.title": "术语候选",
  "term.hint": "候选包含重复出现的术语和只出现一次的专名；专名需人工确认后才入库。",
  "term.extract": "从文档提取术语",
  "term.empty": "没有找到候选术语。",
  "term.add": "加入术语库",
  "term.added": "已加入 {added} 条术语。",
  "term.noDoc": "先打开一个文档再提取术语。",
  "term.inLibrary": "已有",
  "term.proper": "专名",
  "usage.badge": "用量",
  "usage.title": "用量统计",
  "usage.requests": "请求次数",
  "usage.today": "今日合计",
  "usage.total": "累计合计",
  "usage.todayCost": "今日预估",
  "usage.totalCost": "累计预估",
  "usage.tier": "当前时段",
  "usage.peak": "峰时",
  "usage.offPeak": "谷时",
  "usage.pricing": "价目版本",
  "usage.costNote": "按 DeepSeek 官方价格估算，仅供参考；已计入缓存命中价与峰谷折扣，不含法定节假日例外。",
  "usage.costFrom": "费用自 {time} 起统计。",
  "usage.unpriced": "不计价",
  "usage.byPurpose": "按用途",
  "usage.byRoute": "按模型路由",
  "usage.recent": "最近调用",
  "usage.empty": "还没有模型调用记录。做一次翻译或 AI 对话后，这里会显示 token 消耗。",
  "usage.refresh": "刷新",
  "usage.close": "关闭",
  "usage.loadError": "无法读取用量数据：",
  "usage.tip": "只统计 AI辅助翻译插件自己发出的模型请求（AI 翻译、AI 重译、AI 审校、AI 对话）；这些请求不计入 DSH 会话的上下文用量。",
  "usage.purpose.mt": "单段翻译",
  "usage.purpose.mtBatch": "批量预翻译",
  "usage.purpose.chat": "AI 对话",
  "usage.purpose.review": "AI 审校",
  "usage.purpose.other": "其它",
  "usage.unknown": "未知",
  "usage.tooltip": "今日 {today} tokens · 累计 {total} tokens · {count} 次请求"
};
var EN = {
  "app.title": "AI Translation",
  "app.subtitle": "translation workbench",
  "nav.new": "New",
  "nav.import": "Import",
  "nav.export": "Export",
  "nav.settings": "Settings",
  "nav.more": "More",
  "doc.cleanTitle": "Closed documents",
  "doc.cleanHint": "These documents are closed but still stored in AI Translation. Deleting one permanently removes the document and its segments.",
  "doc.cleanAll": "Delete all closed documents",
  "doc.cleanAllMessage": "Permanently delete all {count} closed documents? This cannot be undone.",
  "doc.cleanEmpty": "No closed documents.",
  "doc.delete": "Delete document",
  "doc.deleteTitle": "Delete document",
  "doc.deleteMessage": "Permanently delete “{name}”? Its segments will also be deleted.",
  "tabs.title": "Open documents",
  "tabs.close": "Close document",
  "tabs.new": "New page",
  "tabs.openCount": "Open {count}",
  "tabs.openList": "Open documents",
  "tabs.restTabs": "{count} more",
  "status.pending": "Pending",
  "status.confirmed": "Confirmed",
  "common.loading": "Loading workbench…",
  "common.retry": "Retry",
  "common.refresh": "Refresh",
  "storage.saveFailed": "Save failed: ",
  "storage.stale": "Data changed in another window or by the AI assistant; your draft was kept. Save, then refresh to sync.",
  "workbench.loadFailed": "Could not load the AI Translation workbench",
  "rail.title": "Segments",
  "rail.search": "Filter segments…",
  "rail.empty": "No matching segments",
  "editor.segment": "Segment",
  "editor.source": "Source",
  "editor.target": "Target",
  "editor.targetPlaceholder": "Type the translation…",
  "editor.sameLangTip": "The source text is already in the target language",
  "editor.sameLangTag": "target language",
  "editor.sameLangHint": "This segment is already in the target language; you can copy the source as it is.",
  "editor.copySource": "Copy source (no translation)",
  "editor.copySourceDone": "Copied the source and marked it done; nothing was added to translation memory.",
  "editor.confirm": "Confirm & add to translation memory",
  "editor.sameAsTargetTitle": "Same as the target language",
  "editor.confirmNoTm": "Confirm without translation memory",
  "editor.update": "Update & add to TM",
  "editor.updateNoTm": "Update without TM",
  "editor.next": "Next",
  "editor.prev": "Previous",
  "editor.save": "Save draft",
  "editor.unsaved": "unsaved",
  "editor.chars": "chars",
  "editor.hint": "⌘/Ctrl + Enter confirm · Alt + ↑/↓ navigate",
  "editor.emptyTarget": "Enter a translation first",
  "editor.done": "All segments confirmed",
  "editor.confirmedAt": "Confirmed",
  "editor.suggestion": "Pre-translation",
  "editor.revise": "AI re-translation",
  "editor.reviseHint": "Re-translate with the project/document translation presets, glossary hits and the preceding translated segments.",
  "editor.reviseRun": "Regenerate suggestion",
  "editor.revising": "Re-translating…",
  "editor.reviseAt": "Generated {time} · {model}",
  "editor.reviewTitle": "AI review",
  "editor.reviewHint": "Leave empty to review the target field, or paste a translation to review instead.",
  "editor.reviewIssue": "Issue · {code}",
  "editor.reviewMs": "{ms} ms",
  "editor.reviewNote": "Filling back edits the draft only; save to persist.",
  "editor.reviewEmpty": "Run a review to get an opinion on this segment.",
  "editor.adopt": "Adopt",
  "editor.adoptHint": "Fill the target with this suggestion and keep its origin",
  "editor.remaining": "to review",
  "status.translated": "Translated, unconfirmed",
  "rail.filter.all": "All",
  "rail.filter.pending": "To translate",
  "rail.filter.translated": "Translated, unconfirmed",
  "rail.filter.confirmed": "Confirmed",
  "rail.filter.risk": "High risk",
  "rail.clearPretranslated": "Clear pretranslated",
  "rail.clearPretranslatedHint": "Clear unconfirmed pretranslated and auto-filled targets; manual drafts and confirmed segments are kept",
  "modal.confirm.clearPretranslatedTitle": "Clear pretranslated targets?",
  "modal.confirm.clearPretranslatedMessage": "This will clear {count} unconfirmed pretranslated target(s) in the current document (MT {mt}, TM {tm}, auto-propagated {auto}). Confirmed segments and manually edited targets are not affected, and saved TM entries are not deleted. The cleared segments return to untranslated and this cannot be undone.",
  "modal.confirm.clearPretranslatedConfirm": "Clear {count} segment(s)",
  "toast.pretranslatedCleared": "Cleared {count} pretranslated target(s)",
  "toast.nothingToClear": "No unconfirmed pretranslated targets to clear",
  "rail.confirmAll": "Confirm all",
  "rail.confirmAllHint": "Confirm every translated-but-unconfirmed segment and write them to translation memory",
  "rail.confirmAllMessage": "Confirm {count} translated-but-unconfirmed segments into translation memory without reviewing each one. Continue?",
  "toast.confirmedMany": "Confirmed {count} segment(s)",
  "qa.warn": "Review note",
  "qa.exportBanner": "Pre-export check found {count} note(s) — export is not blocked:",
  "qa.counts": "placeholders {placeholder} · numbers {number} · terms {term} · empty {empty}",
  "qa.code.PLACEHOLDER_MISSING": "placeholder missing",
  "qa.code.NUMBER_MISMATCH": "number mismatch",
  "qa.code.TERM_NOT_USED": "term unused",
  "qa.code.EMPTY_TARGET": "empty target",
  "toast.suggestionAdopted": "Suggestion adopted",
  "pretranslate.start": "Pre-translate",
  "editor.noSuggestion": "No suggestion yet — translate directly, or ask the AI assistant for a first draft",
  "editor.baselineHint": "The middle column is a first draft from AI translation or the assistant; edit against it on the right",
  "pretranslate.title": "Draft the whole document from translation memory and AI translation, then review segment by segment",
  "pretranslate.running": "Pre-translating",
  "pretranslate.cancel": "Stop pre-translation",
  "pretranslate.begin": "Start pre-translation",
  "pretranslate.total": "Segments",
  "pretranslate.confirmed": "Confirmed",
  "pretranslate.translated": "Pre-translated",
  "pretranslate.pending": "Pending",
  "pretranslate.stopped": "Stopped after {filled} segments; {left} left. Filled segments are already saved.",
  "pretranslate.failedLine": "{count} segments could not be filled; you can retry.",
  "pretranslate.continue": "Continue",
  "pretranslate.inboxHint": "The first run on an unfiled document asks to confirm the context range.",
  "toast.preDone": "Pre-translation finished, {count} segment(s) filled",
  "toast.preCancelled": "Pre-translation stopped",
  "toast.preFailed": "Pre-translation finished, {count} segment(s) failed",
  "empty.title": "Start a CAT translation",
  "load.failed": "Failed to load the workbench",
  "load.slow": "The plugin request did not return within 12 seconds; a background task may be stuck.",
  "empty.backToProject": "← Back to projects",
  "empty.openDocs": "Open an existing document",
  "empty.desc": "Paste text, drop a file, or load the demo. AI Translation splits the source into segments, queries translation memory and glossary hits, and stores each confirmed pair in TM.",
  "empty.paste": "Paste text",
  "empty.file": "Import file",
  "empty.textPlaceholder": "Paste source text here…",
  "empty.create": "Create document",
  "empty.demo": "Load demo document",
  "empty.demoHint": "No material?",
  "empty.drop": "Drop a file, or click to choose",
  "empty.formats": "TXT · Markdown · DOCX · EPUB · TMX · CSV · SRT · VTT · PO · XLIFF · HTML · MHTML · JSON · RTF · XLSX · PPTX · DOC · XLS · PPT",
  "empty.features.tm": "Translation memory",
  "empty.features.tmDesc": "Exact + fuzzy matching",
  "empty.features.glossary": "Glossary",
  "empty.features.glossaryDesc": "Highlighted term hits",
  "empty.features.mt": "AI translation",
  "empty.features.mtDesc": "Configurable endpoint",
  "modal.import.title": "Import file",
  "modal.import.submit": "Import file",
  "modal.import.submitMany": "Import {count} files",
  "modal.import.pickedMany": "{count} files selected",
  "modal.import.limits": "Select several files: up to 20 files and 8M characters per batch. Files over 28 MB or too long are skipped. Imports run one at a time.",
  "modal.import.duplicate": 'A document named "{name}" with identical content already exists. Import a copy anyway?',
  "modal.import.duplicateDetail": 'The existing copy is in "{project}". A new copy stays independent: its translations are never merged into it.',
  "modal.import.stillImport": "Import anyway",
  "modal.import.importing": "Importing {done}/{total} · {name}",
  "modal.import.cancel": "Cancel import",
  "toast.importCancelled": "Import cancelled: {done} added, {rest} skipped",
  "projects.assignedMany": "Added to the project ({count} documents)",
  "projects.pickMany": "Put {count} documents into:",
  "projects.langMismatchPick": "different language pair",
  "modal.import.skipped": "{count} file(s) skipped: {names}",
  "modal.import.nameNote": "{count} files selected. Confirm or edit each name in the list below.",
  "modal.import.listHint": "{count} file(s) detected. Uncheck to skip; confirm names and languages before importing.",
  "modal.import.previewing": "Detecting document languages…",
  "modal.import.langDetected": "Detected {lang}",
  "modal.import.langMismatch": "Differs from the project source language ({lang})",
  "modal.import.confLow": "low confidence",
  "modal.import.progress": "Importing {done}/{total}…",
  "modal.new.joinProject": "Add to current project: {name}",
  "modal.new.title": "New document",
  "modal.new.name": "Document name",
  "modal.clearPaste": "Clear pasted text",
  "modal.clearFiles": "Clear selected files",
  "modal.clearedPaste": "Pasted text cleared",
  "modal.clearedFiles": "Selected files cleared",
  "modal.undoClear": "Undo",
  "modal.new.namePlaceholder": "e.g. Product handbook",
  "modal.new.sourceLang": "Source language",
  "modal.new.targetLang": "Target language",
  "modal.new.create": "Create document",
  "modal.new.importing": "Importing…",
  "modal.new.dropHint": "TXT · Markdown · DOCX · EPUB · TMX · CSV · SRT · VTT · PO · XLIFF · HTML · MHTML · JSON · RTF · XLSX · PPTX · DOC · XLS · PPT",
  "modal.new.csvSource": "CSV source column",
  "modal.new.csvTarget": "CSV target column",
  "modal.new.csvColumnPlaceholder": "Column name or number, e.g. Source / 2",
  "modal.new.csvHint": "Optional. Empty auto-detects Source/Target headers or uses the first two columns.",
  "modal.new.sample": "No material?",
  "modal.new.demo": "Load demo document",
  "panel.title": "CAT assistant",
  "panel.collapse": "Hide the Cat panel",
  "panel.expand": "Show the Cat panel",
  "panel.live": "live",
  "libraries.open": "Manage mounted resources",
  "libraries.short": "Resources",
  "libraries.defaultTm": "Default write",
  "libraries.defaultGlossary": "Default add",
  "libraries.created": "Library created and mounted",
  "libraries.renamed": "Library renamed",
  "libraries.deleted": "Library deleted",
  "libraries.mountSaved": "Mount settings saved",
  "panel.tm": "TM",
  "panel.glossary": "Glossary",
  "panel.currentMatches": "Current segment matches",
  "panel.searchResults": "Search results",
  "panel.searchPlaceholder": "Search translation memory…",
  "panel.search": "Search",
  "panel.noMatches": "No matches. Confirmed segments are added to TM automatically.",
  "panel.noCurrentMatches": "No matches for this segment yet. Confirm a translation to reuse it.",
  "match.exact": "Exact",
  "match.near_exact": "Near exact",
  "match.high_fuzzy": "High fuzzy",
  "match.medium_fuzzy": "Medium fuzzy",
  "match.low_fuzzy": "Low fuzzy",
  "match.context": "Context match",
  "panel.contextPrev": "Prev",
  "panel.contextNext": "Next",
  "panel.apply": "Apply",
  "panel.importTmx": "Import TMX",
  "panel.clearTm": "Clear TM",
  "panel.tmHint": "Confirmed segments are stored automatically; adjust the fuzzy threshold in Settings → Translation memory.",
  "panel.termHits": "Hits in this segment",
  "panel.noHits": "No glossary hits in this segment",
  "panel.cancel": "Cancel",
  "panel.delete": "Delete",
  "panel.edit": "Edit",
  "panel.saveEntry": "Save changes",
  "panel.importCsv": "Import CSV/TSV",
  "panel.clearGlossary": "Clear glossary",
  "panel.reviewRun": "Review this segment",
  "panel.reviewRunning": "Reviewing…",
  "panel.reviewPaste": "Paste a translation to review (optional)",
  "panel.reviewClean": "No issues found",
  "panel.reviewApply": "Apply to target",
  "panel.reviewClear": "Clear",
  "panel.reviewApplied": "Applied to the target box; remember to save.",
  "panel.copy": "Copy",
  "panel.reviseReady": "Re-translation ready",
  "panel.reviseApplied": "Re-translation copied into the target field (unsaved)",
  "mt.mock": "Offline glossary substitution",
  "modal.export.title": "Export",
  "modal.export.desc": "Export the current document. Bilingual formats keep source and target side by side; target-only formats are ready for delivery.",
  "modal.export.bilingual": "Bilingual",
  "modal.export.target": "Target only",
  "modal.export.current": "Current document",
  "modal.export.bilingualMd": "Markdown table",
  "modal.export.bilingualCsv": "CSV table",
  "modal.export.tmx": "TMX exchange",
  "modal.export.targetTxt": "Plain text",
  "modal.export.targetMd": "Markdown",
  "modal.export.docx": "Word DOCX",
  "modal.export.bilingualDocx": "Bilingual review DOCX",
  "modal.export.bilingualXlsx": "Bilingual XLSX",
  "modal.export.docxGroup": "Preserve source formatting",
  "modal.export.epub": "EPUB ebook",
  "modal.export.epubGroup": "Preserve source layout",
  "modal.export.json": "Document JSON",
  "modal.export.subtitleGroup": "Subtitles",
  "modal.export.localizationGroup": "Localization exchange",
  "modal.export.srt": "SRT subtitles",
  "modal.export.vtt": "WebVTT subtitles",
  "modal.export.po": "PO localization",
  "modal.export.appleStrings": ".strings strings",
  "modal.export.appleStringsdict": ".stringsdict plurals",
  "modal.export.android": "Android strings.xml",
  "modal.export.resx": ".resx resources",
  "modal.export.arb": "ARB app resources",
  "modal.export.yaml": "YAML localization",
  "modal.export.properties": ".properties",
  "modal.export.xliff": "XLIFF 1.2",
  "modal.export.xliffReview": "XLIFF review package",
  "modal.export.reviewImport": "Apply review package",
  "modal.export.reviewImportHint": "Choose an XLIFF review package. Only segments matched by id or source are updated.",
  "toast.reviewApplied": "Review applied: {applied} segments, {unmatched} unmatched",
  "modal.export.xliff2": "XLIFF 2.0",
  "modal.export.sdlxliff": "SDL XLIFF (basic)",
  "modal.export.webGroup": "Web and structured text",
  "modal.export.officeGroup": "Office documents",
  "modal.export.html": "HTML page",
  "modal.export.jsonTree": "JSON (structure preserved)",
  "modal.export.rtf": "RTF rich text",
  "modal.export.xlsx": "Excel XLSX",
  "modal.export.pptx": "PowerPoint PPTX",
  "modal.settings.title": "AI Translation · Settings",
  "modal.settings.ui": "Interface",
  "modal.settings.uiLanguage": "Interface language",
  "modal.settings.uiAuto": "Follow DSH language",
  "modal.settings.uiHint": "Changes only the AI Translation interface; document source and target languages are unaffected.",
  "modal.settings.startAtHome": "Always start from the welcome page",
  "modal.settings.startAtHomeHint": "Off by default: the workbench reopens the project, document or library you left. Turn this on to always land on the welcome page.",
  "modal.settings.languages": "Languages",
  "modal.settings.languagesHint": "Only sets the default for new documents; existing documents keep their languages.",
  "modal.settings.preprocess": "Preprocessing",
  "modal.settings.preprocessHint": "Cleans imported source text before segmentation. Placeholders and punctuation are left untouched.",
  "modal.settings.pre.normalizeWhitespace": "Collapse extra spaces and tabs",
  "modal.settings.pre.stripInvisible": "Remove zero-width and control characters",
  "modal.settings.pre.collapseBlankLines": "Merge consecutive blank lines",
  "modal.settings.tm": "Translation memory",
  "modal.settings.fuzzy": "Fuzzy-match threshold",
  "modal.settings.fuzzyHint": "Below 70% a match usually shares only function words, so editing it takes longer than retranslating. 70% is what mainstream CAT tools default to.",
  "modal.settings.resetDefault": "Reset",
  "modal.settings.limit": "Matches returned",
  "modal.settings.mtModeRoute": "DSH model route",
  "modal.settings.mtModeLocal": "Local endpoint (OpenAI-compatible)",
  "modal.settings.mtModeHint": "The local endpoint only covers AI translation (pre-translation and re-translation). AI review, the assistant and temperature live in the AI console, per project or global.",
  "modal.settings.mt": "AI translation",
  "modal.settings.provider": "Model route",
  "modal.settings.routeHint": "AI Translation stores only the route and model name; DSH resolves the API key, which AI Translation never sees.",
  "modal.settings.routeMissing": "Route no longer available",
  "modal.settings.noRoutes": "No usable DSH model route was found. AI Translation will use offline glossary substitution.",
  "modal.settings.noModels": "This route has no available models",
  "modal.settings.wrapperRoute": "Vision wrapper route; not usable for text translation",
  "modal.settings.model": "Model",
  "modal.settings.aiTitle": "AI review, assistant and model routes",
  "modal.settings.aiHint": "Temperature, review and assistant routes, feature switches, context windows and injected content all live in the AI console, per project or global.",
  "modal.settings.openConsole": "Open AI console",
  "modal.settings.save": "Save settings",
  "modal.settings.cancel": "Cancel",
  "modal.settings.mockHint": "Offline glossary substitution: no network, glossary only.",
  "modal.confirm.title": "Confirm",
  "modal.confirm.clearTm": "Clear the currently mounted translation memories? Unmounted libraries are not affected. This cannot be undone.",
  "modal.confirm.clearGlossary": "Clear the currently mounted glossary terms? Unmounted libraries are not affected. This cannot be undone.",
  "modal.confirm.deleteTerm": "Delete term",
  "modal.confirm.deleteTm": "Delete TM entry",
  "modal.confirm.ok": "Confirm",
  "modal.gotIt": "Got it",
  "modal.languageMismatch": "The language pair of this document does not match the target project, so it cannot be moved in.",
  "modal.confirm.cancel": "Cancel",
  "toast.confirmed": "Segment confirmed and written to TM",
  "toast.created": "Document created",
  "toast.docClosed": "Document closed; reopen it from Continue on the home page or from its project",
  "toast.documentMissing": "That document no longer exists; the list was refreshed.",
  "toast.docDeleted": "Document deleted",
  "toast.docsCleared": "Cleared {count} closed documents",
  "toast.docAlreadyOpen": "This document is already open in the workbench",
  "toast.imported": "Import complete",
  "toast.importedMany": "Imported {count} files",
  "toast.importedManyPartial": "Imported {done}, {failed} failed",
  "toast.importedManyFailed": "Import failed: {names}",
  "toast.draftSaved": "Draft saved",
  "toast.draftRestored": "Restored your unsaved draft",
  "toast.termSaved": "Term saved",
  "toast.termDeleted": "Term deleted",
  "toast.tmUpdated": "TM entry updated",
  "toast.tmDeleted": "TM entry deleted",
  "toast.tmImported": "TMX imported",
  "toast.tmxMarkupLost": "TMX imported; {count} inline placeholder/format tags were flattened to plain text.",
  "toast.glossaryImported": "Glossary imported",
  "toast.tmCleared": "Translation memory cleared",
  "toast.glossaryCleared": "Glossary cleared",
  "toast.settingsSaved": "Settings saved",
  "toast.exported": "File exported",
  "toast.importUndone": "Undid this import: {count} documents removed.",
  "toast.importUndoNothing": "Those documents are no longer part of this import.",
  "toast.importUndoKept": "Skipped {count} documents that already have translations.",
  "toast.copied": "Copied to clipboard",
  "toast.mtReady": "Suggestion ready",
  "nav.libraries": "Resources",
  "library.title": "Translation memory and glossary",
  "library.tmTab": "Translation memory",
  "library.glossaryTab": "Glossary",
  "library.scope": "Search in",
  "library.scopeAll": "All libraries",
  "library.search": "Search source or target…",
  "library.language": "All languages",
  "library.pageSize": "Per page",
  "library.pageInfo": "{start}–{end} of {total}",
  "library.prev": "Previous",
  "library.next": "Next",
  "library.empty": "This library has no entries yet.",
  "library.noMatch": "No entries match.",
  "library.add": "Add",
  "library.import": "Import",
  "library.export": "Export",
  "library.clear": "Clear",
  "tm.maintain.dedupe": "Deduplicate",
  "tm.maintain.prune": "Prune empty targets",
  "tm.maintain.dedupeHint": "Delete {count} duplicate entries, keeping the newest.",
  "tm.maintain.pruneHint": "Delete {count} entries with an empty target.",
  "tm.maintain.done": "TM maintenance done: {count} entries",
  "library.newLibrary": "New library",
  "library.rename": "Rename",
  "library.deleteLibrary": "Delete library",
  "library.deleteLibraryMessage": "Delete “{name}”? Its entries will be deleted too.",
  "library.colSource": "Source",
  "library.colTarget": "Target",
  "library.colNote": "Note",
  "library.colContext": "Context",
  "library.colLang": "Language",
  "library.colCase": "Case-sensitive",
  "library.colUpdated": "Updated",
  "library.detail": "Entry detail",
  "library.closePanel": "Close",
  "library.saveAndClose": "Save and close",
  "library.deleteEntry": "Delete entry",
  "library.entryCreated": "Entry added",
  "library.entrySaved": "Saved",
  "library.entryDeleted": "Deleted",
  "library.exported": "Exported",
  "library.ioHintImport": "Pick a file and a target library.",
  "library.ioHintExport": "Choose the format and source library.",
  "library.ioLibrary": "Target library",
  "library.ioSource": "Source library",
  "library.ioFormat": "Format",
  "library.ioFile": "File",
  "library.ioChooseFile": "Choose file…",
  "library.ioNoFile": "No file selected",
  "library.caseSensitiveHint": "Case-sensitive terms match only the exact spelling.",
  "library.noDocHint": "Manage libraries without opening a document.",
  "rail.pageInfo": "{start}–{end} of {total}",
  "rail.goto": "Go to segment",
  "rail.gotoInvalid": "Segment number is out of range.",
  "panel.searchInLibrary": "Search the library",
  "panel.viewAll": "View all in libraries",
  "panel.glossaryMatchesOnly": "Only terms that match this segment are listed here.",
  "nav.align": "Align",
  "align.title": "Align two files",
  "align.hint": "Drop the source file and the translated file. AI Translation pairs them paragraph by paragraph — they can be in completely different languages.",
  "align.sourceFile": "Source file",
  "align.targetFile": "Translated file",
  "align.pick": "No file chosen",
  "align.choose": "Choose",
  "align.chars": "{count} chars",
  "align.run": "Align",
  "align.running": "Aligning…",
  "align.needFiles": "Choose both files first.",
  "align.readError": "Could not read that file.",
  "align.sourceLang": "Source language",
  "align.targetLang": "Target language",
  "align.langHint": "Optional; for example zh-CN, en",
  "align.tm": "Write to memory",
  "align.tmHint": "Aligned pairs are written to this memory",
  "align.tmOption": "Memory: {name}",
  "align.noTm": "No mounted memory yet",
  "align.stats": "high {high} · to review {medium} · doubtful {low}",
  "align.unpairedSource": "Unpaired source",
  "align.unpairedTarget": "Unpaired target",
  "align.blocked": "Large files are aligned in paragraph blocks; results may be less stable than a whole-file pass.",
  "align.confidence": "Confidence",
  "align.merge": "Merge with the next row",
  "align.split": "Split on line breaks",
  "align.remove": "Remove this row",
  "align.write": "Write to memory",
  "align.writeCount": "Write {count} selected",
  "align.writeMessage": "This writes {count} pair(s); identical entries are skipped.",
  "align.written": "Wrote {written}, skipped {skipped}.",
  "align.nothing": "Nothing selected to write.",
  "rail.propagate": "Fill repeated segments",
  "rail.propagateMessage": "Copy the existing translation to other segments with the same source. Confirmed segments are left alone.",
  "toast.propagated": "Filled {count} segment(s).",
  "term.title": "Terminology candidates",
  "term.hint": "Candidates include repeated terms and one-off proper names; names need a human decision before they enter the glossary.",
  "term.extract": "Mine terms from the document",
  "term.empty": "No candidate found.",
  "term.add": "Add to glossary",
  "term.added": "Added {added} term(s).",
  "term.noDoc": "Open a document before mining terms.",
  "term.inLibrary": "in library",
  "term.proper": "proper name",
  "usage.badge": "Usage",
  "usage.title": "Token usage",
  "usage.requests": "Requests",
  "usage.today": "Today",
  "usage.total": "All time",
  "usage.todayCost": "Est. today",
  "usage.totalCost": "Est. all time",
  "usage.tier": "Current band",
  "usage.peak": "Peak",
  "usage.offPeak": "Off-peak",
  "usage.pricing": "Price list",
  "usage.costNote": "Estimated from official DeepSeek pricing, for reference only; cache-hit rates and peak/off-peak discounts are applied, public-holiday exceptions are not.",
  "usage.costFrom": "Cost has been tracked since {time}.",
  "usage.unpriced": "not priced",
  "usage.byPurpose": "By purpose",
  "usage.byRoute": "By route",
  "usage.recent": "Recent calls",
  "usage.empty": "No model calls recorded yet. Translate a segment or chat with the assistant and the token usage will show up here.",
  "usage.refresh": "Refresh",
  "usage.close": "Close",
  "usage.loadError": "Could not read usage data: ",
  "usage.tip": "Counts only the model requests this plugin sends (AI translation, re-translation, review, AI chat). They are not part of a DSH session context.",
  "usage.purpose.mt": "Segment MT",
  "usage.purpose.mtBatch": "Batch pre-translate",
  "usage.purpose.chat": "AI chat",
  "usage.purpose.review": "AI review",
  "usage.purpose.other": "Other",
  "usage.unknown": "Unknown",
  "usage.tooltip": "Today {today} tokens · {total} tokens total · {count} requests"
};
var JA = {
  "app.title": "AI翻訳",
  "app.subtitle": "翻訳ワークベンチ",
  "nav.new": "新規",
  "nav.import": "インポート",
  "nav.export": "エクスポート",
  "nav.settings": "設定",
  "nav.more": "その他",
  "doc.cleanTitle": "閉じた文書",
  "doc.cleanHint": "これらの文書は閉じていますが AI翻訳に保存されています。削除すると文書とセグメントは完全に削除されます。",
  "doc.cleanAll": "閉じた文書をすべて削除",
  "doc.cleanAllMessage": "閉じた {count} 件の文書を完全に削除しますか？この操作は元に戻せません。",
  "doc.cleanEmpty": "閉じた文書はありません。",
  "doc.delete": "文書を削除",
  "doc.deleteTitle": "文書を削除",
  "doc.deleteMessage": "「{name}」を完全に削除しますか？この文書のセグメントも削除されます。",
  "tabs.title": "開いている文書",
  "tabs.close": "文書を閉じる",
  "tabs.new": "新しいタブ",
  "tabs.openCount": "開いている {count}",
  "tabs.openList": "開いている文書",
  "tabs.restTabs": "他 {count} 件",
  "status.pending": "未翻訳",
  "status.confirmed": "確認済み",
  "common.loading": "ワークベンチを読み込み中…",
  "common.retry": "再試行",
  "common.refresh": "更新",
  "storage.saveFailed": "保存に失敗しました：",
  "storage.stale": "他のウィンドウまたは AI アシスタントがデータを更新しました。下書きは保持されています。保存後に更新してください。",
  "workbench.loadFailed": "AI翻訳ワークベンチを読み込めません",
  "rail.title": "セグメント",
  "rail.search": "セグメントを絞り込む…",
  "rail.empty": "一致するセグメントはありません",
  "editor.segment": "セグメント",
  "editor.source": "原文",
  "editor.target": "訳文",
  "editor.targetPlaceholder": "ここに訳文を入力…",
  "editor.sameLangTip": "原文が目標言語と同じです",
  "editor.sameLangTag": "目標言語",
  "editor.sameLangHint": "この段落は目標言語と同じです。原文をそのまま訳文にできます。",
  "editor.copySource": "不訳（原文をコピー）",
  "editor.copySourceDone": "原文をコピーして完了にしました。メモリには登録していません。",
  "editor.confirm": "確認して翻訳メモリに保存",
  "editor.sameAsTargetTitle": "ターゲット言語と同じ",
  "editor.confirmNoTm": "訳文を確定（TM に保存しない）",
  "editor.update": "訳文を更新して TM に保存",
  "editor.updateNoTm": "訳文を更新（TM に保存しない）",
  "editor.next": "次のセグメント",
  "editor.prev": "前のセグメント",
  "editor.save": "下書きを保存",
  "editor.unsaved": "未保存",
  "editor.chars": "文字",
  "editor.hint": "⌘/Ctrl + Enter で確認 · Alt + ↑/↓ で移動",
  "editor.emptyTarget": "先に訳文を入力してください",
  "editor.done": "すべてのセグメントを確認済み",
  "editor.confirmedAt": "確認日時",
  "editor.suggestion": "事前翻訳",
  "editor.revise": "AI 再翻訳",
  "editor.reviseHint": "プロジェクト/文書の翻訳プリセット、用語集、直前の訳文を踏まえて再翻訳します。",
  "editor.reviseRun": "訳文の提案を再生成",
  "editor.revising": "再翻訳中…",
  "editor.reviseAt": "{time} 生成 · {model}",
  "editor.reviewTitle": "AI 校閲",
  "editor.reviewHint": "空欄のままなら訳文欄の内容を校閲します。貼り付けた訳文を校閲することもできます。",
  "editor.reviewIssue": "問題 · {code}",
  "editor.reviewMs": "{ms} ms",
  "editor.reviewNote": "反映は下書きのみで、保存すると文書に書き込まれます。",
  "editor.reviewEmpty": "上のボタンで、このセグメントの校閲意見を取得します。",
  "editor.adopt": "採用",
  "editor.adoptHint": "提案を訳文に反映し、出所を保ちます",
  "editor.remaining": "件が未確認",
  "status.translated": "翻訳済み（未確認）",
  "rail.filter.all": "すべて",
  "rail.filter.pending": "未翻訳",
  "rail.filter.translated": "翻訳済み（未確認）",
  "rail.filter.confirmed": "確認済み",
  "rail.filter.risk": "高リスク",
  "rail.clearPretranslated": "事前翻訳をクリア",
  "rail.clearPretranslatedHint": "未確認の事前翻訳・自動反映の訳文を消去します。手動の下書きと確認済みセグメントは残します",
  "modal.confirm.clearPretranslatedTitle": "事前翻訳をクリアしますか？",
  "modal.confirm.clearPretranslatedMessage": "現在の文書で未確認の事前翻訳訳文 {count} 件（MT {mt}、TM {tm}、自動反映 {auto}）を消去します。確認済みセグメントと手動編集の訳文は影響を受けず、TM に保存済みの内容も削除されません。消去後は未翻訳に戻り、元に戻せません。",
  "modal.confirm.clearPretranslatedConfirm": "{count} 件をクリア",
  "toast.pretranslatedCleared": "事前翻訳訳文を {count} 件クリアしました",
  "toast.nothingToClear": "クリアできる未確認の事前翻訳はありません",
  "rail.confirmAll": "まとめて確認",
  "rail.confirmAllHint": "「翻訳済み（未確認）」のセグメントをまとめて確認し、翻訳メモリに書き込みます",
  "rail.confirmAllMessage": "「翻訳済み（未確認）」の {count} 件を確認して翻訳メモリに書き込みます。1 件ずつの見直しは行いません。続行しますか？",
  "toast.confirmedMany": "{count} 文を確認しました",
  "qa.warn": "チェック注意",
  "qa.exportBanner": "書き出し前のチェックで {count} 件の注意が見つかりました（書き出しは可能です）：",
  "qa.counts": "プレースホルダー {placeholder} · 数字 {number} · 用語 {term} · 空訳 {empty}",
  "qa.code.PLACEHOLDER_MISSING": "プレースホルダー欠落",
  "qa.code.NUMBER_MISMATCH": "数字の不一致",
  "qa.code.TERM_NOT_USED": "用語が未使用",
  "qa.code.EMPTY_TARGET": "訳文が空",
  "toast.suggestionAdopted": "提案を採用しました",
  "pretranslate.start": "事前翻訳",
  "editor.noSuggestion": "提案はまだありません。直接翻訳するか、AI アシスタントに下訳を頼んでください",
  "editor.baselineHint": "中央の列は AI 翻訳または AI アシスタントによる初稿です。右側で見比べながら直せます",
  "pretranslate.title": "TM と AI 翻訳で文書全体を下訳し、あとから文ごとに確認します",
  "pretranslate.running": "事前翻訳中",
  "pretranslate.cancel": "事前翻訳を停止",
  "pretranslate.begin": "事前翻訳を開始",
  "pretranslate.total": "総文数",
  "pretranslate.confirmed": "確定済み",
  "pretranslate.translated": "下訳済み",
  "pretranslate.pending": "未翻訳",
  "pretranslate.stopped": "今回 {filled} 文を翻訳し、残り {left} 文です。翻訳済みの内容は保存されています。",
  "pretranslate.failedLine": "{count} 文は候補を生成できませんでした。再試行できます。",
  "pretranslate.continue": "事前翻訳を続ける",
  "pretranslate.inboxHint": "中継所の文書では、初回にコンテキスト範囲の確認が出ます。",
  "toast.preDone": "事前翻訳が完了しました（{count} 文を反映）",
  "toast.preCancelled": "事前翻訳を停止しました",
  "toast.preFailed": "事前翻訳が終了しました（{count} 文が失敗）",
  "empty.title": "CAT 翻訳を始める",
  "load.failed": "ワークベンチの読み込みに失敗しました",
  "load.slow": "プラグインの応答が 12 秒以内に返りませんでした。バックグラウンド処理が止まっている可能性があります。",
  "empty.backToProject": "← プロジェクトに戻る",
  "empty.openDocs": "既存の文書を開く",
  "empty.desc": "テキストを貼り付けるか、ファイルをドロップするか、デモ文書を読み込みます。AI翻訳は原文をセグメントに分割し、翻訳メモリと用語集を同時に検索します。確認した訳文は自動的に TM に保存されます。",
  "empty.paste": "テキストを貼り付け",
  "empty.file": "ファイルをインポート",
  "empty.textPlaceholder": "ここに原文を貼り付け…",
  "empty.create": "文書を作成",
  "empty.demo": "デモ文書を読み込む",
  "empty.demoHint": "素材がありませんか？",
  "empty.drop": "ファイルをドロップ、またはクリックして選択",
  "empty.formats": "TXT · Markdown · DOCX · EPUB · TMX · CSV · SRT · VTT · PO · XLIFF · HTML · MHTML · JSON · RTF · XLSX · PPTX · DOC · XLS · PPT に対応（旧形式は Office が必要）",
  "empty.features.tm": "翻訳メモリ",
  "empty.features.tmDesc": "完全一致＋あいまい一致",
  "empty.features.glossary": "用語集",
  "empty.features.glossaryDesc": "ヒットを強調表示",
  "empty.features.mt": "AI 翻訳",
  "empty.features.mtDesc": "互換エンドポイントを設定可能",
  "modal.import.title": "ファイルを取り込む",
  "modal.import.submit": "取り込む",
  "modal.import.submitMany": "{count} 件を取り込む",
  "modal.import.pickedMany": "{count} 件を選択済み",
  "modal.import.limits": "複数選択可：1 回あたり最大 20 件・合計 800 万文字。28 MB を超えるファイルや長すぎるファイルはスキップされます。取り込みは順番に実行します。",
  "modal.import.duplicate": "同名・同一内容の文書「{name}」が既にあります。コピーとして取り込みますか？",
  "modal.import.duplicateDetail": "既存の文書は「{project}」にあります。コピーは独立した文書になり、訳文が統合されることはありません。",
  "modal.import.stillImport": "それでも取り込む",
  "modal.import.importing": "取り込み中 {done}/{total} · {name}",
  "modal.import.cancel": "取り込みを中止",
  "toast.importCancelled": "取り込みを中止しました：{done} 件を追加、残り {rest} 件",
  "projects.assignedMany": "プロジェクトに追加しました（{count} 件）",
  "projects.pickMany": "{count} 件の文書の追加先：",
  "projects.langMismatchPick": "言語ペアが違うため追加できません",
  "modal.import.skipped": "{count} 件をスキップしました：{names}",
  "modal.import.nameNote": "{count} 件を選択しました。名前は下の一覧で確認・変更できます。",
  "modal.import.listHint": "{count} 件を認識しました。チェックを外すとスキップします。名前と言語を確認してから取り込んでください。",
  "modal.import.previewing": "文書の言語を判定中…",
  "modal.import.langDetected": "{lang} と判定",
  "modal.import.langMismatch": "プロジェクトの原文言語と異なります（{lang}）",
  "modal.import.confLow": "確度低",
  "modal.import.progress": "取り込み中 {done}/{total}…",
  "modal.new.joinProject": "現在のプロジェクトに追加：{name}",
  "modal.new.title": "新規文書",
  "modal.new.name": "文書名",
  "modal.clearPaste": "今回の貼り付けをクリア",
  "modal.clearFiles": "選択したファイルをクリア",
  "modal.clearedPaste": "貼り付けた内容を消去しました",
  "modal.clearedFiles": "選択したファイルを消去しました",
  "modal.undoClear": "元に戻す",
  "modal.new.namePlaceholder": "例：製品マニュアル",
  "modal.new.sourceLang": "原文言語",
  "modal.new.targetLang": "訳文言語",
  "modal.new.create": "文書を作成",
  "modal.new.importing": "インポート中…",
  "modal.new.dropHint": "TXT · Markdown · DOCX · EPUB · TMX · CSV · SRT · VTT · PO · XLIFF · HTML · MHTML · JSON · RTF · XLSX · PPTX · DOC · XLS · PPT",
  "modal.new.csvSource": "CSV 原文列",
  "modal.new.csvTarget": "CSV 訳文列",
  "modal.new.csvColumnPlaceholder": "列名または列番号（例：Source / 2）",
  "modal.new.csvHint": "任意。空の場合は Source/Target ヘッダーを自動判定するか、先頭 2 列を使用します。",
  "modal.new.sample": "素材がありませんか？",
  "modal.new.demo": "デモ文書を読み込む",
  "panel.title": "CAT アシスタント",
  "panel.collapse": "Cat パネルを畳む",
  "panel.expand": "Cat パネルを開く",
  "panel.live": "ライブ",
  "libraries.open": "マウント中のリソースを管理",
  "libraries.short": "リソース",
  "libraries.defaultTm": "既定の書き込み先",
  "libraries.defaultGlossary": "既定の追加先",
  "libraries.created": "ライブラリを作成してマウントしました",
  "libraries.renamed": "ライブラリ名を変更しました",
  "libraries.deleted": "ライブラリを削除しました",
  "libraries.mountSaved": "マウント設定を保存しました",
  "panel.tm": "TM",
  "panel.glossary": "用語集",
  "panel.currentMatches": "現在のセグメントの一致",
  "panel.searchResults": "検索結果",
  "panel.searchPlaceholder": "翻訳メモリを検索…",
  "panel.search": "検索",
  "panel.noMatches": "一致する結果はありません。確認したセグメントは自動的に TM に保存されます。",
  "panel.noCurrentMatches": "このセグメントにはまだ一致がありません。訳文を確認すると再利用できます。",
  "match.exact": "完全一致",
  "match.near_exact": "ほぼ完全一致",
  "match.high_fuzzy": "高あいまい一致",
  "match.medium_fuzzy": "中あいまい一致",
  "match.low_fuzzy": "低あいまい一致",
  "match.context": "コンテキスト一致",
  "panel.contextPrev": "前文",
  "panel.contextNext": "後文",
  "panel.apply": "適用",
  "panel.importTmx": "TMX をインポート",
  "panel.clearTm": "TM をクリア",
  "panel.tmHint": "セグメントを確認すると自動で書き込まれます。あいまい一致のしきい値は「設定 → 翻訳メモリ」で変更できます。",
  "panel.termHits": "このセグメントのヒット",
  "panel.noHits": "このセグメントには用語ヒットがありません",
  "panel.cancel": "キャンセル",
  "panel.delete": "削除",
  "panel.edit": "編集",
  "panel.saveEntry": "変更を保存",
  "panel.importCsv": "CSV/TSV をインポート",
  "panel.clearGlossary": "用語集をクリア",
  "panel.reviewRun": "このセグメントを校閲",
  "panel.reviewRunning": "校閲中…",
  "panel.reviewPaste": "訳文を貼り付けて校閲（任意）",
  "panel.reviewClean": "問題は見つかりませんでした",
  "panel.reviewApply": "訳文に反映",
  "panel.reviewClear": "クリア",
  "panel.reviewApplied": "訳文欄に反映しました。保存してください。",
  "panel.copy": "コピー",
  "panel.reviseReady": "再翻訳の提案を生成しました",
  "panel.reviseApplied": "再翻訳を訳文欄に反映しました（未保存）",
  "mt.mock": "オフライン用語置換",
  "modal.export.title": "エクスポート",
  "modal.export.desc": "現在の文書をエクスポートします。対訳形式は原文と訳文を並べて保持し、訳文のみの形式はそのまま納品できます。",
  "modal.export.bilingual": "対訳",
  "modal.export.target": "訳文のみ",
  "modal.export.current": "現在の文書",
  "modal.export.bilingualMd": "Markdown テーブル",
  "modal.export.bilingualCsv": "CSV テーブル",
  "modal.export.tmx": "TMX 交換",
  "modal.export.targetTxt": "プレーンテキスト",
  "modal.export.targetMd": "Markdown",
  "modal.export.docx": "Word DOCX",
  "modal.export.bilingualDocx": "バイリンガル校閲 DOCX",
  "modal.export.bilingualXlsx": "バイリンガル XLSX",
  "modal.export.docxGroup": "元の書式を保持",
  "modal.export.epub": "EPUB 電子書",
  "modal.export.epubGroup": "元のレイアウトを保持",
  "modal.export.json": "文書 JSON",
  "modal.export.subtitleGroup": "字幕",
  "modal.export.localizationGroup": "ローカライズ交換",
  "modal.export.srt": "SRT 字幕",
  "modal.export.vtt": "WebVTT 字幕",
  "modal.export.po": "PO ローカライズ",
  "modal.export.appleStrings": ".strings 文字列",
  "modal.export.appleStringsdict": ".stringsdict 複数形",
  "modal.export.android": "Android strings.xml",
  "modal.export.resx": ".resx リソース",
  "modal.export.arb": "ARB アプリリソース",
  "modal.export.yaml": "YAML ローカライズ",
  "modal.export.properties": ".properties",
  "modal.export.xliff": "XLIFF 1.2",
  "modal.export.xliffReview": "XLIFF 校閲パッケージ",
  "modal.export.reviewImport": "校閲パッケージを反映",
  "modal.export.reviewImportHint": "外部から返却された XLIFF を選択。id または原文が一致するセグメントだけ更新します。",
  "toast.reviewApplied": "校閲を反映: {applied} セグメント、未一致 {unmatched}",
  "modal.export.xliff2": "XLIFF 2.0",
  "modal.export.sdlxliff": "SDL XLIFF（基本）",
  "modal.export.webGroup": "Web と構造化テキスト",
  "modal.export.officeGroup": "オフィス文書",
  "modal.export.html": "HTML ページ",
  "modal.export.jsonTree": "JSON（構造を保持）",
  "modal.export.rtf": "RTF リッチテキスト",
  "modal.export.xlsx": "Excel XLSX",
  "modal.export.pptx": "PowerPoint PPTX",
  "modal.settings.title": "AI翻訳 · 設定",
  "modal.settings.ui": "表示",
  "modal.settings.uiLanguage": "表示言語",
  "modal.settings.uiAuto": "DSH の言語に合わせる",
  "modal.settings.uiHint": "AI翻訳の表示だけを切り替えます。文書の原文言語・訳文言語には影響しません。",
  "modal.settings.startAtHome": "常にウェルカムページから開始",
  "modal.settings.startAtHomeHint": "既定はオフ：前回終了したプロジェクト・文書・ライブラリを開きます。オンにすると毎回ウェルカムページから始まります。",
  "modal.settings.languages": "言語",
  "modal.settings.languagesHint": "新規文書の既定言語だけを決めます。既存の文書の言語は変わりません。",
  "modal.settings.preprocess": "前処理",
  "modal.settings.preprocessHint": "取り込みと分割の前に原文を整えます。プレースホルダーと句読点は変更しません。",
  "modal.settings.pre.normalizeWhitespace": "余分な空白とタブをまとめる",
  "modal.settings.pre.stripInvisible": "ゼロ幅文字と制御文字を除去",
  "modal.settings.pre.collapseBlankLines": "連続する空行をまとめる",
  "modal.settings.tm": "翻訳メモリ",
  "modal.settings.fuzzy": "あいまい一致のしきい値",
  "modal.settings.fuzzyHint": "70% を下回る一致は機能語だけが重なることが多く、訳し直すより遅くなります。主流の CAT ツールも 70% を既定にしています。",
  "modal.settings.resetDefault": "既定に戻す",
  "modal.settings.limit": "返す一致件数",
  "modal.settings.mtModeRoute": "DSH モデルルート",
  "modal.settings.mtModeLocal": "ローカルエンドポイント（OpenAI 互換）",
  "modal.settings.mtModeHint": "ローカルエンドポイントは AI 翻訳（事前翻訳と再翻訳）だけを担当します。AI 校閲・AI アシスタント・温度は AI コンソールで、プロジェクト単位または全体で設定します。",
  "modal.settings.mt": "AI 翻訳",
  "modal.settings.provider": "モデルルート",
  "modal.settings.routeHint": "AI翻訳はルート名とモデル名だけを保存します。API キーは DSH の認証情報サービスが解決し、AI翻訳は触れません。",
  "modal.settings.routeMissing": "利用できないルート",
  "modal.settings.noRoutes": "利用可能な DSH モデルルートが見つかりません。用語置換（オフライン）を使用します。",
  "modal.settings.noModels": "このルートに利用可能なモデルがありません",
  "modal.settings.wrapperRoute": "画像認識用ルート（テキスト翻訳には使えません）",
  "modal.settings.model": "モデル",
  "modal.settings.aiTitle": "AI 校閲・AI アシスタント・モデルルート",
  "modal.settings.aiHint": "温度・AI 校閲と AI アシスタントのルート・機能スイッチ・文脈の件数・注入内容は AI コンソールで、プロジェクト単位または全体で設定します。",
  "modal.settings.openConsole": "AI コンソールを開く",
  "modal.settings.save": "設定を保存",
  "modal.settings.cancel": "キャンセル",
  "modal.settings.mockHint": "オフラインの用語置換：通信せず、用語集だけを使います。",
  "modal.confirm.title": "確認",
  "modal.confirm.clearTm": "現在マウント中の翻訳メモリを消去しますか？未マウントのライブラリは影響を受けません。元に戻せません。",
  "modal.confirm.clearGlossary": "現在マウント中の用語を消去しますか？未マウントのライブラリは影響を受けません。元に戻せません。",
  "modal.confirm.deleteTerm": "用語を削除",
  "modal.confirm.deleteTm": "TM エントリを削除",
  "modal.confirm.ok": "確認",
  "modal.gotIt": "わかりました",
  "modal.languageMismatch": "この文書の言語ペアは移動先プロジェクトと異なるため、移動できません。",
  "modal.confirm.cancel": "キャンセル",
  "toast.confirmed": "セグメントを確認して TM に保存しました",
  "toast.created": "文書を作成しました",
  "toast.docClosed": "文書を閉じました。ホームの「続きから」またはプロジェクトから再度開けます",
  "toast.documentMissing": "この文書は既に存在しません。一覧を更新しました。",
  "toast.docDeleted": "文書を削除しました",
  "toast.docsCleared": "閉じた {count} 件の文書を整理しました",
  "toast.docAlreadyOpen": "この文書はすでにワークベンチで開いています",
  "toast.imported": "インポートが完了しました",
  "toast.importedMany": "{count} 件を取り込みました",
  "toast.importedManyPartial": "{done} 件を取り込み、{failed} 件失敗しました",
  "toast.importedManyFailed": "取り込みに失敗しました：{names}",
  "toast.draftSaved": "下書きを保存しました",
  "toast.draftRestored": "未確定の下書きを復元しました",
  "toast.termSaved": "用語を保存しました",
  "toast.termDeleted": "用語を削除しました",
  "toast.tmUpdated": "TM エントリを更新しました",
  "toast.tmDeleted": "TM エントリを削除しました",
  "toast.tmImported": "TMX をインポートしました",
  "toast.tmxMarkupLost": "TMX をインポートしました。{count} 個のインライン プレースホルダー/書式タグはプレーンテキストとして処理され、書式情報は失われました。",
  "toast.glossaryImported": "用語をインポートしました",
  "toast.tmCleared": "翻訳メモリをクリアしました",
  "toast.glossaryCleared": "用語集をクリアしました",
  "toast.settingsSaved": "設定を保存しました",
  "toast.exported": "ファイルをエクスポートしました",
  "toast.importUndone": "今回の取り込みを取り消しました（{count} 件）。",
  "toast.importUndoNothing": "これらの文書は今回の取り込み対象ではありません。",
  "toast.importUndoKept": "訳文のある文書 {count} 件は残しました。",
  "toast.copied": "クリップボードにコピーしました",
  "toast.mtReady": "訳文候補を生成しました",
  "nav.libraries": "リソース",
  "library.title": "翻訳メモリと用語集",
  "library.tmTab": "翻訳メモリ",
  "library.glossaryTab": "用語集",
  "library.scope": "検索範囲",
  "library.scopeAll": "すべてのライブラリ",
  "library.search": "原文または訳文を検索…",
  "library.language": "すべての言語",
  "library.pageSize": "表示件数",
  "library.pageInfo": "{start}–{end} 件 / 全 {total} 件",
  "library.prev": "前へ",
  "library.next": "次へ",
  "library.empty": "このライブラリにはまだエントリがありません。",
  "library.noMatch": "一致するエントリはありません。",
  "library.add": "追加",
  "library.import": "インポート",
  "library.export": "エクスポート",
  "library.clear": "クリア",
  "tm.maintain.dedupe": "重複排除",
  "tm.maintain.prune": "空訳を整理",
  "tm.maintain.dedupeHint": "{count} 件の重複を削除し、最新のみ残します。",
  "tm.maintain.pruneHint": "空の訳文を持つ {count} 件を削除します。",
  "tm.maintain.done": "TM メンテナンス完了: {count} 件",
  "library.newLibrary": "新しいライブラリ",
  "library.rename": "名前を変更",
  "library.deleteLibrary": "ライブラリを削除",
  "library.deleteLibraryMessage": "「{name}」を削除しますか？エントリも一緒に削除されます。",
  "library.colSource": "原文",
  "library.colTarget": "訳文",
  "library.colNote": "メモ",
  "library.colContext": "コンテキスト",
  "library.colLang": "言語",
  "library.colCase": "大文字小文字を区別",
  "library.colUpdated": "更新日時",
  "library.detail": "項目の詳細",
  "library.closePanel": "閉じる",
  "library.saveAndClose": "保存して閉じる",
  "library.deleteEntry": "エントリを削除",
  "library.entryCreated": "エントリを追加しました",
  "library.entrySaved": "保存しました",
  "library.entryDeleted": "削除しました",
  "library.exported": "エクスポートしました",
  "library.ioHintImport": "ファイルと対象ライブラリを選択してください。",
  "library.ioHintExport": "形式とソースライブラリを選択してください。",
  "library.ioLibrary": "対象ライブラリ",
  "library.ioSource": "ソースライブラリ",
  "library.ioFormat": "形式",
  "library.ioFile": "ファイル",
  "library.ioChooseFile": "ファイルを選択…",
  "library.ioNoFile": "ファイル未選択",
  "library.caseSensitiveHint": "大文字小文字を区別すると、完全に同じ表記だけが一致します。",
  "library.noDocHint": "文書を開かなくてもライブラリを管理できます。",
  "rail.pageInfo": "{start}–{end} 件 / 全 {total} 件",
  "rail.goto": "番号へ移動",
  "rail.gotoInvalid": "番号が範囲外です。",
  "panel.searchInLibrary": "ライブラリを検索",
  "panel.viewAll": "ライブラリで全件表示",
  "panel.glossaryMatchesOnly": "ここには現在のセグメントに一致する用語だけを表示します。",
  "nav.align": "整列",
  "align.title": "2つのファイルを整列",
  "align.hint": "原文ファイルと訳文ファイルをそれぞれ選んでください。段落ごとに 1 対 1 で対応づけます。言語が違っても構いません。",
  "align.sourceFile": "原文ファイル",
  "align.targetFile": "訳文ファイル",
  "align.pick": "ファイル未選択",
  "align.choose": "選択",
  "align.chars": "{count} 文字",
  "align.run": "整列する",
  "align.running": "整列中…",
  "align.needFiles": "先に 2 つのファイルを選んでください。",
  "align.readError": "ファイルを読み込めませんでした。",
  "align.sourceLang": "原文言語（任意）",
  "align.targetLang": "訳文言語（任意）",
  "align.langHint": "任意；例: zh-CN、en",
  "align.tm": "保存先メモリ",
  "align.tmHint": "整列結果をこのメモリに保存します",
  "align.tmOption": "メモリ: {name}",
  "align.noTm": "メモリ未設定",
  "align.stats": "高 {high} · 要確認 {medium} · 要注意 {low}",
  "align.unpairedSource": "未対応の原文",
  "align.unpairedTarget": "未対応の訳文",
  "align.blocked": "大きいファイルは段落ブロックごとに整列します。全体整列より不安定になることがあります。",
  "align.confidence": "信頼度",
  "align.merge": "次の行と結合",
  "align.split": "改行で分割",
  "align.remove": "この行を削除",
  "align.write": "メモリに保存",
  "align.writeCount": "選択した {count} 件を保存",
  "align.writeMessage": "{count} 件を保存します。同一の項目はスキップされます。",
  "align.written": "{written} 件を保存、{skipped} 件をスキップしました。",
  "align.nothing": "保存する行がありません。",
  "rail.propagate": "重複セグメントを埋める",
  "rail.propagateMessage": "同じ原文の他のセグメントに既存の訳文をコピーします。確定済みは変更しません。",
  "toast.propagated": "{count} 件のセグメントを埋めました。",
  "term.title": "用語候補",
  "term.hint": "繰り返し用語と一度だけ現れる固有名詞を候補にします。固有名詞は確認してから登録してください。",
  "term.extract": "文書から用語を抽出",
  "term.empty": "候補が見つかりませんでした。",
  "term.add": "用語集に追加",
  "term.added": "{added} 件の用語を追加しました。",
  "term.noDoc": "先に文書を開いてください。",
  "term.inLibrary": "登録済み",
  "term.proper": "固有名詞",
  "usage.badge": "使用量",
  "usage.title": "使用量の内訳",
  "usage.requests": "リクエスト数",
  "usage.today": "本日の合計",
  "usage.total": "累計",
  "usage.todayCost": "本日の概算",
  "usage.totalCost": "累計概算",
  "usage.tier": "現在の時間帯",
  "usage.peak": "ピーク",
  "usage.offPeak": "オフピーク",
  "usage.pricing": "価格表",
  "usage.costNote": "DeepSeek 公式価格による概算です（参考値）。キャッシュヒット価格とピーク／オフピーク割引を反映し、祝日例外は含みません。",
  "usage.costFrom": "費用は {time} 以降を集計しています。",
  "usage.unpriced": "価格未対応",
  "usage.byPurpose": "用途別",
  "usage.byRoute": "モデル経路別",
  "usage.recent": "最近の呼び出し",
  "usage.empty": "まだ呼び出し記録がありません。翻訳か AI 対話を行うと、ここにトークン消費が表示されます。",
  "usage.refresh": "更新",
  "usage.close": "閉じる",
  "usage.loadError": "使用量を読み込めません：",
  "usage.tip": "このプラグイン自身が送るモデルリクエスト（AI 翻訳・再翻訳・校閲・AI 対話）だけを集計します。DSH セッションのコンテキストには含まれません。",
  "usage.purpose.mt": "単一セグメント翻訳",
  "usage.purpose.mtBatch": "一括事前翻訳",
  "usage.purpose.chat": "AI 対話",
  "usage.purpose.review": "AI レビュー",
  "usage.purpose.other": "その他",
  "usage.unknown": "不明",
  "usage.tooltip": "本日 {today} トークン · 累計 {total} トークン · {count} 回のリクエスト"
};
Object.assign(ZH, {
  "preset.help": "帮助",
  "preset.helpTitle": "怎么用参考文件归纳预设",
  "preset.helpWhat": "从你已有的译稿里学「学科背景、目标读者、译文风格、翻译细则、不译说明、风格样例」，只回填下面的表单，不会自动保存。",
  "preset.helpModes": "三种模式：双文档要原文与译文各一组并按列表一一对应；双语对照是一份两列的 DOCX/XLSX；仅译文只看译文，学的是文风与用词。",
  "preset.helpRepeat": "重复归纳默认「只补空缺」，不会覆盖你手改过的字段；也可以选「全部替换」。",
  "preset.helpPriority": "优先级：手工编辑 > 预设文件导入 > 参考文件归纳。",
  "preset.helpQuota": "配额：每侧最多 3 份；同一项目累计 12 份、20 万字符；模型只读合计 3 万字符（每份前 60 行），超出会截断并在结果里标出。",
  "preset.helpRecords": "每次归纳会记在预设的「学习记录」里（最多 12 条），只用于追溯，不会进入提示词。",
  "preset.helpClose": "收起说明",
  "panel.qa": "检查",
  "panel.concordance": "检索",
  "panel.concordancePlaceholder": "在翻译记忆中检索…",
  "panel.concordanceHint": "在已挂载的翻译记忆库中检索源文或译文；点击结果写入当前句段的译文。",
  "panel.noConcordance": "没有检索结果。",
  "panel.searchConcordance": "检索",
  "panel.briefHint": "给译者和 AI 助理的学科背景、目标读者、译文风格与术语约束。",
  "panel.termForbidden": "禁用",
  "panel.termPreferred": "必用",
  "brief.title": "文档翻译预设",
  "brief.hint": "这些信息会注入 AI 翻译、AI 重译、AI 审校与 AI 助理的上下文；留空表示不限制。",
  "brief.domain": "学科背景",
  "brief.audience": "目标读者",
  "brief.tone": "译文风格",
  "brief.notes": "翻译细则",
  "brief.doNotTranslate": "不译说明",
  "brief.styleSample": "风格样例",
  "brief.save": "保存文档翻译预设",
  "brief.empty": "尚未填写文档翻译预设",
  "brief.placeholder.domain": "例如：法律、医疗、游戏",
  "brief.placeholder.audience": "例如：终端用户、开发者",
  "brief.placeholder.tone": "例如：正式、简洁、口语",
  "brief.placeholder.notes": "术语偏好、格式要求、背景…",
  "brief.placeholder.doNotTranslate": "每行一个词或短语",
  "brief.placeholder.styleSample": "粘贴一段期望风格的译文…",
  "editor.unconfirm": "撤销确认",
  "editor.unconfirmHint": "回到「已译待确认」状态，不改动翻译记忆",
  "editor.editSource": "修改原文",
  "editor.editSourceHint": "改完保留译文；已确认的会退回「已译待确认」，旧的记忆库条目会一并删掉。",
  "editor.editSourceSave": "保存原文",
  "editor.sourceEdited": "原文已更新",
  "editor.sourceRestored": "原文已还原",
  "editor.sourceFilterMoved": "改完的句段不再符合当前筛选，可能已不在列表里。",
  "editor.undo": "撤销编辑",
  "editor.redo": "重做编辑",
  "editor.lock": "锁定",
  "editor.unlock": "解锁",
  "editor.locked": "已锁定",
  "toast.locked": "已锁定句段",
  "toast.unlocked": "已解锁句段",
  "editor.brief": "文档翻译预设",
  "editor.projectBrief": "项目翻译预设",
  "editor.projectDetail": "项目详情",
  "preset.docTitle": "文档翻译预设",
  "preset.projectTitle": "项目翻译预设",
  "preset.docHint": "这些信息会注入 AI 翻译、AI 重译、AI 审校与 AI 助理的上下文；留空表示不限制。",
  "preset.projectHint": "项目翻译预设作为默认值继承给每篇文档，文档自己的预设覆盖同名字段。",
  "preset.learning": "正在归纳…",
  "preset.learnedFrom": "已从「{names}」归纳，下方字段可自行修改。",
  "preset.saveDoc": "保存文档翻译预设",
  "preset.saveProject": "保存项目翻译预设",
  "preset.startLearn": "开始归纳",
  "preset.mode.pair": "双文档（原文 + 译文）",
  "preset.mode.bilingual": "单文档 · 双语对照",
  "preset.mode.target": "单文档 · 仅译文",
  "preset.learnTitle": "参考文档归纳",
  "preset.learnSummary": "双文档：原文与译文分开上传；双语对照：一表两列的 DOCX/XLSX；仅译文：借鉴目的语参考文档的文风",
  "preset.pickFile": "选择文件",
  "preset.conflictHint": "这些字段你已经有内容。「保留现有」不动现有内容、忽略文件这一项；「采用文件」用文件内容覆盖；「两者合并」现有在前、文件内容接上。",
  "preset.conflict.keep": "保留现有",
  "preset.conflict.replace": "采用文件",
  "preset.conflict.merge": "两者合并",
  "preset.diff": "差异",
  "preset.diffTitle": "与现有预设的差异",
  "preset.diffAll": "查看全部差异",
  "preset.diffAllTitle": "全部字段差异",
  "preset.diffExisting": "现有预设",
  "preset.diffIncoming": "文件中的预设",
  "preset.diffOnlyExisting": "只在现有",
  "preset.diffOnlyIncoming": "只在文件",
  "preset.diffSame": "两处内容一致",
  "preset.diffClose": "关闭",
  "preset.loading": "正在加载翻译预设…",
  "preset.meta": "最后修改：{source} · {time}",
  "preset.source.manual": "手动编辑",
  "preset.source.ai": "AI 整理",
  "preset.conflictTitle": "AI 整理的内容与现有预设冲突",
  "preset.conflictBody": "下面这些字段你已经填过，AI 给出了不同的写法。默认只补空缺，不会覆盖你已填的内容。",
  "preset.conflictAll": "替换现有预设",
  "preset.conflictFill": "只补空缺",
  "preset.savedDoc": "已保存文档翻译预设",
  "preset.savedProject": "已保存项目翻译预设",
  "preset.edit": "编辑翻译预设",
  "preset.empty": "还没有设置翻译预设。",
  "preset.import": "导入预设文件",
  "preset.export": "导出预设文件",
  "preset.importHint": "支持插件导出的 DOCX 或两列 XLSX；项目与文档预设可互相导入，字段按名称匹配。",
  "preset.importedFrom": "已从「{name}」读取预设内容。",
  "preset.importWarnings": "提示：{text}",
  "preset.importFailed": "这个文件读不出来，请确认是插件导出的 DOCX 或 XLSX。",
  "preset.exported": "预设文件已导出。",
  "preset.exportHint": "导出为可在 Word 中编辑的 DOCX；字段名与结构固定，只改内容列。",
  "panel.projectPresetHint": "编辑所属项目的翻译预设。",
  "panel.projectDetailHint": "进入本文件所属的项目详情。",
  "qa.title": "检查",
  "qa.refresh": "重新检查",
  "qa.empty": "没有发现问题。",
  "qa.loading": "正在检查…",
  "qa.reviewing": "审校中…",
  "qa.reviewTitle": "AI 审校建议",
  "qa.reviewEmpty": "AI 没有发现需要改的句子。",
  "qa.reviewApply": "填入建议",
  "qa.high": "高",
  "qa.medium": "中",
  "qa.low": "低",
  "qa.jump": "跳到句段",
  "qa.risk": "高风险",
  "qa.code.TERM_FORBIDDEN": "禁用术语",
  "qa.code.LENGTH_DRIFT": "长度异常",
  "qa.code.SUBTITLE_OVERLAP": "字幕重叠",
  "qa.fixCopy": "复制源文",
  "qa.fixClear": "清空译文",
  "qa.fixTerm": "插入术语",
  "toast.qaFixed": "已修复该句，可继续检查",
  "toast.unconfirmed": "已撤销确认，可继续编辑",
  "toast.briefSaved": "文档翻译预设已保存",
  "toast.termForbidden": "这是禁用术语，不能插入",
  "editor.resources": "资源",
  "resources.title": "文档资源",
  "resources.hint": "限定这篇文档读写哪些 TM 和术语库；不勾选“继承全局”时只使用下面选中的库。",
  "resources.inheritTm": "继承全局 TM 挂载",
  "resources.inheritGlossary": "继承全局术语库挂载",
  "resources.tm": "翻译记忆",
  "resources.glossary": "术语库",
  "resources.defaultWrite": "默认写入",
  "resources.followDefault": "跟随全局默认",
  "resources.firstBound": "首个绑定库",
  "resources.empty": "没有可用的库。",
  "resources.save": "保存资源",
  "toast.resourcesSaved": "文档资源已保存",
  "editor.analysis": "分析",
  "analysis.title": "文档分析",
  "analysis.hint": "按当前文档绑定的 TM 统计；匹配率用于报价参考。",
  "analysis.words": "字数",
  "analysis.characters": "字符",
  "analysis.segments": "句段",
  "analysis.duplicates": "重复句段",
  "analysis.translated": "已有译文",
  "analysis.confirmed": "已确认",
  "analysis.ice": "ICE / 上下文",
  "analysis.exact": "完全匹配",
  "analysis.fuzzy85": "85–99%",
  "analysis.fuzzy70": "70–84%",
  "analysis.new": "新句段",
  "analysis.matchRate": "匹配率",
  "analysis.leverage": "加权 leverage",
  "analysis.exportCsv": "导出 CSV",
  "analysis.exportJson": "导出 JSON",
  "analysis.close": "关闭",
  "replace.open": "查找替换",
  "replace.title": "查找替换",
  "replace.hint": "在原文或译文中查找并替换；应用前先预览影响范围。",
  "replace.query": "查找",
  "replace.queryPlaceholder": "要查找的文本",
  "replace.replacement": "替换为",
  "replace.replacementPlaceholder": "留空表示删除",
  "replace.scope": "范围",
  "replace.scope.target": "仅译文",
  "replace.scope.source": "仅原文",
  "replace.scope.both": "原文和译文",
  "replace.matchCase": "区分大小写",
  "replace.regex": "正则表达式",
  "replace.preview": "预览",
  "replace.apply": "应用替换",
  "replace.undo": "撤销上次替换",
  "replace.results": "命中 {count} 处，涉及 {segments} 个句段",
  "replace.truncated": "结果较多，仅显示前 200 条。",
  "replace.noResults": "没有命中。",
  "replace.field.source": "原文",
  "replace.field.target": "译文",
  "toast.replaced": "已替换 {count} 处",
  "toast.replaceUndone": "已撤销替换",
  "palette.title": "命令面板",
  "palette.placeholder": "输入命令…",
  "palette.empty": "没有匹配的命令。",
  "palette.footer": "↑↓ 选择 · Enter 执行 · Esc 关闭 · Ctrl+K 打开",
  "cmd.new": "新建文档",
  "cmd.newHint": "从文本或文件开始",
  "cmd.import": "导入文件",
  "cmd.export": "导出",
  "cmd.pretranslate": "预翻译",
  "cmd.replace": "查找替换",
  "cmd.brief": "文档翻译预设",
  "cmd.resources": "文档资源",
  "cmd.analysis": "文档分析",
  "cmd.clearPretranslated": "清理预翻译",
  "cmd.notes": "句段备注",
  "editor.notes": "备注",
  "notes.title": "句段备注",
  "notes.hint": "备注只保存在本文档，不会写入 TM。",
  "notes.empty": "还没有备注。",
  "notes.placeholder": "写下审校说明、术语疑问或给 AI 助理的提示…",
  "notes.add": "添加备注",
  "notes.save": "保存",
  "notes.cancel": "取消",
  "notes.edit": "编辑",
  "notes.delete": "删除",
  "notes.user": "你",
  "toast.noteSaved": "备注已保存",
  "toast.noteDeleted": "备注已删除",
  "cmd.documents": "文档工作区",
  "cmd.libraries": "库管理",
  "cmd.align": "对齐",
  "cmd.settings": "设置"
});
Object.assign(EN, {
  "preset.help": "Help",
  "preset.helpTitle": "How reference files become a preset",
  "preset.helpWhat": "Reads your existing translations for domain, audience, tone, notes, do-not-translate terms and style samples, and only fills the form below. Nothing is saved automatically.",
  "preset.helpModes": "Three modes: separate source and target files pair up by the two lists; a bilingual DOCX/XLSX has source and target columns; target-only learns wording and style from the target side.",
  "preset.helpRepeat": "A repeat run fills only empty fields by default, so your hand edits survive; “replace all” overwrites them.",
  "preset.helpPriority": "Priority: manual edits > imported preset file > learned from reference files.",
  "preset.helpQuota": "Quota: up to 3 files per side; 12 files and 200k characters per project; the model reads 30k characters in total (first 60 lines of each file) and marks anything truncated.",
  "preset.helpRecords": "Each run is recorded under “learning history” on the preset (12 entries max). It is for traceability only and never enters the prompt.",
  "preset.helpClose": "Hide the notes",
  "panel.qa": "Checks",
  "panel.concordance": "Concordance",
  "panel.concordancePlaceholder": "Search translation memory…",
  "panel.concordanceHint": "Search source or target across mounted memories; click a result to use its target in the current segment.",
  "panel.noConcordance": "No matches.",
  "panel.searchConcordance": "Search",
  "panel.briefHint": "Domain, audience, tone and terminology constraints for the translator and the AI assistant.",
  "panel.termForbidden": "Forbidden",
  "panel.termPreferred": "Required",
  "brief.title": "Document translation preset",
  "brief.hint": "These fields feed AI translation, re-translation, review and the assistant; empty means unconstrained.",
  "brief.domain": "学科背景",
  "brief.audience": "目标读者",
  "brief.tone": "译文风格",
  "brief.notes": "翻译细则",
  "brief.doNotTranslate": "不译说明",
  "brief.styleSample": "风格样例",
  "brief.save": "Save document preset",
  "brief.empty": "No document preset yet",
  "brief.placeholder.domain": "e.g. legal, medical, games",
  "brief.placeholder.audience": "e.g. end users, developers",
  "brief.placeholder.tone": "e.g. formal, concise, conversational",
  "brief.placeholder.notes": "Terminology preferences, formatting requirements, background…",
  "brief.placeholder.doNotTranslate": "One term or phrase per line",
  "brief.placeholder.styleSample": "Paste a sample of the desired style…",
  "editor.unconfirm": "Unconfirm",
  "editor.unconfirmHint": 'Return to "translated, unconfirmed"; translation memory is untouched',
  "editor.editSource": "Edit source",
  "editor.editSourceHint": "The translation is kept. Confirmed segments go back to translated, and the old TM entries are removed.",
  "editor.editSourceSave": "Save source",
  "editor.sourceEdited": "Source updated",
  "editor.sourceRestored": "Source restored",
  "editor.sourceFilterMoved": "The edited segment no longer matches the current filter.",
  "editor.undo": "Undo edit",
  "editor.redo": "Redo edit",
  "editor.lock": "Lock",
  "editor.unlock": "Unlock",
  "editor.locked": "Locked",
  "toast.locked": "Segment locked",
  "toast.unlocked": "Segment unlocked",
  "editor.brief": "Document preset",
  "editor.projectBrief": "Project preset",
  "editor.projectDetail": "Project",
  "preset.docTitle": "Document translation preset",
  "preset.projectTitle": "Project translation preset",
  "preset.docHint": "These notes feed AI translation, re-translation, review and the assistant; empty means unconstrained.",
  "preset.projectHint": "The project preset is the default for every document; a document preset overrides the same fields.",
  "preset.learning": "Learning…",
  "preset.learnedFrom": "Learned from {names}. Edit any field below.",
  "preset.saveDoc": "Save document preset",
  "preset.saveProject": "Save project preset",
  "preset.startLearn": "Learn now",
  "preset.mode.pair": "Two files (source + target)",
  "preset.mode.bilingual": "One file · bilingual pairs",
  "preset.mode.target": "One file · target only",
  "preset.learnTitle": "参考文档归纳",
  "preset.learnSummary": "Two files: upload source and target separately; Bilingual: a DOCX/XLSX with two columns; Target only: borrow the style of a target-language reference",
  "preset.pickFile": "Choose file",
  "preset.conflictHint": "These fields already have text. Keep existing leaves it untouched and ignores the file; Use file overwrites with the imported text; Merge both keeps yours first and appends the file text.",
  "preset.conflict.keep": "Keep existing",
  "preset.conflict.replace": "Use file",
  "preset.conflict.merge": "Merge both",
  "preset.diff": "Diff",
  "preset.diffTitle": "Differences from the current preset",
  "preset.diffAll": "Compare all",
  "preset.diffAllTitle": "All field differences",
  "preset.diffExisting": "Current preset",
  "preset.diffIncoming": "From the file",
  "preset.diffOnlyExisting": "Only in current",
  "preset.diffOnlyIncoming": "Only in file",
  "preset.diffSame": "Identical",
  "preset.diffClose": "Close",
  "preset.loading": "Loading the translation preset…",
  "preset.meta": "Last edited: {source} · {time}",
  "preset.source.manual": "manual edit",
  "preset.source.ai": "AI draft",
  "preset.conflictTitle": "The AI draft conflicts with your preset",
  "preset.conflictBody": "You already filled these fields and the AI wrote them differently. By default only blanks are filled; your own text is kept.",
  "preset.conflictAll": "Replace the preset",
  "preset.conflictFill": "Fill blanks only",
  "preset.savedDoc": "Document preset saved",
  "preset.savedProject": "Project preset saved",
  "preset.edit": "Edit preset",
  "preset.empty": "No translation preset yet.",
  "preset.import": "Import preset file",
  "preset.export": "Export preset file",
  "preset.importHint": "Accepts the DOCX exported here or a two-column XLSX. Project and document presets can import each other; fields match by name.",
  "preset.importedFrom": "Loaded preset content from “{name}”.",
  "preset.importWarnings": "Note: {text}",
  "preset.importFailed": "That file could not be read. Use a DOCX or XLSX exported by the plugin.",
  "preset.exported": "Preset file exported.",
  "preset.exportHint": "Exports a DOCX you can edit in Word. Field names and structure are fixed; edit the content column only.",
  "panel.projectPresetHint": "Edit the translation preset of the owning project.",
  "panel.projectDetailHint": "Open the project that owns this document.",
  "qa.title": "Checks",
  "qa.refresh": "Re-run checks",
  "qa.empty": "No issues found.",
  "qa.loading": "Running checks…",
  "qa.reviewing": "Reviewing…",
  "qa.reviewTitle": "AI review suggestions",
  "qa.reviewEmpty": "The model found no sentence worth changing.",
  "qa.reviewApply": "Use suggestion",
  "qa.high": "High",
  "qa.medium": "Medium",
  "qa.low": "Low",
  "qa.jump": "Jump to segment",
  "qa.risk": "High risk",
  "qa.code.TERM_FORBIDDEN": "Forbidden term",
  "qa.code.LENGTH_DRIFT": "Length drift",
  "qa.code.SUBTITLE_OVERLAP": "Subtitle overlap",
  "qa.fixCopy": "Copy source",
  "qa.fixClear": "Clear target",
  "qa.fixTerm": "Insert term",
  "toast.qaFixed": "Segment fixed; checks refreshed",
  "toast.unconfirmed": "Confirmation revoked; editing is enabled again",
  "toast.briefSaved": "Document preset saved",
  "toast.termForbidden": "This is a forbidden term and cannot be inserted",
  "editor.resources": "Resources",
  "resources.title": "Document resources",
  "resources.hint": "Limit which translation memories and glossaries this document reads and writes. Without inheritance, only the selected libraries are used.",
  "resources.inheritTm": "Inherit global TM mounts",
  "resources.inheritGlossary": "Inherit global glossary mounts",
  "resources.tm": "Translation memories",
  "resources.glossary": "Glossaries",
  "resources.defaultWrite": "Default write",
  "resources.followDefault": "Follow global default",
  "resources.firstBound": "First bound library",
  "resources.empty": "No libraries available.",
  "resources.save": "Save resources",
  "toast.resourcesSaved": "Document resources saved",
  "editor.analysis": "Analysis",
  "analysis.title": "Document analysis",
  "analysis.hint": "Counted against the memory bound to this document; match rate is a quoting aid.",
  "analysis.words": "Words",
  "analysis.characters": "Characters",
  "analysis.segments": "Segments",
  "analysis.duplicates": "Duplicate segments",
  "analysis.translated": "With target",
  "analysis.confirmed": "Confirmed",
  "analysis.ice": "ICE / context",
  "analysis.exact": "Exact",
  "analysis.fuzzy85": "85–99%",
  "analysis.fuzzy70": "70–84%",
  "analysis.new": "New",
  "analysis.matchRate": "Match rate",
  "analysis.leverage": "Weighted leverage",
  "analysis.exportCsv": "Export CSV",
  "analysis.exportJson": "Export JSON",
  "analysis.close": "Close",
  "replace.open": "Find & replace",
  "replace.title": "Find & replace",
  "replace.hint": "Find and replace in source or target. Preview the impact before applying.",
  "replace.query": "Find",
  "replace.queryPlaceholder": "Text to find",
  "replace.replacement": "Replace with",
  "replace.replacementPlaceholder": "Leave empty to delete",
  "replace.scope": "Scope",
  "replace.scope.target": "Target only",
  "replace.scope.source": "Source only",
  "replace.scope.both": "Source and target",
  "replace.matchCase": "Match case",
  "replace.regex": "Regular expression",
  "replace.preview": "Preview",
  "replace.apply": "Apply replacement",
  "replace.undo": "Undo last replacement",
  "replace.results": "{count} matches across {segments} segments",
  "replace.truncated": "Too many matches; showing the first 200.",
  "replace.noResults": "No matches.",
  "replace.field.source": "Source",
  "replace.field.target": "Target",
  "toast.replaced": "Replaced {count} occurrences",
  "toast.replaceUndone": "Replacement undone",
  "palette.title": "Command palette",
  "palette.placeholder": "Type a command…",
  "palette.empty": "No matching commands.",
  "palette.footer": "↑↓ select · Enter run · Esc close · Ctrl+K open",
  "cmd.new": "New document",
  "cmd.newHint": "Start from text or a file",
  "cmd.import": "Import file",
  "cmd.export": "Export",
  "cmd.pretranslate": "Pre-translate",
  "cmd.replace": "Find & replace",
  "cmd.brief": "Document translation preset",
  "cmd.resources": "Document resources",
  "cmd.analysis": "Document analysis",
  "cmd.clearPretranslated": "Clear pre-translated targets",
  "cmd.notes": "Segment notes",
  "editor.notes": "Notes",
  "notes.title": "Segment notes",
  "notes.hint": "Notes stay in this document and are never written to TM.",
  "notes.empty": "No notes yet.",
  "notes.placeholder": "Review notes, terminology questions, or hints for the AI assistant…",
  "notes.add": "Add note",
  "notes.save": "Save",
  "notes.cancel": "Cancel",
  "notes.edit": "Edit",
  "notes.delete": "Delete",
  "notes.user": "You",
  "toast.noteSaved": "Note saved",
  "toast.noteDeleted": "Note deleted",
  "cmd.documents": "Document workspace",
  "cmd.libraries": "Library manager",
  "cmd.align": "Alignment",
  "cmd.settings": "Settings"
});
Object.assign(JA, {
  "preset.help": "ヘルプ",
  "preset.helpTitle": "参考ファイルからプリセットを作るには",
  "preset.helpWhat": "既存の訳文から「領域・読者・トーン・補足・訳さない語・スタイル例」を学び、下のフォームに入れるだけです。自動保存はしません。",
  "preset.helpModes": "3 つのモード：原文と訳文を別々に選ぶとリストの順に対応します。バイリンガルは 2 列の DOCX/XLSX。訳文のみは訳文の語彙と文体を学びます。",
  "preset.helpRepeat": "再実行は既定で空欄だけを埋めるので、手で直した内容は残ります。「すべて置換」も選べます。",
  "preset.helpPriority": "優先順位：手動編集 > プリセットファイルの読み込み > 参考ファイルからの学習。",
  "preset.helpQuota": "上限：片側 3 件まで。1 プロジェクトで 12 件・20 万文字まで。モデルが読むのは合計 3 万文字（各ファイル先頭 60 行）で、超えた分は切り詰めて結果に表示します。",
  "preset.helpRecords": "実行のたびにプリセットの「学習履歴」に残ります（最大 12 件）。追跡用で、プロンプトには入りません。",
  "preset.helpClose": "説明を閉じる",
  "panel.qa": "チェック",
  "panel.concordance": "検索",
  "panel.concordancePlaceholder": "翻訳メモリを検索…",
  "panel.concordanceHint": "マウント中の TM を原文・訳文で検索し、結果をクリックすると現在のセグメントの訳文に書き込みます。",
  "panel.noConcordance": "一致なし。",
  "panel.searchConcordance": "検索",
  "panel.briefHint": "翻訳者と AI アシスタント向けの分野・読者・文体・用語の制約。",
  "panel.termForbidden": "禁止",
  "panel.termPreferred": "必須",
  "brief.title": "文書翻訳プリセット",
  "brief.hint": "この情報は AI 翻訳・AI 再翻訳・AI 校閲・AI アシスタントの文脈に渡されます。空欄は制約なし。",
  "brief.domain": "学科背景",
  "brief.audience": "目标读者",
  "brief.tone": "译文风格",
  "brief.notes": "翻译细则",
  "brief.doNotTranslate": "不译说明",
  "brief.styleSample": "风格样例",
  "brief.save": "文書プリセットを保存",
  "brief.empty": "文書プリセットは未入力です",
  "brief.placeholder.domain": "例：法律、医療、ゲーム",
  "brief.placeholder.audience": "例：エンドユーザー、開発者",
  "brief.placeholder.tone": "例：正式、簡潔、会話的",
  "brief.placeholder.notes": "用語の好み、書式、背景…",
  "brief.placeholder.doNotTranslate": "1 行に 1 語句",
  "brief.placeholder.styleSample": "希望するスタイルの訳文を貼り付け…",
  "editor.unconfirm": "確認を取り消す",
  "editor.unconfirmHint": "「翻訳済み（未確認）」に戻します。翻訳メモリは変更しません",
  "editor.editSource": "原文を編集",
  "editor.editSourceHint": "訳文は残ります。確認済みは「訳文あり・未確認」に戻り、古い TM 項目は削除されます。",
  "editor.editSourceSave": "原文を保存",
  "editor.sourceEdited": "原文を更新しました",
  "editor.sourceRestored": "原文を元に戻しました",
  "editor.sourceFilterMoved": "編集後の句段は現在のフィルタに一致しなくなりました。",
  "editor.undo": "編集を元に戻す",
  "editor.redo": "編集をやり直す",
  "editor.lock": "ロック",
  "editor.unlock": "ロック解除",
  "editor.locked": "ロック中",
  "toast.locked": "セグメントをロックしました",
  "toast.unlocked": "セグメントのロックを解除しました",
  "editor.brief": "文書プリセット",
  "editor.projectBrief": "プロジェクトプリセット",
  "editor.projectDetail": "プロジェクト",
  "preset.docTitle": "文書翻訳プリセット",
  "preset.projectTitle": "プロジェクト翻訳プリセット",
  "preset.docHint": "これらの情報は AI 翻訳・AI 再翻訳・AI 校閲・AI アシスタントの文脈に渡されます。空欄は制約なし。",
  "preset.projectHint": "プロジェクトプリセットは各文書の既定値です。文書プリセットは同じ項目を上書きします。",
  "preset.learning": "学習中…",
  "preset.learnedFrom": "「{names}」から学習しました。以下は自由に修正できます。",
  "preset.saveDoc": "文書プリセットを保存",
  "preset.saveProject": "プロジェクトプリセットを保存",
  "preset.startLearn": "学習を開始",
  "preset.mode.pair": "2 ファイル（原文＋訳文）",
  "preset.mode.bilingual": "1 ファイル・対訳",
  "preset.mode.target": "1 ファイル・訳文のみ",
  "preset.learnTitle": "参考文档归纳",
  "preset.learnSummary": "二文書：原文と訳文を別々にアップロード。バイリンガル：2列の DOCX/XLSX。訳文のみ：目的語の参考文書から文体を学ぶ",
  "preset.pickFile": "ファイルを選択",
  "preset.conflictHint": "既に内容がある項目です。「既存を保持」は今の内容を残してファイル側を無視し、「ファイルを使用」はファイル内容で上書き、「両方を統合」は既存の後ろにファイル内容を足します。",
  "preset.conflict.keep": "既存を保持",
  "preset.conflict.replace": "ファイルを使用",
  "preset.conflict.merge": "両方を統合",
  "preset.diff": "差分",
  "preset.diffTitle": "既存プリセットとの差分",
  "preset.diffAll": "すべての差分",
  "preset.diffAllTitle": "全項目の差分",
  "preset.diffExisting": "既存プリセット",
  "preset.diffIncoming": "ファイルの内容",
  "preset.diffOnlyExisting": "既存のみ",
  "preset.diffOnlyIncoming": "ファイルのみ",
  "preset.diffSame": "内容は同じです",
  "preset.diffClose": "閉じる",
  "preset.loading": "翻訳プリセットを読み込み中…",
  "preset.meta": "最終更新：{source} · {time}",
  "preset.source.manual": "手動編集",
  "preset.source.ai": "AI 整理",
  "preset.conflictTitle": "AI の内容が既存のプリセットと競合します",
  "preset.conflictBody": "すでに入力した項目に、AI が別の文面を返しました。既定では空欄だけを補完し、入力済みの内容は上書きしません。",
  "preset.conflictAll": "既存のプリセットを置き換える",
  "preset.conflictFill": "空欄だけ補完",
  "preset.savedDoc": "文書プリセットを保存しました",
  "preset.savedProject": "プロジェクトプリセットを保存しました",
  "preset.edit": "プリセットを編集",
  "preset.empty": "プリセットは未設定です。",
  "preset.import": "プリセットを読み込む",
  "preset.export": "プリセットを書き出す",
  "preset.importHint": "プラグインが書き出した DOCX か 2 列の XLSX を読み取ります。プロジェクトと文書のプリセットは相互に読み込め、項目は名前で照合します。",
  "preset.importedFrom": "「{name}」からプリセットを読み込みました。",
  "preset.importWarnings": "ヒント：{text}",
  "preset.importFailed": "このファイルを読み取れませんでした。プラグインが書き出した DOCX または XLSX をお使いください。",
  "preset.exported": "プリセットを書き出しました。",
  "preset.exportHint": "Word で編集できる DOCX を書き出します。項目名と構造は固定で、内容の列だけを編集してください。",
  "panel.projectPresetHint": "この文書が属するプロジェクトのプリセットを編集します。",
  "panel.projectDetailHint": "この文書が属するプロジェクトを開きます。",
  "qa.title": "チェック",
  "qa.refresh": "再チェック",
  "qa.empty": "問題はありません。",
  "qa.loading": "チェック中…",
  "qa.reviewing": "校閲中…",
  "qa.reviewTitle": "AI 校閲の提案",
  "qa.reviewEmpty": "モデルが修正すべき文を見つけませんでした。",
  "qa.reviewApply": "提案を反映",
  "qa.high": "高",
  "qa.medium": "中",
  "qa.low": "低",
  "qa.jump": "セグメントへ",
  "qa.risk": "高リスク",
  "qa.code.TERM_FORBIDDEN": "禁止用語",
  "qa.code.LENGTH_DRIFT": "長さの不一致",
  "qa.code.SUBTITLE_OVERLAP": "字幕の重なり",
  "qa.fixCopy": "原文をコピー",
  "qa.fixClear": "訳文を空にする",
  "qa.fixTerm": "用語を挿入",
  "toast.qaFixed": "修正しました。チェックを更新しました",
  "toast.unconfirmed": "確認を取り消しました。編集を続けられます",
  "toast.briefSaved": "文書プリセットを保存しました",
  "toast.termForbidden": "禁止用語のため挿入できません",
  "editor.resources": "リソース",
  "resources.title": "文書リソース",
  "resources.hint": "この文書が読み書きする TM と用語集を限定します。「グローバルを継承」を外すと、下で選んだライブラリだけを使います。",
  "resources.inheritTm": "グローバル TM マウントを継承",
  "resources.inheritGlossary": "グローバル用語集マウントを継承",
  "resources.tm": "翻訳メモリ",
  "resources.glossary": "用語集",
  "resources.defaultWrite": "既定の書き込み先",
  "resources.followDefault": "グローバル既定に従う",
  "resources.firstBound": "最初のバインド先",
  "resources.empty": "利用できるライブラリがありません。",
  "resources.save": "リソースを保存",
  "toast.resourcesSaved": "文書リソースを保存しました",
  "editor.analysis": "分析",
  "analysis.title": "文書分析",
  "analysis.hint": "この文書に紐づく TM で集計します。マッチ率は見積もりの参考値です。",
  "analysis.words": "語数",
  "analysis.characters": "文字数",
  "analysis.segments": "セグメント",
  "analysis.duplicates": "重複セグメント",
  "analysis.translated": "訳文あり",
  "analysis.confirmed": "確認済み",
  "analysis.ice": "ICE / コンテキスト",
  "analysis.exact": "完全一致",
  "analysis.fuzzy85": "85–99%",
  "analysis.fuzzy70": "70–84%",
  "analysis.new": "新規",
  "analysis.matchRate": "マッチ率",
  "analysis.leverage": "加重レバレッジ",
  "analysis.exportCsv": "CSV を書き出す",
  "analysis.exportJson": "JSON を書き出す",
  "analysis.close": "閉じる",
  "replace.open": "検索と置換",
  "replace.title": "検索と置換",
  "replace.hint": "原文または訳文を検索して置換します。適用前に影響範囲をプレビューしてください。",
  "replace.query": "検索",
  "replace.queryPlaceholder": "検索するテキスト",
  "replace.replacement": "置換後",
  "replace.replacementPlaceholder": "空欄なら削除",
  "replace.scope": "範囲",
  "replace.scope.target": "訳文のみ",
  "replace.scope.source": "原文のみ",
  "replace.scope.both": "原文と訳文",
  "replace.matchCase": "大文字と小文字を区別",
  "replace.regex": "正規表現",
  "replace.preview": "プレビュー",
  "replace.apply": "置換を適用",
  "replace.undo": "直前の置換を元に戻す",
  "replace.results": "{count} 件、{segments} セグメント",
  "replace.truncated": "件数が多いため先頭 200 件のみ表示します。",
  "replace.noResults": "一致なし。",
  "replace.field.source": "原文",
  "replace.field.target": "訳文",
  "toast.replaced": "{count} 件置換しました",
  "toast.replaceUndone": "置換を元に戻しました",
  "palette.title": "コマンドパレット",
  "palette.placeholder": "コマンドを入力…",
  "palette.empty": "一致するコマンドがありません。",
  "palette.footer": "↑↓ 選択 · Enter 実行 · Esc 閉じる · Ctrl+K 開く",
  "cmd.new": "新規文書",
  "cmd.newHint": "テキストまたはファイルから開始",
  "cmd.import": "ファイルをインポート",
  "cmd.export": "エクスポート",
  "cmd.pretranslate": "事前翻訳",
  "cmd.replace": "検索と置換",
  "cmd.brief": "文書翻訳プリセット",
  "cmd.resources": "文書リソース",
  "cmd.analysis": "文書分析",
  "cmd.clearPretranslated": "事前翻訳をクリア",
  "cmd.notes": "セグメントメモ",
  "editor.notes": "メモ",
  "notes.title": "セグメントメモ",
  "notes.hint": "メモはこの文書にのみ保存され、TM には書き込まれません。",
  "notes.empty": "メモはまだありません。",
  "notes.placeholder": "校閲メモ・用語の疑問・AI アシスタントへの指示…",
  "notes.add": "メモを追加",
  "notes.save": "保存",
  "notes.cancel": "キャンセル",
  "notes.edit": "編集",
  "notes.delete": "削除",
  "notes.user": "あなた",
  "toast.noteSaved": "メモを保存しました",
  "toast.noteDeleted": "メモを削除しました",
  "cmd.documents": "文書ワークスペース",
  "cmd.libraries": "ライブラリ管理",
  "cmd.align": "アラインメント",
  "cmd.settings": "設定"
});
Object.assign(ZH, {
  "editor.merge": "合并下一段",
  "editor.split": "拆分",
  "editor.mergeHint": "把当前句段和同一段落的下一句合并（按住 Shift 可跨段落强制合并）；合并后确认状态会重置。",
  "term.defineTitle": "定义为术语",
  "term.defineHint": "在原文与译文里各选中对应文字，确认后自动加入项目挂载的术语库。",
  "term.firstHint": "这是第一次添加术语：勾选「以后默认写入这个术语库」，之后新术语会直接进这个库。",
  "term.source": "原文术语",
  "term.target": "译文术语",
  "term.library": "写入术语库",
  "term.remember": "以后默认写入这个术语库",
  "term.note": "备注（可选）",
  "term.save": "保存术语",
  "term.cancel": "取消",
  "term.menuItem": "定义为术语…",
  "term.menuHint": "先在原文与译文里各选中一段文字",
  "term.noDocument": "请先打开一个文档",
  "term.saved": "术语已加入术语库",
  "term.defaultSaved": "已更新默认术语库",
  "editor.splitHint": "按译文光标位置大致拆分当前句段；DOCX 中两半仍属同一段落，导出时以换行分隔；拆分后两侧都需要重新确认。",
  "ai.title": "AI 助理",
  "ai.name": "AI",
  "ai.you": "你",
  "ai.hint": "先跟 AI 说明这份文档的背景、读者与风格要求，保存后会用于翻译。",
  "ai.empty": "还没有对话。可以在下面写下背景、读者、风格等要求。",
  "ai.thinking": "AI 正在思考…",
  "ai.briefPreview": "AI 整理出的文档翻译预设",
  "ai.saveDocPreset": "存为文档预设",
  "ai.saveProjectPreset": "存为项目预设",
  "ai.mergedDoc": "已合并文档翻译预设（共 {count} 个字段）",
  "ai.mergedProject": "已合并项目翻译预设（{name}，共 {count} 个字段）",
  "ai.placeholder": "例如：读者是中文科普读者；人名保留英文；语气学术但通顺",
  "ai.send": "发送",
  "ai.clear": "清空对话",
  "ai.close": "关闭",
  "ai.noDocument": "请先打开或新建一个文档。",
  "ai.barLabel": "AI",
  "ai.barPlaceholder": "给 AI 下指令，回车发送（会打开对话）",
  "ai.barOpen": "展开对话",
  "ai.failed": "AI 调用失败",
  "ai.loadFailed": "加载对话失败",
  "toast.merged": "已合并句段",
  "toast.split": "已拆分句段",
  "modal.confirm.mergeTitle": "合并句段",
  "modal.confirm.merge": "合并会新建一个句段，并丢失两条原文各自的确认状态。确定继续？",
  "modal.confirm.splitTitle": "拆分句段",
  "modal.confirm.split": "拆分后两侧都会变成未确认状态，译文按比例切开。确定继续？",
  "editor.shift": "平移",
  "editor.shiftHint": "按秒平移当前文档所有字幕时间码；不能产生负时间码。",
  "editor.mergeCue": "合并下一条",
  "editor.splitCue": "按中点拆分",
  "toast.cuesMerged": "已合并字幕",
  "toast.cueSplit": "已拆分字幕",
  "toast.subtitlesShifted": "已平移字幕时间轴",
  "modal.confirm.shiftTitle": "平移字幕",
  "modal.confirm.shiftCue": "会平移当前文档所有字幕的时间码，且不修改译文。确定继续？",
  "modal.confirm.mergeCue": "合并当前字幕和下一条，时间范围取两者首尾；确定继续？",
  "modal.confirm.splitCue": "会在当前字幕时间范围的中点拆成两条，译文按比例切开；确定继续？"
});
Object.assign(EN, {
  "editor.merge": "Merge next",
  "editor.split": "Split",
  "editor.mergeHint": "Merge this segment with the next one in the same paragraph; confirmation resets.",
  "term.defineTitle": "Define term",
  "term.defineHint": "Select the matching text in the source and target panes; the term is added to a mounted glossary.",
  "term.firstHint": "First term: tick the default box to always write new terms to this glossary.",
  "term.source": "Source term",
  "term.target": "Target term",
  "term.library": "Glossary",
  "term.remember": "Always write new terms to this glossary",
  "term.note": "Note (optional)",
  "term.save": "Save term",
  "term.cancel": "Cancel",
  "term.menuItem": "Define as term…",
  "term.menuHint": "Select text in both the source and the target first",
  "term.noDocument": "Open a document first",
  "term.saved": "Term added",
  "term.defaultSaved": "Default glossary updated",
  "editor.splitHint": "Split at the target cursor position; in DOCX both halves stay in the same paragraph, separated by a line break. Both halves need confirmation again.",
  "ai.title": "AI assistant",
  "ai.name": "AI",
  "ai.you": "You",
  "ai.hint": "Describe the document background, audience and tone; once saved, it feeds translation.",
  "ai.empty": "No conversation yet. Write background, audience or style requirements below.",
  "ai.thinking": "AI is thinking…",
  "ai.briefPreview": "Document preset drafted by AI",
  "ai.saveDocPreset": "Save document preset",
  "ai.saveProjectPreset": "Save project preset",
  "ai.mergedDoc": "Merged into the document preset ({count} fields)",
  "ai.mergedProject": "Merged into the project preset ({name}, {count} fields)",
  "ai.placeholder": "e.g. readers are Chinese popular-science audience; keep names in English; academic but readable",
  "ai.send": "Send",
  "ai.clear": "Clear chat",
  "ai.close": "Close",
  "ai.noDocument": "Open or create a document first.",
  "ai.barLabel": "AI",
  "ai.barPlaceholder": "Instruct the AI; Enter sends (opens the chat)",
  "ai.barOpen": "Open chat",
  "ai.failed": "AI request failed",
  "ai.loadFailed": "Could not load the chat",
  "toast.merged": "Segment merged",
  "toast.split": "Segment split",
  "modal.confirm.mergeTitle": "Merge segments",
  "modal.confirm.merge": "Merging creates a new segment and discards the confirmation state of both originals. Continue?",
  "modal.confirm.splitTitle": "Split segment",
  "modal.confirm.split": "Both halves become unconfirmed and the target is split proportionally. Continue?",
  "editor.shift": "Shift",
  "editor.shiftHint": "Shift every subtitle cue in this document by seconds; negative timecodes are rejected.",
  "editor.mergeCue": "Merge next cue",
  "editor.splitCue": "Split at midpoint",
  "toast.cuesMerged": "Cues merged",
  "toast.cueSplit": "Cue split",
  "toast.subtitlesShifted": "Subtitle timeline shifted",
  "modal.confirm.shiftTitle": "Shift subtitles",
  "modal.confirm.shiftCue": "Every cue in this document moves by the same offset. Translations are unchanged. Continue?",
  "modal.confirm.mergeCue": "Merge this cue with the next one, using the outer time range. Continue?",
  "modal.confirm.splitCue": "Split this cue at its midpoint; the translation is split proportionally. Continue?"
});
Object.assign(JA, {
  "editor.merge": "次を結合",
  "editor.split": "分割",
  "editor.mergeHint": "同じ段落の次のセグメントと結合します。確認状態はリセットされます。",
  "term.defineTitle": "用語を登録",
  "term.defineHint": "原文と訳文でそれぞれ該当する文字列を選択してください。確定するとマウント中の用語集に追加されます。",
  "term.firstHint": "初回の登録です。「今後はこの用語集に書き込む」にチェックすると、以後の用語はここに入ります。",
  "term.source": "原語の用語",
  "term.target": "訳語",
  "term.library": "用語集",
  "term.remember": "今後はこの用語集に書き込む",
  "term.note": "メモ（任意）",
  "term.save": "用語を保存",
  "term.cancel": "キャンセル",
  "term.menuItem": "用語として登録…",
  "term.menuHint": "先に原文と訳文で文字列を選択してください",
  "term.noDocument": "先にドキュメントを開いてください",
  "term.saved": "用語を追加しました",
  "term.defaultSaved": "既定の用語集を更新しました",
  "editor.splitHint": "訳文のカーソル位置を目安に分割します。DOCX では両方が同じ段落に残り、改行で区切られます。両側とも再確認が必要です。",
  "ai.title": "AI アシスタント",
  "ai.name": "AI",
  "ai.you": "あなた",
  "ai.hint": "この文書の背景・読者・文体を伝えてください。保存すると翻訳時に参照されます。",
  "ai.empty": "まだ会話がありません。背景・読者・スタイルなどの要件を下に書いてください。",
  "ai.thinking": "AI が考えています…",
  "ai.briefPreview": "AI がまとめた文書翻訳プリセット",
  "ai.saveDocPreset": "文書プリセットを保存",
  "ai.saveProjectPreset": "プロジェクトプリセットを保存",
  "ai.mergedDoc": "文書翻訳プリセットに統合しました（{count} 項目）",
  "ai.mergedProject": "プロジェクト翻訳プリセット（{name}）に統合しました（{count} 項目）",
  "ai.placeholder": "例：読者は中国語の一般読者／人名は英語のまま／学術的だが読みやすく",
  "ai.send": "送信",
  "ai.clear": "会話を消去",
  "ai.close": "閉じる",
  "ai.noDocument": "先に文書を開くか作成してください。",
  "ai.barLabel": "AI",
  "ai.barPlaceholder": "AI へ指示（Enter で送信・会話を開く）",
  "ai.barOpen": "会話を開く",
  "ai.failed": "AI の呼び出しに失敗しました",
  "ai.loadFailed": "会話を読み込めませんでした",
  "toast.merged": "セグメントを結合しました",
  "toast.split": "セグメントを分割しました",
  "modal.confirm.mergeTitle": "セグメントを結合",
  "modal.confirm.merge": "結合すると新しいセグメントになり、元の確認状態は失われます。続行しますか？",
  "modal.confirm.splitTitle": "セグメントを分割",
  "modal.confirm.split": "分割後は両側とも未確認になり、訳文は比率で分割されます。続行しますか？",
  "editor.shift": "シフト",
  "editor.shiftHint": "文書内の全字幕を秒単位でシフトします。負のタイムコードは拒否されます。",
  "editor.mergeCue": "次のキューを結合",
  "editor.splitCue": "中点で分割",
  "toast.cuesMerged": "字幕を結合しました",
  "toast.cueSplit": "字幕を分割しました",
  "toast.subtitlesShifted": "字幕タイムラインをシフトしました",
  "modal.confirm.shiftTitle": "字幕をシフト",
  "modal.confirm.shiftCue": "文書内の全キューを同じ量だけ移動します。訳文は変更しません。続行しますか？",
  "modal.confirm.mergeCue": "現在のキューと次を結合し、外側の時間範囲を使います。続行しますか？",
  "modal.confirm.splitCue": "現在のキューの中央で二分割し、訳文を比率で分けます。続行しますか？"
});
Object.assign(ZH, {
  "error.generic": "操作失败。",
  "error.parse": "文件解析失败。",
  "error.noUnits": "文件里没有可导入的内容。",
  "error.empty": "内容为空。",
  "error.notFound": "找不到对应的内容。",
  "error.notMounted": "相关翻译记忆库或术语库尚未挂载。",
  "error.bound": "还没有绑定翻译记忆库。",
  "error.tooLarge": "内容超出大小上限。",
  "error.tooLong": "文本超出长度上限。",
  "error.tooMany": "数量超出上限。",
  "error.invalid": "输入无效。",
  "error.failed": "操作失败，请稍后重试。",
  "error.required": "缺少必要的信息。",
  "error.unsupported": "不支持该格式或类型。",
  "error.mismatch": "内容对不上，无法继续。",
  "error.PROJECT_LANGUAGE_MISMATCH": "该文档与目标项目的语言对不一致，无法移入。",
  "error.PROJECT_LANGUAGE_LOCKED": "项目「{project}」的语言对在创建时就固定了，不能修改。需要别的语言对请新建项目。",
  "error.NO_DOCUMENT": "尚未打开任何文档。",
  "error.NO_SEGMENTS": "当前文档还没有句段。",
  "error.NO_SUGGESTION": "没有可用的建议译文。",
  "error.SEGMENT_LOCKED": "该句段已锁定，请先解锁。",
  "error.SEGMENT_OUT_OF_RANGE": "该句段不存在。",
  "error.ALREADY_CONFIRMED": "该句段已经确认。",
  "error.NOT_CONFIRMED": "该句段尚未确认。",
  "error.EMPTY_FILE": "文件内容为空。",
  "error.EMPTY_TERM": "术语不能为空。",
  "error.EMPTY_TM_ENTRY": "翻译记忆库条目不能为空。",
  "error.EMPTY_NOTE": "备注内容为空。",
  "error.EMPTY_QUERY": "请输入要查找的内容。",
  "error.EMPTY_SEGMENT": "句段内容为空。",
  "error.EMPTY_SOURCE": "原文为空。",
  "error.EMPTY_TARGET": "译文为空。",
  "error.EMPTY_BATCH": "没有可分批处理的内容。",
  "error.EMPTY_GLOSSARY_IMPORT": "没有可导入的术语。",
  "error.EMPTY_GLOSSARY_MOUNT": "还没有挂载术语库。",
  "error.EMPTY_TM_MOUNT": "还没有挂载翻译记忆库。",
  "error.EMPTY_REPLACE_QUERY": "查找内容不能为空。",
  "error.EMPTY_REPLACE_UNDO": "没有可撤销的替换。",
  "error.INVALID_REGEX": "正则表达式无效。",
  "error.ALIGN_INPUT": "对齐输入无效。",
  "error.DUPLICATE_TM_ENTRY": "翻译记忆库里已经有相同的原文。",
  "error.SAME_TM_LIBRARY": "不能选择同一个翻译记忆库。",
  "error.PLACEHOLDER_MISMATCH": "占位符与原文不一致。",
  "error.REPLACE_UNDO_MISMATCH": "文档已变化，无法撤销上次替换。",
  "error.LOCALIZATION_YAML_NESTED": "不支持嵌套的 YAML 字符串文件。",
  "error.UNKNOWN_METHOD": "该操作不受支持。",
  "error.REVIEW_UNAVAILABLE": "没有可用的审校服务。",
  "error.NETWORK": "无法连接到 AI辅助翻译服务。",
  "error.HTTP": "服务返回 HTTP {status}。",
  "error.CLIPBOARD": "当前环境不支持剪贴板。"
});
Object.assign(EN, {
  "error.generic": "Something went wrong.",
  "error.parse": "That file could not be parsed.",
  "error.noUnits": "There is nothing to import in that file.",
  "error.empty": "There is nothing here.",
  "error.notFound": "That item no longer exists.",
  "error.notMounted": "The memory or glossary is not mounted.",
  "error.bound": "No memory is bound yet.",
  "error.tooLarge": "That is over the size limit.",
  "error.tooLong": "That text is too long.",
  "error.tooMany": "That is over the limit.",
  "error.invalid": "That input is not valid.",
  "error.failed": "That failed; please try again.",
  "error.required": "Some required information is missing.",
  "error.unsupported": "That format or type is not supported.",
  "error.mismatch": "That content does not line up, so it cannot continue.",
  "error.PROJECT_LANGUAGE_MISMATCH": "The language pair of this document does not match the target project, so it cannot be moved in.",
  "error.PROJECT_LANGUAGE_LOCKED": 'The language pair of project "{project}" is fixed when it is created and cannot be changed. Create a new project if you need another pair.',
  "error.NO_DOCUMENT": "No document is open.",
  "error.NO_SEGMENTS": "This document has no segments yet.",
  "error.NO_SUGGESTION": "No suggested translation is available.",
  "error.SEGMENT_LOCKED": "This segment is locked; unlock it first.",
  "error.SEGMENT_OUT_OF_RANGE": "That segment does not exist.",
  "error.ALREADY_CONFIRMED": "This segment is already confirmed.",
  "error.NOT_CONFIRMED": "This segment is not confirmed yet.",
  "error.EMPTY_FILE": "That file is empty.",
  "error.EMPTY_TERM": "The term cannot be empty.",
  "error.EMPTY_TM_ENTRY": "The memory entry cannot be empty.",
  "error.EMPTY_NOTE": "The note is empty.",
  "error.EMPTY_QUERY": "Enter something to search for.",
  "error.EMPTY_SEGMENT": "That segment is empty.",
  "error.EMPTY_SOURCE": "The source text is empty.",
  "error.EMPTY_TARGET": "The translation is empty.",
  "error.EMPTY_BATCH": "There is nothing to process in batches.",
  "error.EMPTY_GLOSSARY_IMPORT": "There are no terms to import.",
  "error.EMPTY_GLOSSARY_MOUNT": "No glossary is mounted.",
  "error.EMPTY_TM_MOUNT": "No memory is mounted.",
  "error.EMPTY_REPLACE_QUERY": "The search text cannot be empty.",
  "error.EMPTY_REPLACE_UNDO": "There is no replacement to undo.",
  "error.INVALID_REGEX": "That regular expression is not valid.",
  "error.ALIGN_INPUT": "The alignment input is not valid.",
  "error.DUPLICATE_TM_ENTRY": "The memory already has this source text.",
  "error.SAME_TM_LIBRARY": "Pick two different memories.",
  "error.PLACEHOLDER_MISMATCH": "The placeholders do not match the source.",
  "error.REPLACE_UNDO_MISMATCH": "The document changed, so the last replacement cannot be undone.",
  "error.LOCALIZATION_YAML_NESTED": "Nested YAML string files are not supported.",
  "error.UNKNOWN_METHOD": "That operation is not supported.",
  "error.REVIEW_UNAVAILABLE": "No review service is available.",
  "error.NETWORK": "Could not reach the AI Translation service.",
  "error.HTTP": "The service returned HTTP {status}.",
  "error.CLIPBOARD": "Clipboard access is not available here."
});
Object.assign(JA, {
  "error.generic": "操作に失敗しました。",
  "error.parse": "ファイルを解析できませんでした。",
  "error.noUnits": "インポートできる内容がありません。",
  "error.empty": "内容が空です。",
  "error.notFound": "対象が見つかりません。",
  "error.notMounted": "メモリまたは用語集がマウントされていません。",
  "error.bound": "メモリが紐付いていません。",
  "error.tooLarge": "サイズ上限を超えています。",
  "error.tooLong": "テキストが長すぎます。",
  "error.tooMany": "上限を超えています。",
  "error.invalid": "入力が正しくありません。",
  "error.failed": "失敗しました。もう一度お試しください。",
  "error.required": "必要な情報が不足しています。",
  "error.unsupported": "その形式には対応していません。",
  "error.mismatch": "内容が一致しないため続行できません。",
  "error.PROJECT_LANGUAGE_MISMATCH": "この文書の言語ペアは移動先プロジェクトと異なるため、移動できません。",
  "error.PROJECT_LANGUAGE_LOCKED": "プロジェクト「{project}」の言語ペアは作成時に固定され、変更できません。別のペアが必要なら新規プロジェクトを作成してください。",
  "error.NO_DOCUMENT": "文書が開かれていません。",
  "error.NO_SEGMENTS": "この文書にはまだセグメントがありません。",
  "error.NO_SUGGESTION": "利用できる提案訳がありません。",
  "error.SEGMENT_LOCKED": "このセグメントはロックされています。先に解除してください。",
  "error.SEGMENT_OUT_OF_RANGE": "そのセグメントは存在しません。",
  "error.ALREADY_CONFIRMED": "このセグメントは確認済みです。",
  "error.NOT_CONFIRMED": "このセグメントはまだ確認されていません。",
  "error.EMPTY_FILE": "ファイルの内容が空です。",
  "error.EMPTY_TERM": "用語を入力してください。",
  "error.EMPTY_TM_ENTRY": "メモリの項目を入力してください。",
  "error.EMPTY_NOTE": "メモの内容が空です。",
  "error.EMPTY_QUERY": "検索する語句を入力してください。",
  "error.EMPTY_SEGMENT": "セグメントの内容が空です。",
  "error.EMPTY_SOURCE": "原文が空です。",
  "error.EMPTY_TARGET": "訳文が空です。",
  "error.EMPTY_BATCH": "バッチ処理する内容がありません。",
  "error.EMPTY_GLOSSARY_IMPORT": "インポートできる用語がありません。",
  "error.EMPTY_GLOSSARY_MOUNT": "用語集がマウントされていません。",
  "error.EMPTY_TM_MOUNT": "メモリがマウントされていません。",
  "error.EMPTY_REPLACE_QUERY": "検索語を入力してください。",
  "error.EMPTY_REPLACE_UNDO": "取り消せる置換がありません。",
  "error.INVALID_REGEX": "正規表現が正しくありません。",
  "error.ALIGN_INPUT": "アラインメントの入力が正しくありません。",
  "error.DUPLICATE_TM_ENTRY": "同じ原文がメモリにあります。",
  "error.SAME_TM_LIBRARY": "同じメモリは指定できません。",
  "error.PLACEHOLDER_MISMATCH": "プレースホルダーが原文と一致しません。",
  "error.REPLACE_UNDO_MISMATCH": "文書が変わったため、直前の置換を取り消せません。",
  "error.LOCALIZATION_YAML_NESTED": "ネストした YAML 文字列ファイルには対応していません。",
  "error.UNKNOWN_METHOD": "その操作には対応していません。",
  "error.REVIEW_UNAVAILABLE": "利用できるレビューサービスがありません。",
  "error.NETWORK": "AI翻訳サービスに接続できません。",
  "error.HTTP": "サービスが HTTP {status} を返しました。",
  "error.CLIPBOARD": "この環境ではクリップボードを使えません。"
});
var UI_LANGS = [
  ["auto", ""],
  ["zh", "简体中文"],
  ["en", "English"],
  ["ja", "日本語"]
];
var UI_LANG_CODES = UI_LANGS.map(([code]) => code);
Object.assign(ZH, {
  "ai.consoleTitle": "AI 控制台",
  "ai.consoleShort": "AI 控制台",
  "ai.openConsole": "打开 AI 控制台",
  "ai.panelHint": "重译、审校与对话使用哪条路由、带多少上下文，按项目单独设置。",
  "ai.panelOverrides": "本项目覆盖了 {count} 项设置，其余跟随全局。",
  "ai.panelFollow": "全部跟随全局默认。",
  "ai.scopeProject": "本项目（{name}）",
  "ai.scopeGlobal": "全局默认",
  "ai.noProject": "中转站",
  "ai.banner": "AI 控制台只影响本项目内的文档，优先级高于全局设置（项目 > 全局）。未改动的项自动跟随全局。不同项目的 AI 控制台需要单独设置。",
  "ai.globalBanner": "全局默认会被所有未覆盖它的项目继承；改动会立即影响这些项目。",
  "ai.sectionRoutes": "模型路由",
  "ai.sectionFeatures": "功能开关",
  "ai.sectionContext": "上下文",
  "ai.sectionInjection": "注入内容",
  "ai.sectionPreview": "预览将发送的内容",
  "ai.routesHint": "留空表示跟随全局；温度越低越保守。",
  "ai.localChip": "本地端点优先",
  "ai.saveProject": "保存本项目设置",
  "ai.saveGlobal": "保存全局默认",
  "ai.resetProject": "恢复跟随全局",
  "ai.contextHint": "前文与后文各最多 8 句，合计不超过 8 句。",
  "ai.previewHint": "用当前句段生成真实提示词，不调用模型、不产生费用。",
  "ai.task.translate": "AI 翻译",
  "ai.taskTranslateDef": "「AI 翻译」= 预翻译 + AI 重译，共用一条路由。",
  "ai.task.revise": "AI 重译",
  "ai.task.review": "AI 审校",
  "ai.task.chat": "AI 对话",
  "ai.feature.suggestion": "显示预翻译结果",
  "ai.feature.revise": "显示 AI 重译",
  "ai.feature.review": "显示 AI 审校",
  "ai.feature.chat": "启用 AI 助理",
  "ai.before": "前文",
  "ai.after": "后文",
  "ai.contextTotalHint": "合计上限 8 句；超出时优先保留后文。",
  "ai.followGlobal": "跟随全局",
  "ai.modelPlaceholder": "模型 ID",
  "ai.loading": "正在读取 AI 设置…",
  "ai.injectGlossary": "术语表命中",
  "ai.injectBrief": "翻译预设",
  "ai.injectStyle": "风格示例",
  "ai.preview": "生成预览",
  "ai.previewChars": "{count} 字符",
  "ai.consoleSaved": "本项目 AI 设置已保存",
  "ai.globalSaved": "全局 AI 默认已保存",
  "ai.gateTitle": "先把这篇文档移出「中转站」",
  "ai.gateBody": "「中转站」是导入时的暂存区，不是项目。AI 设置按项目保存，请先把它放到一个项目里再继续。",
  "ai.gateCreate": "或者新建一个项目并移动",
  "ai.gateNewName": "新项目名称",
  "ai.gateContinue": "移动并继续"
});
Object.assign(EN, {
  "ai.consoleTitle": "AI console",
  "ai.consoleShort": "AI console",
  "ai.openConsole": "Open AI console",
  "ai.panelHint": "Which route, how much context and which features 重译 / review / chat use — per project.",
  "ai.panelOverrides": "This project overrides {count} settings; the rest follow the global defaults.",
  "ai.panelFollow": "Everything follows the global defaults.",
  "ai.scopeProject": "This project ({name})",
  "ai.scopeGlobal": "Global defaults",
  "ai.noProject": "Unfiled",
  "ai.banner": "The AI console only affects documents in this project and outranks the global settings (project > global). Untouched items follow the global defaults. Each project has its own console.",
  "ai.globalBanner": "Global defaults are inherited by every project that does not override them; edits apply immediately.",
  "ai.sectionRoutes": "Model routes",
  "ai.sectionFeatures": "Features",
  "ai.sectionContext": "Context",
  "ai.sectionInjection": "Injected content",
  "ai.sectionPreview": "Preview of what will be sent",
  "ai.routesHint": "Empty means follow the global default; a lower temperature is more conservative.",
  "ai.localChip": "Local endpoint first",
  "ai.saveProject": "Save this project",
  "ai.saveGlobal": "Save global defaults",
  "ai.resetProject": "Follow global again",
  "ai.contextHint": "At most 8 segments before and after together.",
  "ai.previewHint": "Builds the real prompt for the current segment; no model call, no cost.",
  "ai.task.translate": "AI translation",
  "ai.taskTranslateDef": "AI translation = pre-translation + AI re-translation, on one shared route.",
  "ai.task.revise": "AI re-translation",
  "ai.task.review": "AI review",
  "ai.task.chat": "AI chat",
  "ai.feature.suggestion": "Show pre-translation",
  "ai.feature.revise": "Show AI re-translation",
  "ai.feature.review": "Show AI review",
  "ai.feature.chat": "Enable AI assistant",
  "ai.before": "before",
  "ai.after": "after",
  "ai.contextTotalHint": "The combined cap is 8 segments; the following context wins when trimming.",
  "ai.followGlobal": "Follow global",
  "ai.modelPlaceholder": "Model ID",
  "ai.loading": "Loading AI settings…",
  "ai.injectGlossary": "Glossary hits",
  "ai.injectBrief": "Translation brief",
  "ai.injectStyle": "Style sample",
  "ai.preview": "Build preview",
  "ai.previewChars": "{count} characters",
  "ai.consoleSaved": "Project AI settings saved",
  "ai.globalSaved": "Global AI defaults saved",
  "ai.gateTitle": "Move this document out of Unfiled first",
  "ai.gateBody": "Unfiled is the import holding area, not a project. AI settings are stored per project, so pick one before continuing.",
  "ai.gateCreate": "Or create a project and move it there",
  "ai.gateNewName": "New project name",
  "ai.gateContinue": "Move and continue"
});
Object.assign(JA, {
  "ai.consoleTitle": "AI コンソール",
  "ai.consoleShort": "AI コンソール",
  "ai.openConsole": "AI コンソールを開く",
  "ai.panelHint": "再翻訳・校閲・対話が使うルート、コンテキスト量、機能をプロジェクトごとに設定します。",
  "ai.panelOverrides": "このプロジェクトは {count} 項目を上書きしています。残りはグローバル既定に従います。",
  "ai.panelFollow": "すべてグローバル既定に従っています。",
  "ai.scopeProject": "このプロジェクト（{name}）",
  "ai.scopeGlobal": "グローバル既定",
  "ai.noProject": "中継所",
  "ai.banner": "AI コンソールはこのプロジェクト内の文書だけに作用し、グローバル設定より優先されます（プロジェクト > グローバル）。未変更の項目はグローバル既定に従います。プロジェクトごとに個別設定が必要です。",
  "ai.globalBanner": "グローバル既定は上書きしていないすべてのプロジェクトに継承されます。変更は即座に反映されます。",
  "ai.sectionRoutes": "モデルルート",
  "ai.sectionFeatures": "機能スイッチ",
  "ai.sectionContext": "コンテキスト",
  "ai.sectionInjection": "注入内容",
  "ai.sectionPreview": "送信内容のプレビュー",
  "ai.routesHint": "空欄はグローバル既定に従います。温度が低いほど保守的です。",
  "ai.localChip": "ローカル優先",
  "ai.saveProject": "このプロジェクトを保存",
  "ai.saveGlobal": "グローバル既定を保存",
  "ai.resetProject": "グローバルに戻す",
  "ai.contextHint": "前後の合計は最大 8 セグメントです。",
  "ai.previewHint": "現在のセグメントで実際のプロンプトを組み立てます。モデル呼び出しも課金もありません。",
  "ai.task.translate": "AI 翻訳",
  "ai.taskTranslateDef": "「AI 翻訳」= 事前翻訳 + AI 再翻訳、同じルートを共有します。",
  "ai.task.revise": "AI 再翻訳",
  "ai.task.review": "AI 校閲",
  "ai.task.chat": "AI 対話",
  "ai.feature.suggestion": "事前翻訳を表示",
  "ai.feature.revise": "AI 再翻訳を表示",
  "ai.feature.review": "AI 校閲を表示",
  "ai.feature.chat": "AI アシスタントを有効化",
  "ai.before": "前",
  "ai.after": "後",
  "ai.contextTotalHint": "合計上限は 8 セグメントです。超過時は後ろを優先します。",
  "ai.followGlobal": "グローバルに従う",
  "ai.modelPlaceholder": "モデル ID",
  "ai.loading": "AI 設定を読み込み中…",
  "ai.injectGlossary": "用語集のヒット",
  "ai.injectBrief": "翻訳プリセット",
  "ai.injectStyle": "スタイル例",
  "ai.preview": "プレビュー生成",
  "ai.previewChars": "{count} 文字",
  "ai.consoleSaved": "このプロジェクトの AI 設定を保存しました",
  "ai.globalSaved": "グローバル AI 既定を保存しました",
  "ai.gateTitle": "先にこの文書を「中継所」から移してください",
  "ai.gateBody": "「中継所」は取り込み時の一時置き場で、プロジェクトではありません。AI 設定はプロジェクト単位で保存されるため、先にプロジェクトへ入れてください。",
  "ai.gateCreate": "または新規プロジェクトを作成して移動",
  "ai.gateNewName": "新しいプロジェクト名",
  "ai.gateContinue": "移動して続行"
});
Object.assign(JA, {
  "empty.desc": "テキストを貼り付けるか、ファイルをドロップするか、デモ文書を読み込みます。{brand} は原文をセグメントに分割し、翻訳メモリと用語集を同時に検索します。確定した訳文は自動で保存されます。",
  "usage.tip": "{brand} プラグイン自身が送ったモデル呼び出し（AI 翻訳、AI 再翻訳、AI 校閲、AI アシスタント）だけを数えます。DSH セッションのコンテキストは消費しません。",
  "doc.cleanHint": "これらの文書は閉じていますが {brand} に保存されています。削除すると文書とセグメントは完全に削除されます。",
  "workbench.loadFailed": "翻訳ワークベンチを読み込めません",
  "error.NETWORK": "翻訳サービスに接続できません。",
  "modal.settings.uiHint": "{brand} の表示だけを切り替えます。文書の原文言語・訳文言語には影響しません。",
  "modal.settings.routeHint": "{brand} はルート名とモデル名だけを保存します。API キーは DSH の認証情報サービスが解決し、{brand} は触れません。",
  "align.hint": "原文ファイルと訳文ファイルをそれぞれ選んでください。{brand} が段落ごとに 1 対 1 で対応づけます。言語が違っても構いません。",
  "ai.barLabel": "AI アシスタント",
  "ai.localNote": "ローカルエンドポイントは プラグイン設定 → AI 翻訳 で設定します。有効な間は、AI 翻訳はローカルエンドポイントを使い、DSH モデルルートはグレーアウトして無効になります。",
  "ai.task.chat": "AI アシスタント",
  "ai.taskReviewDef": "「AI 校閲」= 翻訳プリセットと用語集に照らして現在の訳文を確認し、問題と修正案だけを返します（自動では書き込みません）。",
  "ai.taskChatDef": "「AI アシスタント」= 現在のセグメントと前後文を踏まえた対話。整理結果は翻訳プリセットとして保存できます。",
  "ai.segmentContext": "現在のセグメント {index} / {total}",
  "ai.segmentTarget": "既存の訳文"
});
Object.assign(EN, {
  "empty.desc": "Paste text, drop a file, or load the demo document. {brand} splits the source into segments and queries translation memory and the glossary at once; confirmed targets are stored automatically.",
  "usage.tip": "Only model calls made by the {brand} plugin itself (AI translation, AI re-translation, AI review, AI assistant) are counted; they do not use the DSH session context.",
  "doc.cleanHint": "These documents are closed but still stored in {brand}. Deleting one permanently removes the document and its segments.",
  "workbench.loadFailed": "Could not load the translation workbench",
  "error.NETWORK": "Could not reach the translation service.",
  "modal.settings.uiHint": "Changes only the {brand} interface; document source and target languages are unaffected.",
  "modal.settings.routeHint": "{brand} stores only the route and model name; DSH resolves the API key, which {brand} never sees.",
  "align.hint": "Drop the source file and the translated file. {brand} pairs them paragraph by paragraph — they can be in completely different languages.",
  "ai.barLabel": "AI assistant",
  "ai.localNote": "The local endpoint is configured under Plugin settings → AI translation. While it is enabled, AI translation uses the local endpoint; the DSH model route is greyed out and ignored.",
  "ai.task.chat": "AI assistant",
  "ai.taskReviewDef": "AI review checks the current target against the preset and glossary and returns issues and suggested fixes; nothing is written back automatically.",
  "ai.taskChatDef": "AI assistant is a conversation grounded in the current segment and its neighbours; the summary can be saved as a translation preset.",
  "ai.segmentContext": "Current segment {index} / {total}",
  "ai.segmentTarget": "Existing target"
});
Object.assign(ZH, {
  "empty.desc": "粘贴文本、拖入文件，或加载演示文档。{brand}会把源文切成句段，并同时查询翻译记忆与术语库；确认译文后自动入库。",
  "usage.tip": "只统计 {brand} 插件自己发出的模型请求（AI 翻译、AI 重译、AI 审校、AI 助理）；这些请求不计入 DSH 会话的上下文用量。",
  "doc.cleanHint": "这些文档已关闭但仍保存在 {brand} 中。删除后文档及其句段会被永久移除。",
  "workbench.loadFailed": "无法加载翻译工作台",
  "error.NETWORK": "无法连接到翻译服务。",
  "modal.settings.uiHint": "只影响 {brand} 界面，不会改变文档的源语言和目标语言。",
  "modal.settings.routeHint": "{brand}只保存路由名和模型；API Key 由 DSH 凭据服务解析，{brand}不接触。",
  "align.hint": "分别放入源文件和译文文件，{brand}会按段落逐句配对。两个文件可以是完全不同的语言。",
  "ai.barLabel": "AI 助理",
  "ai.localNote": "本地端点在 插件设置 → AI 翻译 中配置；启用后，AI 翻译走本地端点，DSH 模型路由全部变灰、不会生效。",
  "ai.task.chat": "AI 助理",
  "ai.taskReviewDef": "「AI 审校」= 对照翻译预设与术语检查当前译文，只给问题与修改建议，不自动写入。",
  "ai.taskChatDef": "「AI 助理」= 结合当前句段与前后文的对话；整理结果可以存为翻译预设。",
  "ai.segmentContext": "当前句段 {index} / {total}",
  "ai.segmentTarget": "已有译文"
});
Object.assign(JA, {
  "ai.saveDocPreset": "このセグメントを校閲して文書プリセットに保存",
  "ai.saveProjectPreset": "このセグメントを校閲してプロジェクトプリセットに保存"
});
Object.assign(EN, {
  "ai.saveDocPreset": "Review this segment and save as document preset",
  "ai.saveProjectPreset": "Review this segment and save as project preset"
});
Object.assign(ZH, {
  "ai.saveDocPreset": "校阅本段并整理为文档预设",
  "ai.saveProjectPreset": "校阅本段并整理为项目预设"
});
Object.assign(JA, {});
Object.assign(EN, {});
Object.assign(ZH, {});
Object.assign(ZH, {
  "usage.purpose.chat": "AI 助理",
  "usage.purpose.review": "批量审校",
  "usage.purpose.reviewSegment": "单段审校",
  "usage.purpose.revise": "AI 重译",
  "usage.purpose.presetLearn": "预设归纳",
  "nav.back": "返回",
  "nav.backHint": "回到上一级",
  "projects.renameDoc": "重命名",
  "projects.renameDocTitle": "重命名文档",
  "projects.renameDocHint": "只改名称，不影响句段与译文。",
  "projects.renameDocSave": "保存名称",
  "projects.renameDocDone": "文档已改名",
  "projects.renameDocEmpty": "名称不能为空。"
});
Object.assign(EN, {
  "usage.purpose.chat": "AI assistant",
  "usage.purpose.review": "Batch review",
  "usage.purpose.reviewSegment": "Segment review",
  "usage.purpose.revise": "AI rewrite",
  "usage.purpose.presetLearn": "Preset learning",
  "nav.back": "Back",
  "nav.backHint": "Go back one level",
  "projects.renameDoc": "Rename",
  "projects.renameDocTitle": "Rename document",
  "projects.renameDocHint": "Changes the name only; segments and translations stay untouched.",
  "projects.renameDocSave": "Save name",
  "projects.renameDocDone": "Document renamed",
  "projects.renameDocEmpty": "The name cannot be empty."
});
Object.assign(JA, {
  "usage.purpose.chat": "AI アシスタント",
  "usage.purpose.review": "一括校閲",
  "usage.purpose.reviewSegment": "単一セグメント校閲",
  "usage.purpose.revise": "AI 再翻訳",
  "usage.purpose.presetLearn": "プリセット学習",
  "nav.back": "戻る",
  "nav.backHint": "一つ前の階層へ戻る",
  "projects.renameDoc": "名前を変更",
  "projects.renameDocTitle": "文書名を変更",
  "projects.renameDocHint": "名前だけを変更します。セグメントと訳文は変わりません。",
  "projects.renameDocSave": "名前を保存",
  "projects.renameDocDone": "文書名を変更しました",
  "projects.renameDocEmpty": "名前を入力してください。"
});
Object.assign(ZH, {
  "ai.inboxLocked": "先把这个文档移入项目，才能使用 AI、翻译与交付。"
});
Object.assign(EN, {
  "ai.inboxLocked": "Move this document into a project first to use AI, translation and delivery."
});
Object.assign(JA, {
  "ai.inboxLocked": "AI・翻訳・納品を使うには、先にこの文書をプロジェクトへ移してください。"
});
Object.assign(ZH, {
  "ai.helpTitle": "AI 助理怎么用",
  "ai.help": "帮助",
  "ai.helpBack": "返回对话",
  "ai.helpPoint1": "提问会带上当前句段与前后文；回答只是参考，不会自动写进译文。",
  "ai.helpPoint2": "「校阅本段并整理」会把这一段的修改意见整理成翻译预设：默认存到本篇文档，也可以存到项目，供本项目其他文档继承。",
  "ai.helpPoint3": "文档预设优先于项目预设：本篇文档预设里已填的字段会遮住项目预设的同名项。因此存为项目预设不会改写本篇的文档预设。",
  "ai.docOverrideShort": "整理结果建议存为文档预设；项目预设只供本项目其他文档继承。"
});
Object.assign(EN, {
  "ai.helpTitle": "How the AI assistant works",
  "ai.help": "Help",
  "ai.helpBack": "Back to chat",
  "ai.helpPoint1": "Questions carry the current segment and its neighbours; answers are reference only and never written into the translation automatically.",
  "ai.helpPoint2": `"Review and organise" turns this segment's notes into a translation preset: by default for this document, or for the project so other documents inherit it.`,
  "ai.helpPoint3": "A document preset overrides the project preset: fields already filled in this document hide the project fields with the same name. Saving a project preset therefore never rewrites this document's preset.",
  "ai.docOverrideShort": "Organised results are best kept as a document preset; a project preset is inherited by the other documents only."
});
Object.assign(JA, {
  "ai.helpTitle": "AI アシスタントの使い方",
  "ai.help": "ヘルプ",
  "ai.helpBack": "対話に戻る",
  "ai.helpPoint1": "質問には現在のセグメントと前後の文脈が添えられます。回答は参考用で、訳文へ自動的に書き込まれることはありません。",
  "ai.helpPoint2": "「このセグメントを校閲して整理」は修正方針を翻訳プリセットにまとめます。既定ではこの文書に保存し、プロジェクトに保存すれば他の文書も継承します。",
  "ai.helpPoint3": "文書プリセットはプロジェクトプリセットより優先されます。この文書で入力済みの項目は、同名のプロジェクト項目を覆い隠します。",
  "ai.docOverrideShort": "整理結果は文書プリセットとして保存するのがおすすめです。プロジェクトプリセットは他の文書だけが継承します。"
});
Object.assign(ZH, {
  "ai.gateBody": "AI 辅助功能只对项目内的文档开放。请先选择本文档的项目归属；移动后，当前操作会自动继续。",
  "ai.gateExisting": "移到已有项目",
  "ai.gateDocs": "{count} 篇文档",
  "ai.gateNoProject": "还没有其它项目，可以在右侧新建一个。",
  "ai.gatePick": "选择项目…",
  "ai.gateContinueHint": "移动后会自动继续刚才的操作。"
});
Object.assign(EN, {
  "ai.gateBody": "AI assistance only works on documents inside a project. Choose where this document belongs; the current action continues automatically once it moves.",
  "ai.gateExisting": "Move into an existing project",
  "ai.gateDocs": "{count} documents",
  "ai.gateNoProject": "No other projects yet — create one on the right.",
  "ai.gatePick": "Choose a project…",
  "ai.gateContinueHint": "The previous action resumes automatically after the move."
});
Object.assign(JA, {
  "ai.gateBody": "AI 支援機能はプロジェクト内の文書でのみ使えます。この文書の所属先を選んでください。移動後、現在の操作は自動的に続行されます。",
  "ai.gateExisting": "既存のプロジェクトへ移動",
  "ai.gateDocs": "{count} 文書",
  "ai.gateNoProject": "他のプロジェクトがありません。右側で新規作成できます。",
  "ai.gatePick": "プロジェクトを選択…",
  "ai.gateContinueHint": "移動後、直前の操作が自動的に再開されます。"
});
Object.assign(ZH, {
  "ai.hint": "AI 助理会带上本文档的翻译预设：文档预设优先，文档没填的字段用项目预设补齐；两者都没有时，可以在下面说明本文档的背景、读者与风格要求，整理后存为预设即可复用。",
  "ai.helpPoint2": "「整理对话为文档预设」会把当前对话整理成翻译预设：默认存到本篇文档，也可以存为项目预设，供本项目其他文档继承。",
  "ai.saveDocPreset": "整理对话为文档预设",
  "ai.saveProjectPreset": "整理对话为项目预设"
});
Object.assign(EN, {
  "ai.hint": "The assistant follows this document's translation preset: the document's own fields win, missing fields fall back to the project preset. If both are empty, describe the background, audience and style below — tidy it into a preset and it will be reused.",
  "ai.helpPoint2": "“Tidy chat into document preset” turns the current conversation into a translation preset: stored on this document by default, or as a project preset for other documents in the project.",
  "ai.saveDocPreset": "Tidy chat into document preset",
  "ai.saveProjectPreset": "Tidy chat into project preset"
});
Object.assign(JA, {
  "ai.hint": "AI アシスタントはこの文書の翻訳プリセットを参照します（文書の項目が優先、未記入の項目はプロジェクトのプリセットで補完）。どちらも空の場合は、下で背景・読者・スタイルを説明し、プリセットとして整理すると再利用できます。",
  "ai.helpPoint2": "「会話を文書プリセットに整理」は現在の会話を翻訳プリセットに整理します。既定ではこの文書に保存し、プロジェクトプリセットとして保存すれば同じプロジェクトの他の文書にも継承されます。",
  "ai.saveDocPreset": "会話を文書プリセットに整理",
  "ai.saveProjectPreset": "会話をプロジェクトプリセットに整理"
});
Object.assign(ZH, {
  "editor.export": "导出",
  "editor.exportHint": "导出这篇文档（DOCX、双语对照、TMX 等）"
});
Object.assign(EN, {
  "editor.export": "Export",
  "editor.exportHint": "Export this document (DOCX, bilingual, TMX and more)"
});
Object.assign(JA, {
  "editor.export": "エクスポート",
  "editor.exportHint": "この文書をエクスポート（DOCX、対訳、TMX など）"
});
Object.assign(ZH, {});
Object.assign(EN, {});
Object.assign(JA, {});
Object.assign(ZH, {
  "preset.overwriteWarn": "将用 AI 的内容覆盖这些字段：{fields}。覆盖后无法撤销。",
  "preset.overwriteConfirm": "确认覆盖",
  "preset.overwriteBack": "取消替换",
  "preset.overwriteJoin": "、"
});
Object.assign(EN, {
  "preset.overwriteWarn": "This will replace these fields with the AI version: {fields}. This cannot be undone.",
  "preset.overwriteConfirm": "Replace anyway",
  "preset.overwriteBack": "Keep my text",
  "preset.overwriteJoin": ", "
});
Object.assign(JA, {
  "preset.overwriteWarn": "これらの項目を AI の内容で上書きします：{fields}。この操作は取り消せません。",
  "preset.overwriteConfirm": "上書きする",
  "preset.overwriteBack": "上書きしない",
  "preset.overwriteJoin": "、"
});
Object.assign(ZH, {
  "modal.confirm.importTitle": "导入到库？",
  "modal.confirm.importTm": "导入会把文件里的记忆条目写入当前翻译记忆库，并立即影响所有使用它的项目。",
  "modal.confirm.importGlossary": "导入会把文件里的术语写入当前术语库，并立即影响所有使用它的项目。"
});
Object.assign(EN, {
  "modal.confirm.importTitle": "Import into the library?",
  "modal.confirm.importTm": "Importing writes these entries into the selected translation memory and affects every project that uses it right away.",
  "modal.confirm.importGlossary": "Importing writes these terms into the selected glossary and affects every project that uses it right away."
});
Object.assign(JA, {
  "modal.confirm.importTitle": "ライブラリにインポートしますか？",
  "modal.confirm.importTm": "インポートすると、選択した翻訳メモリに記憶が追加され、それを使うすべてのプロジェクトにすぐ反映されます。",
  "modal.confirm.importGlossary": "インポートすると、選択した用語集に用語が追加され、それを使うすべてのプロジェクトにすぐ反映されます。"
});
Object.assign(ZH, {
  "editor.confirmDraft": "确认并写入草稿",
  "editor.inboxNoTmTitle": "中转站文档不写入翻译记忆库",
  "editor.inboxNoTmBody": "中转站是暂存区：这里的「确认」只把句段标记为已确认，译文不会进入记忆库。草稿（译文与确认状态）会随文档一起转移；移到项目后再确认，就会写入该项目的记忆库。在暂存区已经确认过的句段不会自动补写，需要重新确认一次。",
  "editor.inboxNoTmDontAsk": "不再提醒"
});
Object.assign(EN, {
  "editor.confirmDraft": "Confirm into draft",
  "editor.inboxNoTmTitle": "Uncategorized documents skip translation memory",
  "editor.inboxNoTmBody": "Uncategorized is a staging area: confirming here only marks the segment as confirmed, and the translation is not written to memory. Drafts (translations and confirmed state) move together with the document; confirm again after moving it into a project and the entry goes into that project memory. Segments already confirmed while in staging are not backfilled - confirm them once more to write them.",
  "editor.inboxNoTmDontAsk": "Don't remind me again"
});
Object.assign(JA, {
  "editor.confirmDraft": "確認して草稿へ",
  "editor.inboxNoTmTitle": "中継所の文書は翻訳メモリに書き込まれません",
  "editor.inboxNoTmBody": "中継所は一時置き場です：ここでの「確認」はセグメントを確認済みにするだけで、訳文は翻訳メモリに書き込まれません。草稿（訳文と確認状態）は文書と一緒に移動します。プロジェクトへ移動した後に確認すると、そのプロジェクトの翻訳メモリへ書き込まれます。一時置き場で確認済みのセグメントは自動では補われません。もう一度確認すると書き込まれます。",
  "editor.inboxNoTmDontAsk": "今後は表示しない"
});
Object.assign(ZH, {
  "lang.swap": "交换语言",
  "lang.custom": "其它（自定义代码）",
  "lang.customPlaceholder": "例如 xx 或 xx-YY",
  "lang.unknown": "未知语言 {code}",
  "lang.samePair": "源语言与目标语言不能相同。",
  "projects.createTitle": "新建项目",
  "projects.nameLabel": "项目名称",
  "projects.create": "新建项目",
  "projects.languagePair": "语言对",
  "projects.langLockedHint": "语言对在创建项目时确定，之后不能修改；本项目内新建的文档沿用这一对语言。"
});
Object.assign(EN, {
  "lang.swap": "Swap source and target",
  "lang.custom": "Other (custom code)",
  "lang.customPlaceholder": "e.g. xx or xx-YY",
  "lang.unknown": "Unknown language {code}",
  "lang.samePair": "Source and target languages must differ.",
  "projects.createTitle": "New project",
  "projects.nameLabel": "Project name",
  "projects.create": "New project",
  "projects.languagePair": "Language pair",
  "projects.langLockedHint": "The pair is fixed when the project is created and cannot be changed later. Documents created in this project reuse it."
});
Object.assign(JA, {
  "lang.swap": "言語を入れ替える",
  "lang.custom": "その他（コードを入力）",
  "lang.customPlaceholder": "例：xx または xx-YY",
  "lang.unknown": "不明な言語 {code}",
  "lang.samePair": "原文と訳文の言語は同じにできません。",
  "projects.createTitle": "新規プロジェクト",
  "projects.nameLabel": "プロジェクト名",
  "projects.create": "新規プロジェクト",
  "projects.languagePair": "言語ペア",
  "projects.langLockedHint": "言語ペアはプロジェクト作成時に決まり、後から変更できません。このプロジェクトで作成するドキュメントはこのペアを引き継ぎます。"
});
Object.assign(ZH, {
  "preset.side.source": "原文",
  "preset.side.target": "译文",
  "preset.side.single": "参考文档",
  "preset.removeFile": "移除",
  "preset.noFile": "还没有选择文件",
  "preset.sideCount": "{n} / {max} 份",
  "preset.merge.title": "重复字段：",
  "preset.merge.fill": "只补空缺",
  "preset.merge.all": "全部替换",
  "preset.merge.confirm": "逐字段确认",
  "preset.quota": "本项目已用 {files} / {maxFiles} 份、{chars}k / {maxChars} 万字符",
  "preset.quotaHint": "每侧最多 3 份；同一项目累计最多 12 份、20 万字符。",
  "preset.learnSourcesCount": "已记录 {n} 次归纳，只作溯源、不进提示词"
});
Object.assign(EN, {
  "preset.side.source": "Source",
  "preset.side.target": "Translation",
  "preset.side.single": "Reference files",
  "preset.removeFile": "Remove",
  "preset.noFile": "No file selected yet",
  "preset.sideCount": "{n} / {max} files",
  "preset.merge.title": "Existing fields:",
  "preset.merge.fill": "Fill empties only",
  "preset.merge.all": "Replace all",
  "preset.merge.confirm": "Ask per field",
  "preset.quota": "This project has used {files} / {maxFiles} files and {chars}k / {maxChars}0k characters",
  "preset.quotaHint": "Up to 3 files per side; a project may use 12 files and 200k characters in total.",
  "preset.learnSourcesCount": "{n} learning rounds recorded, for traceability only"
});
Object.assign(JA, {
  "preset.side.source": "原文",
  "preset.side.target": "訳文",
  "preset.side.single": "参考文書",
  "preset.removeFile": "削除",
  "preset.noFile": "まだファイルがありません",
  "preset.sideCount": "{n} / {max} 件",
  "preset.merge.title": "既存の項目：",
  "preset.merge.fill": "空欄のみ補完",
  "preset.merge.all": "すべて置き換え",
  "preset.merge.confirm": "項目ごとに確認",
  "preset.quota": "このプロジェクトは {files} / {maxFiles} 件、{chars}k / {maxChars} 万文字を使用",
  "preset.quotaHint": "片側 3 件まで。1 プロジェクトで合計 12 件・20 万文字まで。",
  "preset.learnSourcesCount": "{n} 回の学習を記録（参照用、プロンプトには含めません）"
});
Object.assign(ZH, {
  "toast.preNothing": "没有需要预翻译的句段。",
  "ai.prefillTitle": "开始预翻译？",
  "ai.prefillBody": "中转站文档使用全局 AI 设置（不继承任何项目）。预翻译会为每个待译句段生成一条建议，可以随时取消，建议不会写进译文。",
  "ai.prefillRoute": "模型",
  "ai.prefillFollows": "跟随全局设置",
  "ai.prefillCount": "待译句段",
  "ai.prefillScope": "这些建议会随文档一起保存；移入项目后不会自动按项目设置重做，需要时在项目里再点一次预翻译。",
  "ai.prefillGo": "开始预翻译",
  "editor.inboxAiNote": "AI 重译与 AI 审校需要项目预设，移入项目后可用。"
});
Object.assign(EN, {
  "toast.preNothing": "No segments need pre-translation.",
  "ai.prefillTitle": "Start pre-translating?",
  "ai.prefillBody": "Transit documents use the global AI settings and inherit no project. Pre-translation writes one suggestion per pending segment; you can cancel at any time and nothing is written into the translation.",
  "ai.prefillRoute": "Model",
  "ai.prefillFollows": "Follows the global settings",
  "ai.prefillCount": "Segments to translate",
  "ai.prefillScope": "These suggestions are saved with the document. Moving it into a project does not redo them with the project settings; press pre-translate again there if you want that.",
  "ai.prefillGo": "Start pre-translation",
  "editor.inboxAiNote": "AI rewrite and AI review need project presets. Move the document into a project to use them."
});
Object.assign(JA, {
  "toast.preNothing": "事前翻訳が必要なセグメントはありません。",
  "ai.prefillTitle": "事前翻訳を始めますか？",
  "ai.prefillBody": "「中継所」の文書はグローバルな AI 設定を使い、どのプロジェクトの設定も継承しません。事前翻訳は未翻訳のセグメントごとに候補を 1 つ作り、いつでも中止できます。候補が訳文に書き込まれることはありません。",
  "ai.prefillRoute": "モデル",
  "ai.prefillFollows": "グローバル設定に従う",
  "ai.prefillCount": "翻訳するセグメント",
  "ai.prefillScope": "これらの候補は文書と一緒に保存されます。プロジェクトへ移してもプロジェクト設定で作り直しません。必要なら移した後でもう一度「事前翻訳」を押してください。",
  "ai.prefillGo": "事前翻訳を開始",
  "editor.inboxAiNote": "AI 再翻訳と AI 校正にはプロジェクトのプリセットが必要です。文書をプロジェクトへ移すと使えます。"
});
Object.assign(ZH, {
  "common.remind": "提醒",
  "panel.inboxMountsTip": "中转站文档的库策略",
  "panel.inboxMountsBody": "命中：只用已挂载的库做匹配与术语高亮，不读取任何项目的库绑定。\n写入：确认句段时不会写入记忆库（移入项目后才按项目规则入库）。\n修改：导入、清空、编辑会立即影响所有挂载这些库的项目，请谨慎操作。",
  "editor.inboxAiTip": "当前只能使用「预翻译」和「AI 助理」。需要 AI 重译、AI 审校、项目预设与交付时，请点标题行的「移至」把文档放进项目。",
  "editor.moveDoc": "移至",
  "editor.moveDocHint": "把这篇文档移入项目，解锁完整的 AI 与交付能力"
});
Object.assign(EN, {
  "common.remind": "Reminder",
  "panel.inboxMountsTip": "Library policy for uncategorised documents",
  "panel.inboxMountsBody": "Hit: only mounted libraries are used for matching and term highlighting; no project binding is read.\nWrite: confirming a segment does not write to the memory (only after moving into a project).\nEdit: importing, clearing or editing affects every project that mounts these libraries.",
  "editor.inboxAiTip": "Only Pre-translate and AI assistant are available here. To use AI re-translation, AI review, project presets and delivery, use Move in the title row to put the document into a project.",
  "editor.moveDoc": "Move",
  "editor.moveDocHint": "Move this document into a project to unlock full AI and delivery"
});
Object.assign(JA, {
  "common.remind": "リマインド",
  "panel.inboxMountsTip": "中継所文書のライブラリ方針",
  "panel.inboxMountsBody": "一致：マウント済みのライブラリのみで照合と用語ハイライトを行い、プロジェクトのバインドは読みません。\n書き込み：セグメント確定時にメモリへは書き込みません（プロジェクト移動後）。\n変更：インポート・クリア・編集は、これらのライブラリをマウントするすべてのプロジェクトに即時反映されます。",
  "editor.inboxAiTip": "ここでは「事前翻訳」と「AI アシスタント」のみ利用できます。AI 再翻訳・AI レビュー・プロジェクトプリセット・納品には、タイトル行の「移動」で文書をプロジェクトへ移してください。",
  "editor.moveDoc": "移動",
  "editor.moveDocHint": "この文書をプロジェクトへ移動して AI と納品機能を有効にします"
});
Object.assign(ZH, { "projects.backfillUndo": "撤销", "projects.backfillDone": "已把 {count} 条已确认译文补写进项目记忆库" });
Object.assign(EN, { "projects.backfillUndo": "Undo", "projects.backfillDone": "Copied {count} confirmed segments into the project memory" });
Object.assign(JA, { "projects.backfillUndo": "元に戻す", "projects.backfillDone": "確認済みの {count} 件をプロジェクトメモリに書き込みました" });
Object.assign(ZH, {
  "projects.backfillTitle": "把已确认的译文补写进记忆库？",
  "projects.backfillRisk": "记忆库是共享的：补写会影响所有挂载该库的项目和文档，之后在其他文档里也会命中这些条目。写入后 10 秒内可以撤销。",
  "projects.backfillConfirm": "补写并继续",
  "projects.backfillCancel": "先不补写",
  "projects.backfillUndone": "已撤销这次补写"
});
Object.assign(EN, {
  "projects.backfillTitle": "Copy confirmed segments into the memory?",
  "projects.backfillRisk": "Translation memories are shared: this affects every project and document mounted on that memory, and the entries will match elsewhere later. You can undo within 10 seconds.",
  "projects.backfillConfirm": "Copy and continue",
  "projects.backfillCancel": "Not now",
  "projects.backfillUndone": "That copy was undone"
});
Object.assign(JA, {
  "projects.backfillTitle": "確認済みの訳文をメモリに書き込みますか？",
  "projects.backfillRisk": "翻訳メモリは共有です。同じメモリを使うすべてのプロジェクトと文書に影響し、以後ほかの文書でも一致します。10 秒以内なら元に戻せます。",
  "projects.backfillConfirm": "書き込んで続ける",
  "projects.backfillCancel": "今はしない",
  "projects.backfillUndone": "書き込みを取り消しました"
});
Object.assign(ZH, {
  "projects.backfillGlobalWarn": "这个项目没有设置默认写库，将改为写入全局记忆库「{name}」，所有挂载该库的项目都会看到这些条目。"
});
Object.assign(EN, {
  "projects.backfillGlobalWarn": 'This project has no default write memory, so the segments go to the global memory "{name}". Every project mounted on it will see them.'
});
Object.assign(JA, {
  "projects.backfillGlobalWarn": "このプロジェクトには既定の書き込みメモリがないため、グローバルメモリ「{name}」に書き込みます。"
});
Object.assign(ZH, {
  "preset.fieldsTitle": "翻译预设字段",
  "preset.fieldsCount": "学科背景 / 目标读者 / 译文风格 / 翻译细则 / 不译说明 / 风格样例",
  "preset.clear": "清空预设",
  "preset.clearWarn": "将清空这六个字段，保存后生效，且无法撤销。",
  "preset.clearConfirm": "确认清空"
});
Object.assign(EN, {
  "preset.fieldsTitle": "Preset fields",
  "preset.fieldsCount": "学科背景 / 目标读者 / 译文风格 / 翻译细则 / 不译说明 / 风格样例",
  "preset.clear": "Clear preset",
  "preset.clearWarn": "This clears the six fields. It takes effect after saving and cannot be undone.",
  "preset.clearConfirm": "Clear them"
});
Object.assign(JA, {
  "preset.fieldsTitle": "翻訳プリセットの項目",
  "preset.fieldsCount": "学科背景 / 目标读者 / 译文风格 / 翻译细则 / 不译说明 / 风格样例",
  "preset.clear": "プリセットを空にする",
  "preset.clearWarn": "六つの項目を空にします。保存後に反映され、元に戻せません。",
  "preset.clearConfirm": "空にする"
});
Object.assign(ZH, { "preset.title": "翻译预设" });
Object.assign(EN, { "preset.title": "Translation preset" });
Object.assign(JA, { "preset.title": "翻訳プリセット" });
Object.assign(ZH, { "projects.inboxTitle": "中转站 · 暂存区", "projects.inboxIntro": "未定项目归属的文档暂存在这里；移入常规项目后即可使用完整功能。", "projects.inboxCan": "当前仅支持的功能：打开、改名、改语言对、移动、手动翻译、AI 预翻译、AI 助理、导出、单文档报告", "projects.inboxCannot": "当前不支持的功能：AI 重译、AI 审校、交付包、项目预设、项目库绑定、写入记忆库" });
Object.assign(EN, { "projects.inboxTitle": "Transit", "projects.inboxIntro": "Documents without a project live here; move one into a project to unlock everything.", "projects.inboxCan": "Currently supported: open, rename, change language pair, move, manual translation, AI pre-translation, AI assistant, export, single-document report", "projects.inboxCannot": "Not supported yet: AI re-translation, AI review, delivery pack, project preset, project library binding, writing to memory" });
Object.assign(JA, { "projects.inboxTitle": "中継所 · 一時置き場", "projects.inboxIntro": "プロジェクト未定の文書はここに置かれます。通常のプロジェクトへ移すと全機能を使えます。", "projects.inboxCan": "現在使える機能：開く、名前の変更、言語ペアの変更、移動、手動翻訳、AI 事前翻訳、AI アシスタント、エクスポート、文書単位のレポート", "projects.inboxCannot": "まだ使えない機能：AI 再翻訳、AI 校閲、納品パッケージ、プロジェクトプリセット、プロジェクトライブラリ連携、メモリへの書き込み" });
Object.assign(ZH, { "preset.fieldEmpty": "未填写" });
Object.assign(EN, { "preset.fieldEmpty": "Not set" });
Object.assign(JA, { "preset.fieldEmpty": "未入力" });
var UI_DICTS = {
  zh: { ...ZH, ...WORKFLOW_DICTS.zh, ...PROJECT_DICTS.zh },
  en: { ...EN, ...WORKFLOW_DICTS.en, ...PROJECT_DICTS.en },
  ja: { ...JA, ...WORKFLOW_DICTS.ja, ...PROJECT_DICTS.ja }
};
function interpolateText(text, vars) {
  if (!vars || typeof text !== "string" || text.indexOf("{") < 0) return text;
  return text.replace(
    /\{(\w+)\}/g,
    (whole, name) => vars[name] === void 0 || vars[name] === null ? whole : String(vars[name])
  );
}
function resolveUiLang(preference, activeLocale) {
  const value = String(preference || "auto");
  if (value !== "auto") return UI_LANG_CODES.includes(value) ? value : "auto";
  const tag = String(activeLocale || "").trim().toLowerCase();
  if (!tag) return "";
  if (tag.startsWith("zh")) return "zh";
  if (tag.startsWith("ja")) return "ja";
  if (tag.startsWith("en")) return "en";
  return "";
}
function makeTranslator(preference, dshTranslate) {
  const code = String(preference || "auto");
  const dict = UI_DICTS[code] || null;
  return (key, vars) => {
    let text = dict ? dict[key] : null;
    if (!text && dshTranslate) {
      const bound = dshTranslate(key);
      if (bound && bound !== key) text = bound;
    }
    if (!text) text = EN[key] || ZH[key] || key;
    return interpolateText(text, vars);
  };
}
Object.assign(ZH, {
  "qa.reviewPage": "审校本页",
  "qa.reviewPageHint": "审校当前页的全部句段",
  "qa.reviewRisk": "只审高风险（{count}）",
  "qa.reviewRiskHint": "只审规则检查标为高风险的句段",
  "qa.reviewProgress": "已审 {done}/{total} 段",
  "qa.reviewCancel": "取消",
  "qa.reviewCancelled": "已取消，可随时重新审校。",
  "qa.reviewRiskEmpty": "规则检查没有发现高风险句段。",
  "qa.reviewEmptyRange": "当前页没有可审校的句段。",
  "cmd.review": "审校当前页",
  "cmd.reviewHint": "审校当前页的句段",
  "cmd.reviewRisk": "只审高风险句段",
  "cmd.reviewRiskHint": "使用规则检查的高风险名单"
});
Object.assign(EN, {
  "qa.reviewPage": "Review this page",
  "qa.reviewPageHint": "Review every segment on this page",
  "qa.reviewRisk": "High risk only ({count})",
  "qa.reviewRiskHint": "Review only the segments the check flagged as high risk",
  "qa.reviewProgress": "{done}/{total} reviewed",
  "qa.reviewCancel": "Cancel",
  "qa.reviewCancelled": "Cancelled. You can run it again at any time.",
  "qa.reviewRiskEmpty": "The check found no high-risk segments.",
  "qa.reviewEmptyRange": "This page has no segments to review.",
  "cmd.review": "Review this page",
  "cmd.reviewHint": "Review the segments on this page",
  "cmd.reviewRisk": "Review high-risk segments",
  "cmd.reviewRiskHint": "Use the high-risk list from the check"
});
Object.assign(JA, {
  "qa.reviewPage": "このページを校閲",
  "qa.reviewPageHint": "現在のページの全セグメントを校閲します",
  "qa.reviewRisk": "高リスクのみ（{count}）",
  "qa.reviewRiskHint": "チェックが高リスクとしたセグメントのみを校閲します",
  "qa.reviewProgress": "{done}/{total} 件を校閲",
  "qa.reviewCancel": "中止",
  "qa.reviewCancelled": "中止しました。いつでも再実行できます。",
  "qa.reviewRiskEmpty": "チェックで高リスクのセグメントは見つかりませんでした。",
  "qa.reviewEmptyRange": "このページに校閲できるセグメントはありません。",
  "cmd.review": "現在のページを校閲",
  "cmd.reviewHint": "現在のページのセグメントを校閲します",
  "cmd.reviewRisk": "高リスクのセグメントを校閲",
  "cmd.reviewRiskHint": "チェックの高リスク一覧を使用します"
});
Object.assign(ZH, {
  "qa.reviewFilter.all": "全部",
  "qa.reviewFilter.open": "待处理",
  "qa.reviewFilter.applied": "已处理",
  "qa.reviewFilter.ignored": "已忽略",
  "qa.reviewStatus.open": "待处理",
  "qa.reviewStatus.applied": "已处理",
  "qa.reviewStatus.ignored": "已忽略",
  "qa.reviewMarkApplied": "标为已处理",
  "qa.reviewMarkIgnored": "忽略",
  "qa.reviewReopen": "重新打开",
  "qa.reviewFilterEmpty": "当前筛选下没有条目。",
  "qa.reviewExportCsv": "CSV",
  "qa.reviewExportCsvHint": "导出审校报告（CSV）",
  "qa.reviewExportMarkdown": "Markdown",
  "qa.reviewExportMarkdownHint": "导出审校报告（Markdown）",
  "qa.reviewClear": "清空",
  "qa.reviewClearTitle": "清空审校结果",
  "qa.reviewClearMessage": "将删除 {count} 条审校记录，无法撤销。",
  "qa.reviewCleared": "已清空 {count} 条审校记录。",
  "qa.reviewExported": "已导出 {count} 条审校记录。"
});
Object.assign(EN, {
  "qa.reviewFilter.all": "All",
  "qa.reviewFilter.open": "Open",
  "qa.reviewFilter.applied": "Handled",
  "qa.reviewFilter.ignored": "Ignored",
  "qa.reviewStatus.open": "Open",
  "qa.reviewStatus.applied": "Handled",
  "qa.reviewStatus.ignored": "Ignored",
  "qa.reviewMarkApplied": "Mark handled",
  "qa.reviewMarkIgnored": "Ignore",
  "qa.reviewReopen": "Reopen",
  "qa.reviewFilterEmpty": "No rows under this filter.",
  "qa.reviewExportCsv": "CSV",
  "qa.reviewExportCsvHint": "Export the review report (CSV)",
  "qa.reviewExportMarkdown": "Markdown",
  "qa.reviewExportMarkdownHint": "Export the review report (Markdown)",
  "qa.reviewClear": "Clear",
  "qa.reviewClearTitle": "Clear review results",
  "qa.reviewClearMessage": "This deletes {count} review records and cannot be undone.",
  "qa.reviewCleared": "Cleared {count} review records.",
  "qa.reviewExported": "Exported {count} review records."
});
Object.assign(JA, {
  "qa.reviewFilter.all": "すべて",
  "qa.reviewFilter.open": "未対応",
  "qa.reviewFilter.applied": "対応済み",
  "qa.reviewFilter.ignored": "無視",
  "qa.reviewStatus.open": "未対応",
  "qa.reviewStatus.applied": "対応済み",
  "qa.reviewStatus.ignored": "無視",
  "qa.reviewMarkApplied": "対応済みにする",
  "qa.reviewMarkIgnored": "無視する",
  "qa.reviewReopen": "未対応に戻す",
  "qa.reviewFilterEmpty": "このフィルターに項目はありません。",
  "qa.reviewExportCsv": "CSV",
  "qa.reviewExportCsvHint": "校閲レポートを書き出す（CSV）",
  "qa.reviewExportMarkdown": "Markdown",
  "qa.reviewExportMarkdownHint": "校閲レポートを書き出す（Markdown）",
  "qa.reviewClear": "クリア",
  "qa.reviewClearTitle": "校閲結果をクリア",
  "qa.reviewClearMessage": "{count} 件の校閲記録を削除します。元に戻せません。",
  "qa.reviewCleared": "{count} 件の校閲記録を削除しました。",
  "qa.reviewExported": "{count} 件の校閲記録を書き出しました。"
});
Object.assign(ZH, {
  "editor.changeLang": "修改语言对",
  "modal.languagePairTitle": "修改语言对",
  "modal.languagePairHint": "中转站文档可以改语言对；项目内的文档由项目决定，不能单独修改。",
  "modal.languagePairSave": "保存",
  "modal.languageMismatchDetail": "文档「{document}」是 {source} → {target}，与目标项目的语言对不一致。请移到语言对相同的项目，或新建一个对应语言对的项目。",
  "projects.languageLocked": "项目内的文档语言对由项目决定，请先把文档移回中转站再改。",
  "projects.languageChanged": "语言对已更新。"
});
Object.assign(EN, {
  "editor.changeLang": "Change language pair",
  "modal.languagePairTitle": "Change language pair",
  "modal.languagePairHint": "Documents in the staging area can change their language pair; inside a project the project decides it.",
  "modal.languagePairSave": "Save",
  "modal.languageMismatchDetail": 'Document "{document}" is {source} to {target}, which does not match the target project. Move it to a project with the same language pair, or create one.',
  "projects.languageLocked": "The language pair is decided by the project. Move the document back to the staging area first.",
  "projects.languageChanged": "Language pair updated."
});
Object.assign(JA, {
  "editor.changeLang": "言語ペアを変更",
  "modal.languagePairTitle": "言語ペアを変更",
  "modal.languagePairHint": "中継所の文書は言語ペアを変更できます。プロジェクト内の文書はプロジェクトの設定に従います。",
  "modal.languagePairSave": "保存",
  "modal.languageMismatchDetail": "文書「{document}」は {source} → {target} で、移動先プロジェクトの言語ペアと一致しません。同じ言語ペアのプロジェクトへ移すか、新しく作成してください。",
  "projects.languageLocked": "プロジェクト内の文書の言語ペアはプロジェクトで決まります。先に中継所へ戻してください。",
  "projects.languageChanged": "言語ペアを更新しました。"
});

// client/styles.js
var CSS = `
.cait-root{--cait-u:1;position:relative;display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:1.5;color-scheme:light}
.cait-root[data-cait-theme="dark"]{color-scheme:dark}
.cait-root *{box-sizing:border-box}
.cait-root input,.cait-root textarea,.cait-root select{font:inherit;color:inherit}
.cait-root select option{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
.cait-root button{font:inherit;cursor:pointer}
.cait-root button:disabled{cursor:not-allowed;opacity:.48}
.cait-root ::selection{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,transparent)}
.cait-topbar{display:flex;align-items:center;gap:12px;padding:11px 16px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);flex:0 0 auto;min-height:57px}
.cait-brand{display:flex;align-items:center;gap:9px;min-width:0;flex:0 0 auto}
.cait-logo{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-brand-primary);flex:0 0 auto}
.cait-brand-text{display:flex;flex-direction:column;line-height:1.18}
.cait-brand-text strong{font-size:13px;font-weight:700;letter-spacing:.04em}
.cait-brand-text span{font-size:10px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-docbar{display:flex;align-items:center;gap:8px;min-width:0;padding-left:12px;border-left:1px solid var(--dsw-alias-border-l1);flex:1 1 auto}
.cait-doctabs-wrap{position:relative;display:flex;align-items:center;gap:6px;min-width:0;flex:0 1 auto}
.cait-doctabs{display:flex;align-items:center;gap:3px;min-width:0;max-width:min(56vw,680px);overflow-x:auto;padding:2px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;scrollbar-width:thin}
.cait-doctab{display:flex;align-items:center;min-width:0;border-radius:6px}
.cait-doctab:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-doctab.active{background:var(--dsw-alias-bg-base);box-shadow:0 0 0 1px var(--dsw-alias-border-l1) inset}
.cait-doctab-main{display:flex;align-items:center;gap:6px;min-width:0;height:26px;padding:0 3px 0 8px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;cursor:pointer}
.cait-doctab.active .cait-doctab-main{color:var(--dsw-alias-label-primary)}
.cait-doctab.is-current .cait-doctab-name{max-width:220px}
.cait-doctabs-more{position:relative;display:flex;align-items:center;margin-left:2px}
.cait-doctabs-morebtn{display:flex;align-items:center;gap:4px;height:24px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;cursor:pointer;white-space:nowrap}
.cait-doctabs-morebtn:hover,.cait-doctabs-morebtn.open{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-doctabs-menu{left:auto;right:0;width:262px}
.cait-doctab-name{max-width:132px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-doctab-progress{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-doctab-close{display:flex;align-items:center;justify-content:center;width:20px;height:20px;margin-right:3px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--dsw-alias-label-secondary);opacity:.65;cursor:pointer}
.cait-doctab-close:hover{color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-bg-layer-2);opacity:1}
.cait-doctab-new{display:flex;align-items:center;gap:3px;height:26px;padding:0 7px;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;cursor:pointer;white-space:nowrap}
.cait-doctab-new:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-opendocs{position:relative;display:flex;align-items:center;min-width:0}
.cait-opendocs-btn{display:flex;align-items:center;gap:5px;height:26px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11px;cursor:pointer;white-space:nowrap}
.cait-opendocs-btn:hover,.cait-opendocs-btn.open{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-opendocs-menu{position:absolute;top:calc(100% + 6px);left:0;z-index:80;width:282px;max-height:300px;overflow:auto;padding:6px;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.35)}
.cait-opendocs-title{margin:2px 6px 5px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-opendocs-row{display:flex;align-items:center;border-radius:7px}
.cait-opendocs-row:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-opendocs-main{display:flex;align-items:center;gap:8px;flex:1 1 auto;min-width:0;height:28px;padding:0 4px 0 8px;border:0;background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;text-align:left;cursor:pointer}
.cait-opendocs-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-opendocs-progress{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-opendocs-close{display:flex;align-items:center;justify-content:center;width:22px;height:22px;margin-right:4px;padding:0;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);opacity:.7;cursor:pointer}
.cait-opendocs-close:hover{color:var(--dsw-alias-state-error-primary);opacity:1}
.cait-closed-docs{min-width:0}
.cait-closed-docs .cait-doc-select{max-width:160px}
.cait-doc-clean{display:flex;align-items:center;justify-content:center;width:29px;height:29px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);cursor:pointer;flex:0 0 auto}
.cait-doc-clean:hover{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,var(--dsw-alias-border-l1))}
.cait-recent-list{display:flex;flex-direction:column;gap:6px;max-height:min(52vh,420px);overflow-y:auto;margin:10px 0 14px}
.cait-recent-row{display:flex;align-items:center;gap:10px;padding:8px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-recent-meta{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.cait-recent-meta strong{font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-recent-meta small{font-size:10px;color:var(--dsw-alias-label-secondary)}
.cait-recent-del{color:var(--dsw-alias-label-secondary)}
.cait-recent-del:hover{color:var(--dsw-alias-state-error-primary)}
.cait-doc-select-wrap{display:flex;align-items:center;gap:6px;min-width:0}
.cait-doc-select{max-width:210px;height:29px;padding:0 24px 0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);font-size:12px;text-overflow:ellipsis}
.cait-doc-name{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:550}
.cait-doc-progress{font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-actions{margin-left:auto;display:flex;align-items:center;gap:6px;flex:0 0 auto}
.cait-more{position:relative;display:inline-flex}
.cait-more-caret{display:inline-flex;transform:rotate(90deg);opacity:.62}
.cait-more-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:60;display:flex;flex-direction:column;gap:2px;min-width:172px;padding:5px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);box-shadow:0 14px 34px rgba(0,0,0,.32)}
.cait-more-item{display:flex;align-items:center;gap:8px;height:31px;padding:0 9px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;text-align:left;cursor:pointer;white-space:nowrap}
.cait-more-item:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent)}
.cait-more-item:disabled{opacity:.42;cursor:not-allowed}
.cait-doc-select-wrap span{white-space:nowrap}
.cait-pre-pane{display:flex;flex-direction:column;gap:10px;padding:2px 0}
.cait-pre-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.cait-pre-stat{padding:7px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-pre-stat-label{display:block;color:var(--dsw-alias-label-secondary);font-size:10.5px}
.cait-pre-stat-value{display:block;margin-top:2px;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums}
.cait-pre-bar{height:6px;border-radius:99px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}
.cait-pre-bar span{display:block;height:100%;border-radius:99px;background:var(--dsw-alias-brand-primary);transition:width .2s}
.cait-pre-line{color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.6}
.cait-pre-actions{display:flex;flex-wrap:wrap;gap:6px}
.cait-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:31px;padding:0 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;font-weight:500;white-space:nowrap;transition:background .12s,border-color .12s,transform .06s}
.cait-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,var(--dsw-alias-bg-layer-1));border-color:var(--dsw-alias-border-l2)}
.cait-btn:active:not(:disabled){transform:translateY(.5px)}
.cait-btn-primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted)}
.cait-btn-primary:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 88%,var(--dsw-alias-label-primary));border-color:var(--dsw-alias-brand-primary)}
.cait-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,var(--dsw-alias-border-l1))}
.cait-btn-danger:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-layer-1))}
.cait-btn-ghost{background:transparent;border-color:transparent;color:var(--dsw-alias-label-secondary)}
.cait-btn-ghost:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);color:var(--dsw-alias-label-primary);border-color:transparent}
.cait-btn-label{display:inline}
.cait-iconbtn{display:inline-grid;place-items:center;width:29px;height:29px;padding:0;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);transition:background .12s,color .12s}
.cait-iconbtn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);color:var(--dsw-alias-label-primary)}
.cait-savebanner{display:flex;align-items:flex-start;gap:8px;padding:8px 18px;border-bottom:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,var(--dsw-alias-bg-base));color:var(--dsw-alias-label-primary);font-size:11px;line-height:1.45}
.cait-savebanner.is-error{border-bottom-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-base))}
.cait-savebanner.is-error .cait-savebanner-icon{color:var(--dsw-alias-state-error-primary)}
.cait-savebanner-icon{display:flex;margin-top:1px;color:var(--dsw-alias-state-warn-primary)}
.cait-savebanner-text{flex:1;min-width:0;overflow-wrap:anywhere}
.cait-savebanner .cait-btn{height:24px;margin-left:8px;padding:0 8px;font-size:10.5px;flex:0 0 auto}
.cait-body{flex:1;min-height:0;display:grid;grid-template-columns:246px minmax(0,1fr);overflow:hidden}
.cait-body.cait-no-doc{grid-template-columns:minmax(0,1fr)}
.cait-rail{display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,var(--dsw-alias-bg-base))}
.cait-rail-head{padding:12px 12px 9px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:0 0 auto}
.cait-rail-title{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:650}
.cait-count{font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-mini-progress{height:3px;margin-top:9px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent)}
.cait-mini-progress i{display:block;height:100%;border-radius:99px;background:var(--dsw-alias-brand-primary);transition:width .25s ease}
.cait-rail-search{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);flex:0 0 auto}
.cait-rail-search input{min-width:0;flex:1;height:25px;padding:0;border:0;outline:0;background:transparent;font-size:11.5px}
.cait-rail-search input::placeholder{color:var(--dsw-alias-label-secondary)}
.cait-rail-list{flex:1;min-height:0;overflow-y:auto;padding:6px}
.cait-segitem{display:flex;gap:8px;width:100%;padding:8px 8px;border:1px solid transparent;border-radius:8px;background:transparent;text-align:left;color:var(--dsw-alias-label-primary);transition:background .1s,border-color .1s}
.cait-segitem:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent)}
.cait-segitem.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--dsw-alias-bg-layer-1));border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,var(--dsw-alias-border-l1))}
.cait-seg-main{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.cait-seg-line{display:flex;align-items:center;gap:6px}
.cait-seg-index{font-size:9.5px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);letter-spacing:.03em}
.cait-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-idle-primary);flex:0 0 auto}
.cait-dot.confirmed{background:var(--dsw-alias-state-success-primary)}
.cait-dot.translated{background:var(--dsw-alias-button-primary-fill)}
.cait-seg-warn{width:5px;height:5px;border-radius:50%;background:var(--dsw-alias-state-warn-primary);flex:0 0 auto}
.cait-seg-warn.high{background:var(--dsw-alias-state-error-primary)}
.cait-seg-warn.medium{background:var(--dsw-alias-state-warn-primary)}
.cait-seg-warn.low{background:var(--dsw-alias-label-secondary)}
.cait-seg-flags{display:flex;align-items:center;gap:5px;flex:0 0 auto}
.cait-seg-flags .cait-linkbtn{display:inline-flex;align-items:center;justify-content:center;gap:3px;height:21px;padding:0 5px;border-radius:6px;font-size:10px;line-height:1;white-space:nowrap;text-decoration:none}
.cait-seg-flags .cait-linkbtn:hover{background:var(--dsw-alias-bg-layer-1);text-decoration:none}
.cait-seg-flags .cait-linkbtn.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);color:var(--dsw-alias-brand-primary)}
.cait-seg-flags .cait-linkbtn svg{flex:0 0 auto}
.cait-seg-flags .cait-badge{height:21px;padding:0 9px;line-height:1;font-size:10px}
.cait-seg-flags .cait-riskchip{height:18px}
.cait-seg-flags .cait-notecount{height:15px;min-width:15px;line-height:1}
.cait-riskchip{display:inline-flex;align-items:center;height:17px;padding:0 6px;border:1px solid transparent;border-radius:999px;font-size:9.5px;font-weight:650;letter-spacing:.01em}
.cait-riskchip.high{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent)}
.cait-riskchip.medium{color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 38%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,transparent)}
.cait-riskchip.low{color:var(--dsw-alias-label-secondary);border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.cait-brieflink{height:20px;padding:0 4px;gap:3px;font-size:10px}
.cait-notelink{height:20px;padding:0 4px;gap:3px;font-size:10px}
.cait-notecount{display:inline-grid;place-items:center;min-width:14px;height:14px;padding:0 3px;border-radius:7px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);color:var(--dsw-alias-brand-primary);font-size:9px}
.cait-notelist{display:flex;flex-direction:column;gap:7px;margin:10px 0 12px;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary)}
.cait-noteitem{padding:8px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-notehead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}
.cait-noteauthor{font-size:10px;font-weight:650;color:var(--dsw-alias-label-primary)}
.cait-notetime{font-size:9.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-notetext{font-size:11.5px;line-height:1.6;color:var(--dsw-alias-label-primary);white-space:pre-wrap;overflow-wrap:anywhere}
.cait-noteactions{display:flex;align-items:center;justify-content:flex-end;gap:5px;margin-top:5px}
.cait-noteactions .cait-minibtn{margin-left:0}
.cait-noteadd{display:flex;flex-direction:column;gap:7px;margin-top:8px}
.cait-noteadd .cait-textarea,.cait-noteitem .cait-textarea{min-height:64px;padding:7px 8px;border-radius:7px;font-size:11.5px;line-height:1.55}
.cait-minibtn.cait-danger:hover{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,var(--dsw-alias-border-l1))}
.cait-briefdot{width:4px;height:4px;border-radius:50%;background:var(--dsw-alias-brand-primary)}
.cait-briefform{display:flex;flex-direction:column;gap:11px;margin:12px 0 4px}
.cait-resource-section{display:flex;flex-direction:column;gap:6px}
.cait-resource-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.cait-resource-list{max-height:132px;overflow:auto;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:4px 6px}
.cait-resource-row{display:flex;align-items:center;gap:7px;padding:3px 0;font-size:10.5px;cursor:pointer}
.cait-resource-row input{flex:0 0 auto}
.cait-resource-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary)}
.cait-analysis{display:flex;flex-direction:column;gap:10px;margin:8px 0}
.cait-analysis-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.cait-analysis-stat{display:flex;flex-direction:column;gap:2px;padding:7px 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-analysis-stat strong{font-size:15px;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.cait-analysis-total{display:flex;gap:14px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-replaceform{display:flex;flex-direction:column;gap:10px;margin:12px 0}
.cait-replaceoptions{display:flex;align-items:flex-end;flex-wrap:wrap;gap:14px}
.cait-replaceresults{margin-top:12px}
.cait-replacecounts{font-size:11px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-replacelist{max-height:220px;overflow:auto;margin-top:7px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px}
.cait-replaceitem{padding:7px 9px;border-bottom:1px solid var(--dsw-alias-border-l1);font-size:10.5px}
.cait-replaceitem:last-child{border-bottom:0}
.cait-replacehead{display:flex;align-items:center;gap:8px;margin-bottom:3px;color:var(--dsw-alias-label-secondary)}
.cait-replacefield{font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-replacecount{margin-left:auto;font-variant-numeric:tabular-nums}
.cait-replacebefore,.cait-replaceafter{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--dsw-font-mono,monospace);line-height:1.5}
.cait-replacebefore{color:var(--dsw-alias-label-secondary);text-decoration:line-through}
.cait-replaceafter{color:var(--dsw-alias-label-primary)}
.cait-palette-input{margin:10px 0 7px}
.cait-palette-list{max-height:280px;overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:7px}
.cait-palette-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 10px;border:0;border-bottom:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-primary);text-align:left;font-size:11px}
.cait-palette-item:last-child{border-bottom:0}
.cait-palette-item.active{background:var(--dsw-alias-bg-layer-1)}
.cait-palette-label{font-weight:600}
.cait-palette-hint{color:var(--dsw-alias-label-secondary);font-size:10px}
.cait-palette-foot{margin:8px 0 0;font-size:10px;color:var(--dsw-alias-label-secondary);text-align:right}
.cait-riskcounts{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 9px}
.cait-riskcount{display:inline-flex;align-items:center;height:20px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.cait-riskcount.high{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,transparent)}
.cait-riskcount.medium{color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 38%,transparent)}
.cait-riskrow{display:flex;align-items:flex-start;gap:8px;width:100%;margin-bottom:6px;padding:8px 8px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-label-secondary);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);text-align:left}
.cait-riskrow:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-riskrow.high{border-left-color:var(--dsw-alias-state-error-primary)}
.cait-riskrow.medium{border-left-color:var(--dsw-alias-state-warn-primary)}
.cait-riskrow.low{border-left-color:var(--dsw-alias-label-secondary)}
.cait-riskrow-index{min-width:18px;font-size:10px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);padding-top:2px}
.cait-riskrow-body{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.cait-riskrow-source{font-size:11px;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.cait-riskrow-codes{font-size:9.5px;color:var(--dsw-alias-label-secondary)}
.cait-riskactions{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.cait-riskaction{padding:2px 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:4px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:9.5px;cursor:pointer}
.cait-riskaction:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-concordance-row{display:flex;flex-direction:column;gap:3px;width:100%;margin-bottom:6px;padding:8px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);text-align:left}
.cait-concordance-row:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-concordance-source{font-size:11px;line-height:1.45;color:var(--dsw-alias-label-secondary)}
.cait-concordance-target{font-size:11.5px;line-height:1.45}
.cait-concordance-meta{font-size:9.5px;color:var(--dsw-alias-label-secondary)}
.cait-qa-banner{display:flex;align-items:flex-start;gap:6px;margin-bottom:10px;padding:7px 9px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 45%,transparent);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,transparent);color:var(--dsw-alias-label-primary);font-size:11px;line-height:1.5}
.cait-seg-text{display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:11.5px;line-height:1.42;color:var(--dsw-alias-label-primary)}
.cait-segitem.active .cait-seg-text{font-weight:550}
.cait-seg-target{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-rail-filters{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}
.cait-filterchip{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10px;cursor:pointer}
.cait-filterchip:hover{background:var(--dsw-alias-bg-layer-1)}
.cait-filterchip.active{border-color:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 10%,transparent)}
.cait-filtercount{font-variant-numeric:tabular-nums;opacity:.85}
.cait-batchbtn{display:inline-flex;align-items:center;gap:4px;height:20px;margin-top:6px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10px;cursor:pointer}
.cait-batchbtn:hover:not(:disabled){border-color:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary)}
.cait-suggest-card{display:flex;flex-direction:column;gap:5px;margin-top:10px;padding:9px 11px;border:1px dashed color-mix(in srgb,var(--dsw-alias-button-primary-fill) 45%,transparent);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 6%,transparent)}
.cait-suggest-text{font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-primary);white-space:pre-wrap}
.cait-suggest-empty{padding:10px 0;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-style:italic}
.cait-rev-hint{margin-top:auto;padding-top:6px;color:var(--dsw-alias-label-secondary);font-size:10px;line-height:1.45}
.cait-originchip{display:inline-flex;align-items:center;height:17px;padding:0 6px;border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:9.5px;font-weight:600;letter-spacing:.02em}
.cait-main{display:grid;grid-template-columns:minmax(0,1fr) 344px;min-width:0;min-height:0;overflow:hidden}
.cait-main.cait-main-empty{grid-template-columns:minmax(0,1fr)}
.cait-editor-col{min-width:0;min-height:0;overflow-y:auto;padding:22px 26px 44px}
.cait-review{display:grid;gap:10px;grid-template-columns:minmax(0,1fr);grid-template-areas:"src" "sugg" "target";align-items:start}
.cait-revcol{min-width:0;padding:13px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1)}
.cait-rev-src{grid-area:src;position:sticky;top:44px;z-index:5;max-height:32vh;overflow:auto;box-shadow:0 8px 18px rgba(0,0,0,.18)}
.cait-rev-sugg{grid-area:sugg;display:flex;flex-direction:column;gap:6px;border-style:dashed;border-color:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 38%,transparent)}
.cait-rev-target{grid-area:target;display:flex;flex-direction:column;gap:6px}
.cait-rev-target .cait-textarea{min-height:150px;padding:9px 10px;border-radius:8px;background:var(--dsw-alias-bg-base)}
.cait-doc-head{position:sticky;top:0;z-index:6;display:flex;align-items:center;gap:12px;height:44px;margin:0 -6px 10px;padding:0 6px;background:var(--dsw-alias-bg-base,var(--dsw-alias-bg-layer-1));border-bottom:1px solid var(--dsw-alias-border-l1)}
.cait-doc-title{flex:0 1 auto;max-width:34%;margin:0;font-size:15px;font-weight:650;line-height:1.3;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cait-doc-meta{flex:1 1 auto;display:flex;align-items:center;gap:10px;min-width:0;margin-top:0;font-size:11.5px;white-space:nowrap;overflow:hidden;color:var(--dsw-alias-label-secondary)}
.cait-doc-meta > *{display:inline-flex;align-items:center;height:20px;line-height:1;flex:0 0 auto}
.cait-doc-meta .cait-linkbtn{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 4px;border-radius:5px;font-size:11px;line-height:1;text-decoration:none}
.cait-doc-meta .cait-linkbtn:hover{background:var(--dsw-alias-bg-layer-1);text-decoration:none}
.cait-doc-meta .cait-linkbtn svg{display:block;flex:0 0 auto}
.cait-doc-meta .cait-langchip,.cait-doc-meta .cait-doc-pct{height:20px}

.cait-export-wrap{position:relative;display:inline-flex}
.cait-export-menu{position:fixed;z-index:40;min-width:172px;padding:5px;border-radius:9px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);box-shadow:0 12px 30px rgba(0,0,0,.32)}
.cait-export-item{display:flex;align-items:center;gap:7px;width:100%;padding:7px 9px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font-size:11.5px;line-height:1.2;text-align:left;cursor:pointer}
.cait-export-item:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-export-item svg{flex:0 0 auto;opacity:.72}
.cait-prefill-facts{display:flex;flex-direction:column;gap:6px;padding:10px 12px;margin:10px 0;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2)}
.cait-prefill-facts>div{display:flex;gap:10px;font-size:12px}
.cait-prefill-k{min-width:84px;color:var(--dsw-alias-label-secondary)}
.cait-prefill-v{color:var(--dsw-alias-label-primary);font-weight:600}
.cait-inbox-ai-hint{display:flex;align-items:flex-start;gap:8px;margin:10px 0 0;padding:10px 12px;border:1px dashed var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.55}
.cait-inbox-ai-hint svg{flex:0 0 auto;margin-top:1px;opacity:.6}
.cait-doc-meta .cait-linkbtn{color:var(--dsw-alias-label-secondary)}
.cait-doc-pct{font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary)}
.cait-langchip{display:inline-flex;align-items:center;height:17px;padding:0 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:var(--dsw-alias-bg-layer-1);font-size:9.5px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.cait-langchip-btn{cursor:pointer;font-family:inherit}
.cait-langchip-btn:hover{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}
.cait-langchip-btn:disabled{cursor:default;opacity:1}
.cait-progress-box{display:flex;flex-direction:column;align-items:flex-end;gap:4px;min-width:112px;flex:0 0 auto}
.cait-pct{font-size:17px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;color:var(--dsw-alias-brand-primary)}
.cait-progress{width:112px;height:4px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent)}
.cait-progress i{display:block;height:100%;border-radius:99px;background:var(--dsw-alias-brand-primary);transition:width .25s ease}
.cait-seg-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}
.cait-seg-label{font-size:11px;font-weight:650;color:var(--dsw-alias-label-secondary);letter-spacing:.02em}
.cait-badge{display:inline-flex;align-items:center;height:21px;padding:0 8px;border-radius:999px;font-size:10px;font-weight:600;border:1px solid transparent}
.cait-badge.pending{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 11%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 25%,transparent)}
.cait-badge.confirmed{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 11%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 25%,transparent)}
.cait-badge.translated{color:var(--dsw-alias-button-primary-fill);background:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 11%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 25%,transparent)}
.cait-source-card{padding:16px 18px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1)}
.cait-labelrow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
.cait-label{font-size:10px;font-weight:650;letter-spacing:.09em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-revcol.cait-rev-src .cait-label,.cait-revcol.cait-rev-target .cait-label{display:inline-flex;align-items:center;height:24px;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-2);font-size:12.5px;font-weight:700;letter-spacing:.06em;color:var(--dsw-alias-label-primary);cursor:default}
.cait-source-text{font-size:17px;line-height:1.65;letter-spacing:.005em;overflow-wrap:anywhere}
.cait-rev-src .cait-source-text{font-size:15px;line-height:1.6}
.cait-source-text mark{padding:0 2px;border-radius:3px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 22%,transparent);color:inherit;box-shadow:inset 0 -1px 0 color-mix(in srgb,var(--dsw-alias-state-warn-primary) 65%,transparent)}
.cait-hitrow{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:12px}
.cait-chip{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:3px 7px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 26%,var(--dsw-alias-border-l1));border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent);font-size:10.5px;color:var(--dsw-alias-label-primary)}
.cait-chip-action:hover{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%,transparent)}
.cait-target-area{margin-top:16px}
.cait-textarea{display:block;width:100%;min-height:190px;resize:vertical;padding:14px 15px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;outline:0;background:var(--dsw-alias-bg-layer-1);font-size:15px;line-height:1.7;transition:border-color .12s,box-shadow .12s}
.cait-textarea:focus{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1));box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent)}
.cait-textarea::placeholder{color:var(--dsw-alias-label-secondary)}
.cait-meta{font-size:10.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-inbox-notm{align-self:center;margin-left:2px;font-size:10.5px;line-height:1.4;color:var(--dsw-alias-label-secondary)}
.cait-actionbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:13px}
.cait-subbar{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;padding:3px 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-2)}
.cait-subtime{font-size:10.5px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-suboffset{width:54px;height:24px;padding:0 5px;border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:10.5px}
.cait-hint{margin-left:auto;font-size:10px;color:var(--dsw-alias-label-secondary)}
.cait-savebtn{width:31px;height:31px;border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.cait-editor-foot{display:flex;align-items:center;gap:8px;margin-top:11px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-donechip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,transparent);color:var(--dsw-alias-state-success-primary);font-size:10px;font-weight:600}
.cait-cat{display:flex;flex-direction:column;min-height:0;border-left:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 32%,var(--dsw-alias-bg-base))}
.cait-cat-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 13px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:0 0 auto}
.cait-cat-title{font-size:12px;font-weight:650;letter-spacing:.01em}
.cait-btn-sm{height:25px;padding:0 9px;font-size:11px;border-radius:7px}
.cait-name-row{display:flex;align-items:flex-end;gap:8px;min-width:0}
.cait-name-row>.cait-field{flex:1;min-width:0;margin-bottom:0}
.cait-name-row>.cait-modal-hint{flex:1;min-width:0;margin:0}
.cait-clear-btn{flex:0 0 auto;white-space:nowrap}
.cait-source-edit{display:flex;flex-direction:column;gap:6px}
.cait-source-edit .cait-formtext{min-height:78px}
.cait-source-edit-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cait-source-edit-actions .cait-modal-hint{margin:0 auto 0 0;font-size:11px;line-height:1.5}
.cait-segitem.is-flash{animation:cait-flash 1.6s ease-out 1;outline:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent);outline-offset:-2px}
@keyframes cait-flash{0%{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent)}100%{background:transparent}}
.cait-main.is-cat-rail{grid-template-columns:minmax(0,1fr) 46px}
.cait-cat.is-rail{align-items:center;gap:4px;padding:8px 0;border-left:1px solid var(--dsw-alias-border-l1)}
.cait-rail-toggle{display:inline-grid;place-items:center;width:28px;height:28px;padding:0;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;margin-bottom:6px}
.cait-rail-toggle:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);color:var(--dsw-alias-label-primary)}
.cait-rail-btn{display:inline-grid;place-items:center;width:30px;height:30px;padding:0;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:11px}
.cait-rail-btn:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);color:var(--dsw-alias-label-primary)}
.cait-rail-btn.is-active{border-color:var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}
.cait-cat-collapse{margin-right:2px}
.cait-cat-hint{margin:2px 0 6px;font-size:10.5px;line-height:1.45;color:var(--dsw-alias-label-secondary)}
.cait-cat-head-actions{display:flex;align-items:center;gap:8px}
.cait-libopen{height:25px;padding:0 7px;gap:4px;font-size:10px;color:var(--dsw-alias-label-secondary)}
.cait-libopen:hover{color:var(--dsw-alias-brand-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,var(--dsw-alias-border-l1))}
.cait-live-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,transparent)}
.cait-libsection{padding:11px 0 13px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.cait-libsection:last-of-type{border-bottom:0}
.cait-libhead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.cait-librow{display:flex;align-items:center;gap:8px;padding:7px 8px;margin-bottom:5px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-libcheck{display:flex;align-items:center;gap:7px;flex:1;min-width:0;cursor:pointer}
.cait-libcheck input{width:13px;height:13px;accent-color:var(--dsw-alias-brand-primary);flex:0 0 auto}
.cait-libmeta{display:flex;flex-direction:column;gap:1px;min-width:0}
.cait-libmeta strong{font-size:11.5px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-libmeta small{font-size:9.5px;color:var(--dsw-alias-label-secondary)}
.cait-libactions{display:flex;align-items:center;gap:4px;margin-left:auto;flex:0 0 auto}
.cait-librename{height:24px;font-size:11.5px;min-width:0;flex:1}
.cait-libdefault{display:inline-flex;align-items:center;gap:4px;font-size:9.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;cursor:pointer}
.cait-libdefault input{width:11px;height:11px;accent-color:var(--dsw-alias-brand-primary)}
.cait-libdefault:has(input:checked){color:var(--dsw-alias-brand-primary);font-weight:650}
.cait-libcreate{display:flex;align-items:center;gap:5px;margin-top:8px}
.cait-libcreate .cait-input{height:27px;min-width:0;flex:1}
.cait-libcreate .cait-btn{height:27px;padding:0 8px;font-size:10px;flex:0 0 auto}
.cait-tabs{display:flex;flex-wrap:wrap;gap:4px;padding:7px 9px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:0 0 auto}
.cait-tab{display:inline-flex;align-items:center;justify-content:center;gap:5px;flex:0 0 auto;white-space:nowrap;height:25px;padding:0 8px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10.5px;font-weight:500;letter-spacing:.015em}
.cait-tab:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent)}
.cait-tab.active{background:var(--dsw-alias-bg-layer-1);border-color:transparent;color:var(--dsw-alias-brand-primary);font-weight:650;box-shadow:inset 0 -1.5px 0 0 color-mix(in srgb,var(--dsw-alias-brand-primary) 70%,transparent)}
.cait-tab:disabled{opacity:.45;cursor:not-allowed}
.cait-ai-bar-chip.is-disabled{opacity:.45}
.cait-usage:disabled{opacity:.5;cursor:not-allowed}

.cait-tab .cait-count{color:inherit;opacity:.72}
.cait-tab .cait-count-tm{color:var(--dsw-alias-state-business-primary,#4c8dff);opacity:.95}
.cait-tab .cait-count-glossary{color:var(--dsw-alias-state-warn-primary,#d9a441);opacity:.95}
.cait-tab .cait-count-qa{color:var(--dsw-alias-state-error-primary,#de5b56);opacity:.95}
.cait-tab.cait-tab-action{opacity:.9}
.cait-tab-open{margin-left:2px;font-size:11px;opacity:.65}

.cait-tabbody{flex:1;min-height:0;overflow-y:auto;padding:11px}
.cait-search{display:flex;align-items:center;gap:5px;height:30px;padding:0 4px 0 8px;margin-bottom:9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary)}
.cait-search:focus-within{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1))}
.cait-search input{min-width:0;flex:1;height:100%;padding:0;border:0;outline:0;background:transparent;font-size:11.5px}
.cait-search input::placeholder{color:var(--dsw-alias-label-secondary)}
.cait-listhead{display:flex;align-items:center;justify-content:space-between;margin:3px 1px 7px;font-size:10px;font-weight:650;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-card{margin-bottom:8px;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);transition:border-color .12s,background .12s}
.cait-card:hover{border-color:var(--dsw-alias-border-l2)}
.cait-card-head{display:flex;align-items:center;gap:5px;margin-bottom:7px}
.cait-tmedit{display:flex;flex-direction:column;gap:6px;margin-top:3px}
.cait-tmedit-input{min-height:64px;font-size:11.5px}
.cait-score{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:5px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 13%,transparent);color:var(--dsw-alias-state-warn-primary);font-size:9.5px;font-weight:750;font-variant-numeric:tabular-nums}
.cait-score.exact{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 13%,transparent);color:var(--dsw-alias-state-success-primary)}
.cait-score.context{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 20%,transparent);color:var(--dsw-alias-state-success-primary)}
.cait-score.near_exact{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,transparent);color:var(--dsw-alias-brand-primary)}
.cait-score.high_fuzzy{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 13%,transparent);color:var(--dsw-alias-state-warn-primary)}
.cait-score.medium_fuzzy{background:color-mix(in srgb,var(--dsw-alias-state-idle-primary) 13%,transparent);color:var(--dsw-alias-state-idle-primary)}
.cait-score.low_fuzzy{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 10%,transparent);color:var(--dsw-alias-label-secondary)}
.cait-score-label{font-size:9.5px;color:var(--dsw-alias-label-secondary)}
.cait-minibtn{margin-left:auto;height:23px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10px;font-weight:600}
.cait-minibtn:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,var(--dsw-alias-border-l1));color:var(--dsw-alias-brand-primary)}
/* AI 工作区动作按钮（复制/采纳/清除/回填）的胶囊描边：只作用于 .cait-ai-card，不动行内小图标 */
.cait-ai-card .cait-minibtn:not(.cait-copy-btn){height:26px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:11px;font-weight:600;letter-spacing:.02em;transition:background .15s ease,border-color .15s ease,color .15s ease,box-shadow .15s ease}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):hover{background:var(--dsw-alias-bg-layer-3);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,var(--dsw-alias-border-l2));color:var(--dsw-alias-label-primary)}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):active{transform:translateY(1px);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-3))}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):disabled{opacity:.45;cursor:not-allowed;border-color:var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary)}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):disabled:hover{background:transparent;border-color:var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):disabled:active{transform:none;background:transparent}
.cait-termmenu{position:fixed;z-index:60;min-width:200px;max-width:320px;padding:6px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 16px 38px color-mix(in srgb,var(--dsw-alias-label-primary) 26%,transparent);color:var(--dsw-alias-label-primary)}
.cait-termmenu button{display:block;width:100%;height:auto;margin:0;padding:7px 9px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;font-weight:600;text-align:left;cursor:pointer}
.cait-termmenu button:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);color:var(--dsw-alias-brand-primary)}
.cait-termmenu button:disabled{color:var(--dsw-alias-label-secondary);opacity:.8;cursor:default}
.cait-termmenu .cait-hint{margin:5px 0 1px;padding:0 9px;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cait-card-source{margin:0 0 5px;font-size:11px;line-height:1.45;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.cait-card-context{margin:0 0 5px;font-size:9.5px;line-height:1.5;color:var(--dsw-alias-label-secondary);opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cait-card-target{margin:0;font-size:12.5px;line-height:1.5;font-weight:500;overflow-wrap:anywhere}
.cait-tiny{font-size:10px}
.cait-muted{color:var(--dsw-alias-label-secondary)}
.cait-empty-note{padding:18px 10px;text-align:center;font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.cait-panel-foot{display:flex;align-items:center;gap:5px;margin-top:10px;padding-top:9px;border-top:1px solid var(--dsw-alias-border-l1);flex-wrap:wrap}
.cait-panel-foot .cait-btn{height:26px;padding:0 7px;font-size:10px}
.cait-subhead{display:flex;align-items:center;justify-content:space-between;margin:2px 1px 7px;font-size:10px;font-weight:650;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-subhead-actions{display:flex;align-items:center;gap:6px}
.cait-subhead-actions .cait-btn{height:26px;padding:0 9px;font-size:10.5px}
.cait-reviewmeta{display:flex;align-items:center;gap:8px;font-weight:500;letter-spacing:0;text-transform:none}
.cait-reviewlist{margin-top:10px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.cait-reviewfilters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.cait-filterchip{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;font-size:10.5px;color:var(--dsw-alias-label-secondary);cursor:pointer}
.cait-filterchip:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-filterchip.active{border-color:var(--dsw-alias-state-business-primary,#4c8dff);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4c8dff) 10%,transparent);color:var(--dsw-alias-label-primary)}
.cait-reviewstatus{display:inline-flex;align-items:center;padding:1px 6px;border-radius:999px;font-size:10px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.cait-reviewstatus.applied{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,var(--dsw-alias-border-l1));color:var(--dsw-alias-state-success-primary)}
.cait-reviewstatus.ignored{opacity:.65}
.cait-reviewrow.is-applied,.cait-reviewrow.is-ignored{opacity:.72;border-left-color:var(--dsw-alias-border-l1)}
.cait-reviewrow{display:flex;align-items:flex-start;gap:7px;width:100%;margin-bottom:6px;padding:7px 8px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-state-warn-primary);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);text-align:left;cursor:pointer}
.cait-reviewrow:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-reviewrow-index{min-width:18px;font-size:10px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);padding-top:2px}
.cait-reviewrow-body{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;flex:1}
.cait-reviewrow-msg{font-size:11px;line-height:1.45;overflow-wrap:anywhere}
.cait-reviewrow-msg.high{color:var(--dsw-alias-state-error-primary)}
.cait-reviewrow-msg.medium{color:var(--dsw-alias-state-warn-primary)}
.cait-reviewrow-msg.low{color:var(--dsw-alias-label-secondary)}
.cait-term{padding:8px 9px;margin-bottom:6px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-term-main{display:flex;align-items:baseline;gap:5px;min-width:0;font-size:11.5px}
.cait-term-main strong{font-weight:650;overflow-wrap:anywhere}
.cait-term-main span{color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.cait-term-arrow{flex:0 0 auto;color:var(--dsw-alias-label-secondary)}
.cait-term-actions{display:flex;align-items:center;gap:3px;margin-top:5px;justify-content:flex-end}
.cait-term-actions .cait-minibtn{margin-left:0}
.cait-deletebtn{width:22px;height:22px;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);display:inline-grid;place-items:center}
.cait-deletebtn:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent);color:var(--dsw-alias-state-error-primary)}
.cait-termform{display:flex;flex-direction:column;gap:6px;padding:9px;margin-bottom:9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-input{width:100%;height:29px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;outline:0;background:var(--dsw-alias-bg-base);font-size:11.5px}
.cait-input:focus{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1));box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent)}
.cait-termform .cait-btn{height:27px;font-size:10.5px}
.cait-formrow{display:flex;gap:5px}
.cait-formrow .cait-input{min-width:0}
.cait-mt-head{display:flex;align-items:center;justify-content:space-between;gap:7px;margin-bottom:9px}
.cait-mt-mode{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);color:var(--dsw-alias-brand-primary);font-size:9.5px;font-weight:650}
.cait-mt-card{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 4%,var(--dsw-alias-bg-layer-1))}
.cait-mt-text{margin:2px 0 8px;font-size:12.5px;line-height:1.6;overflow-wrap:anywhere}
.cait-mt-actions{display:flex;gap:5px;justify-content:flex-end}
.cait-mt-error{padding:8px;margin-bottom:8px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,var(--dsw-alias-border-l1));border-radius:7px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 7%,transparent);color:var(--dsw-alias-state-error-primary);font-size:10.5px;line-height:1.5}
.cait-mt-hint{margin-top:9px;font-size:10px;line-height:1.55;color:var(--dsw-alias-label-secondary)}
.cait-ai-block{margin-bottom:14px}
.cait-ai-block:last-of-type{margin-bottom:10px}
.cait-ai-title{display:flex;align-items:center;gap:6px;margin-bottom:3px;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-ai-title .cait-linkbtn{margin-left:auto;text-transform:none;letter-spacing:0}
.cait-score.risk{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 13%,transparent);color:var(--dsw-alias-state-error-primary)}
.cait-review-paste,.cait-review-edit{width:100%;margin:2px 0 8px;font-size:12px;line-height:1.55;resize:vertical}
.cait-review-paste{min-height:38px}
.cait-review-edit{min-height:74px}
.cait-paneljump{display:flex;align-items:center;justify-content:flex-end;margin-top:1px}
.cait-empty{display:grid;place-items:center;min-height:0;overflow-y:auto;padding:34px 28px}
.cait-empty-inner{width:min(680px,100%);padding:6px 0 20px}
.cait-empty-nav{display:flex;gap:7px;justify-content:flex-end;margin-bottom:12px}
.cait-kicker{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 8px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-border-l1));border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,transparent);color:var(--dsw-alias-brand-primary);font-size:10px;font-weight:700;letter-spacing:.08em}
.cait-empty h1{margin:13px 0 7px;font-size:25px;line-height:1.24;letter-spacing:-.025em;font-weight:680}
.cait-empty .cait-lede{margin:0 0 16px;font-size:12.5px;line-height:1.65;color:var(--dsw-alias-label-secondary);max-width:590px}
.cait-features{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-bottom:17px}
.cait-feature{padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-feature strong{display:flex;align-items:center;gap:5px;font-size:11px;font-weight:650}
.cait-feature span{display:block;margin-top:2px;font-size:10px;color:var(--dsw-alias-label-secondary)}
.cait-docform{padding:14px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1)}
.cait-segmented{display:flex;gap:3px;padding:3px;margin-bottom:11px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-base)}
.cait-segmented button{flex:1;height:27px;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:550}
.cait-segmented button.active{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);box-shadow:0 1px 3px color-mix(in srgb,var(--dsw-alias-label-primary) 12%,transparent)}
.cait-field{display:flex;flex-direction:column;gap:4px;margin-bottom:9px}
.cait-fieldhead{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.cait-fieldhead>span{font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.cait-fieldreset{font-size:10px;padding:1px 0}
.cait-fieldhint{margin:0;font-size:9.5px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}
.cait-field>span{font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.cait-field .cait-input,.cait-field select{height:30px}
.cait-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cait-formtext{width:100%;min-height:122px;resize:vertical;padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;outline:0;background:var(--dsw-alias-bg-base);font-size:12px;line-height:1.55}
.cait-formtext:focus{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1));box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent)}
.cait-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:112px;padding:15px;border:1.5px dashed var(--dsw-alias-border-l2);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent);color:var(--dsw-alias-label-secondary);text-align:center;cursor:pointer;transition:border-color .12s,background .12s}
.cait-drop:hover{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 4%,transparent)}
.cait-drop strong{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;color:var(--dsw-alias-label-primary)}
.cait-drop span{font-size:10px}
.cait-formfoot{display:flex;align-items:center;gap:8px;margin-top:11px}
.cait-formfoot .cait-muted{font-size:9.5px}
.cait-formfoot .cait-btn{margin-left:auto}
.cait-linkbtn{border:0;background:transparent;color:var(--dsw-alias-brand-primary);font-size:11px;font-weight:600;padding:3px 0}
.cait-linkbtn:hover{text-decoration:underline}
.cait-linkbtn.active{color:var(--dsw-alias-label-primary);text-decoration:none}
.cait-demo-row{display:flex;align-items:center;gap:8px;margin-top:11px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-overlay{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:18px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent);backdrop-filter:blur(2px)}
.cait-modal{width:min(530px,100%);max-height:92%;overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:13px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 18px 55px color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent)}
.cait-modal-wide{width:min(620px,100%)}
.cait-modal-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 11px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.cait-modal-head h3{margin:0;font-size:14px;font-weight:650}
.cait-modal-body{padding:14px 16px 16px}
.cait-gate-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 4px}
.cait-gate-card{display:flex;flex-direction:column;gap:8px;min-width:0;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.cait-gate-card.is-active{border-color:color-mix(in oklab, var(--dsw-alias-brand-primary) 55%, transparent)}
.cait-gate-card.is-idle{opacity:.62}
.cait-gate-foot{display:flex;align-items:center;gap:12px;margin-top:12px}
.cait-gate-hint{flex:1;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-gate-foot .cait-modal-actions{margin:0;flex:none}
.cait-gate-head{font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--dsw-alias-label-secondary)}
.cait-gate-list{display:flex;flex-direction:column;gap:6px;max-height:210px;overflow:auto}
.cait-gate-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:inherit;font:inherit;font-size:12px;cursor:pointer;text-align:left}
.cait-gate-item:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-gate-item.is-active{border-color:color-mix(in oklab, var(--dsw-alias-brand-primary) 60%, transparent);background:var(--dsw-alias-bg-layer-3)}
.cait-gate-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-gate-count{flex:none;font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-gate-empty{margin:0;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-modal-actions{display:flex;align-items:center;justify-content:flex-end;gap:7px;margin-top:14px}
.cait-confirm-check{display:inline-flex;align-items:center;gap:7px;margin:10px 0 2px;font-size:11.5px;color:var(--dsw-alias-label-secondary);cursor:pointer;user-select:none}
.cait-confirm-check input{width:13px;height:13px;accent-color:var(--dsw-alias-brand-primary)}
.cait-confirm-text{margin:0;font-size:12px;line-height:1.65;color:var(--dsw-alias-label-secondary)}
.cait-modal-hint{margin:0;font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.cait-modal-project{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;padding:4px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
.cait-dropzone{display:block}
.cait-drop.is-disabled{opacity:.55;cursor:not-allowed}
.cait-import-progress{margin-top:10px}
.cait-import-bar{height:6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}
.cait-import-bar i{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary);transition:width .18s ease}
.cait-import-line{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.cait-linkbtn.is-danger{color:var(--dsw-alias-label-error,#d9534f)}
.cait-import-list{margin-top:10px;display:flex;flex-direction:column;gap:6px;max-height:220px;overflow:auto}
.cait-import-row{display:flex;align-items:center;gap:8px}
.cait-import-row input[type=checkbox]{flex:none}
.cait-import-rename{flex:1;min-width:0;height:30px;font-size:12px}
.cait-import-lang{flex:none;font-size:11.5px;opacity:.8;white-space:nowrap}
.cait-import-lang em{margin-left:4px;font-style:normal;opacity:.7}
.cait-import-warn{flex:none;font-size:11.5px;color:#f0a04b;white-space:nowrap}
.cait-modal-hint.is-warn{color:var(--dsw-alias-state-warn-label, #c58a2a)}
.cait-export-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px}
.cait-export-item{display:flex;align-items:flex-start;gap:8px;padding:9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);text-align:left;color:var(--dsw-alias-label-primary)}
.cait-export-item:hover{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,var(--dsw-alias-bg-layer-1))}
.cait-export-item span{display:flex;flex-direction:column;gap:1px;min-width:0}
.cait-export-item strong{font-size:11px;font-weight:600}
.cait-export-item small{font-size:9.5px;color:var(--dsw-alias-label-secondary)}
.cait-settings-section{padding:10px 0 3px;border-top:1px solid var(--dsw-alias-border-l1)}
.cait-settings-section:first-of-type{padding-top:0;border-top:0}
.cait-settings-title{margin:0 0 8px;font-size:10.5px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-checkline{display:flex;align-items:center;gap:6px;font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-top:5px}
.cait-range{width:100%;accent-color:var(--dsw-alias-brand-primary)}
.cait-center{display:flex;align-items:center;justify-content:center;gap:9px;height:100%;color:var(--dsw-alias-label-secondary);font-size:12px}
.cait-spinner{display:inline-block;width:13px;height:13px;border:1.6px solid color-mix(in srgb,currentColor 25%,transparent);border-top-color:currentColor;border-radius:50%;animation:cait-spin .7s linear infinite;flex:0 0 auto}
@keyframes cait-spin{to{transform:rotate(360deg)}}
.cait-toast{position:absolute;left:50%;bottom:20px;z-index:30;display:flex;align-items:center;gap:7px;max-width:min(520px,90%);padding:8px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 8px 28px color-mix(in srgb,var(--dsw-alias-label-primary) 18%,transparent);color:var(--dsw-alias-label-primary);font-size:11.5px;transform:translateX(-50%);animation:cait-toast-in .16s ease}
.cait-toast-success svg{color:var(--dsw-alias-state-success-primary)}
.cait-toast-error svg{color:var(--dsw-alias-state-error-primary)}
.cait-toast-info svg{color:var(--dsw-alias-brand-primary)}
@keyframes cait-toast-in{from{opacity:0;transform:translate(-50%,4px)}to{opacity:1;transform:translate(-50%,0)}}
.cait-errorcard{width:min(430px,100%);padding:18px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);text-align:center}
.cait-errorcard p{margin:0 0 11px;font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.6}
.cait-viewtabs{display:flex;align-items:center;gap:2px;padding:2px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);flex:0 0 auto}
.cait-viewtab{height:25px;padding:0 11px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:550;white-space:nowrap}
.cait-viewtab:hover{color:var(--dsw-alias-label-primary)}
.cait-viewtab.active{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 0 0 1px var(--dsw-alias-border-l1) inset}
.cait-rail-goto{display:flex;align-items:center;gap:5px;margin-top:8px}
.cait-goto-input{width:100%;min-width:0;height:26px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;outline:0;background:var(--dsw-alias-bg-base);font-size:11px;font-variant-numeric:tabular-nums}
.cait-goto-input:focus{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1))}
.cait-goto-input.bad{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.cait-gotobtn{display:inline-grid;place-items:center;width:26px;height:26px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);flex:0 0 auto}
.cait-gotobtn:hover:not(:disabled){color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
.cait-rail-page{display:flex;align-items:center;gap:6px;padding:8px 10px;border-top:1px solid var(--dsw-alias-border-l1);flex:0 0 auto}
.cait-pagebtn{display:inline-grid;place-items:center;width:24px;height:24px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);flex:0 0 auto}
.cait-pagebtn:hover:not(:disabled){color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
.cait-pageinfo{flex:1;min-width:0;text-align:center;font-size:10.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cait-pagesize{height:24px;padding:0 3px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);font-size:10.5px;flex:0 0 auto}
.cait-libpage{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.cait-libpage-head{display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:0 0 auto}
.cait-libtabs{display:flex;align-items:center;gap:2px;padding:2px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-libtabs-item{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 12px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:550}
.cait-libtabs-item:hover{color:var(--dsw-alias-label-primary)}
.cait-libtabs-item.active{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 0 0 1px var(--dsw-alias-border-l1) inset}
.cait-libtabs-count{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-libhint{margin-left:auto;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-libpage-body{flex:1;min-height:0;display:grid;grid-template-columns:224px minmax(0,1fr);overflow:hidden}
.cait-liblist{display:flex;flex-direction:column;min-height:0;overflow-y:auto;padding:8px;gap:2px;border-right:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,var(--dsw-alias-bg-base))}
.cait-liblist-head{padding:3px 5px 7px;font-size:10px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-librow{display:flex;align-items:center;gap:6px;padding:5px 5px;border-radius:6px}
.cait-librow:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent)}
.cait-librow.scoped{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,transparent)}
.cait-libname{display:flex;align-items:center;gap:6px;min-width:0;flex:1;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-primary);font-size:11.5px;text-align:left}
.cait-libname-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-libcount{font-size:9.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-libmounted{font-size:8px;color:var(--dsw-alias-brand-primary);line-height:1}
.cait-libactions{display:flex;align-items:center;gap:2px;margin-left:auto;flex:0 0 auto;opacity:.55}
.cait-librow:hover .cait-libactions{opacity:1}
.cait-libnew{display:flex;align-items:center;gap:4px;margin-top:8px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.cait-libnew input{min-width:0;flex:1;height:25px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;outline:0;background:var(--dsw-alias-bg-base);font-size:11px}
.cait-libmain{display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden}
.cait-libtoolbar{display:flex;align-items:center;gap:6px;padding:9px 12px 6px;flex-wrap:wrap;flex:0 0 auto}
.cait-libsearch{display:flex;align-items:center;gap:6px;min-width:150px;flex:1;height:29px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary)}
.cait-libsearch input{min-width:0;flex:1;border:0;outline:0;background:transparent;font-size:11.5px;color:var(--dsw-alias-label-primary)}
.cait-liblang{height:29px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);font-size:11px;flex:0 0 auto;min-width:132px;max-width:280px}
.cait-liblang:disabled{opacity:.65}
.cait-exportfmt{height:26px;padding:0 4px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);font-size:11px;flex:0 0 auto}
.cait-libwrite{display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-libwritelabel{font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-libscope{display:flex;align-items:center;gap:4px;padding:0 12px 8px;flex-wrap:wrap;flex:0 0 auto}
.cait-libtable-wrap{flex:1;min-height:0;overflow:auto;padding:0 12px}
.cait-libtable{width:100%;border-collapse:collapse;table-layout:fixed}
.cait-libtable th{position:sticky;top:0;z-index:1;padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);text-align:left;font-size:10px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-libtable td{padding:6px 8px;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 55%,transparent);font-size:11.5px;vertical-align:top;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-libtable tbody tr{cursor:pointer}
.cait-libtable tbody tr:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent)}
.cait-libtable tbody tr.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,transparent)}
.cait-libtable td.note,.cait-libtable td.lang,.cait-libtable td.ctx{color:var(--dsw-alias-label-secondary)}
.cait-libtable td.ctx{font-size:10.5px}  
.cait-libtable th:nth-child(1),.cait-libtable td:nth-child(1){width:30%}
.cait-libtable th:nth-child(2),.cait-libtable td:nth-child(2){width:28%}
.cait-libpage-bar{border-top:1px solid var(--dsw-alias-border-l1);padding:7px 12px}
.cait-libdetail-body{display:block;max-height:min(62vh,520px);overflow-y:auto}
.cait-libdetail-title{display:flex;align-items:center;justify-content:space-between;gap:8px;position:sticky;top:0;z-index:2;padding:2px 0 8px;font-size:10px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,var(--dsw-alias-bg-base))}
.cait-libdetail-close{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.cait-libdetail-close:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-libform{display:flex;flex-direction:column;gap:4px}
.cait-libform label{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-top:5px}
.cait-libinput{width:100%;min-height:28px;padding:6px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;outline:0;background:var(--dsw-alias-bg-base);font-size:11.5px;line-height:1.5;resize:vertical}
.cait-libinput:focus{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1))}
.cait-libcheck{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:11px;color:var(--dsw-alias-label-primary)}
.cait-libnote{margin:6px 0 0;font-size:10px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.cait-libform-actions{display:flex;align-items:center;gap:6px;position:sticky;bottom:0;margin:11px -12px -14px;padding:9px 12px 12px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,var(--dsw-alias-bg-base));border-top:1px solid var(--dsw-alias-border-l1)}
.cait-libform-actions .cait-btn{flex:1}
.cait-batchbtn-plain{border-style:dashed}
.cait-batchbtn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,var(--dsw-alias-border-l1))}
.cait-batchbtn-danger:hover:not(:disabled){border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.cait-alignpage{display:flex;flex-direction:column;gap:10px;flex:1;min-height:0;padding:12px 14px 14px;overflow:auto}
.cait-alignhead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.cait-alignhead h2{margin:0 0 3px;font-size:13.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-alignactions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cait-alignactions .cait-libinput{width:170px;min-height:28px;height:28px;flex:0 0 auto}
.cait-alignfiles{display:flex;gap:8px;flex-wrap:wrap}
.cait-alignfile{display:flex;align-items:center;gap:8px;padding:7px 9px;border:1px dashed var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);min-width:0;flex:1 1 300px}
.cait-alignlabel{font-size:10px;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);flex:0 0 auto}
.cait-alignname{font-size:11.5px;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.cait-alignname.empty{color:var(--dsw-alias-label-secondary)}
.cait-alignmeta{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;flex:0 0 auto}
.cait-alignstats{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-alignstats .cait-btn{margin-left:auto}
.cait-alignwarn{color:var(--dsw-alias-state-warn-primary,#d9a441)}
.cait-aligntable-wrap{flex:1;min-height:0;overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base)}
.cait-aligntable td{vertical-align:top;font-size:11.5px;line-height:1.55}
.cait-aligntable tr.included{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 4%,transparent)}
.cait-aligntable td:first-child{width:28px}
.cait-aligntable td:nth-child(4){width:74px}
.cait-aligntable td:nth-child(5){width:86px;white-space:nowrap}
.cait-confidence{display:inline-block;padding:1px 6px;border-radius:999px;font-size:10px;font-variant-numeric:tabular-nums;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.cait-confidence.high{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 45%,transparent);color:var(--dsw-alias-state-success-primary)}
.cait-confidence.low{border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d9a441) 45%,transparent);color:var(--dsw-alias-state-warn-primary,#d9a441)}
.cait-alignmissing{color:var(--dsw-alias-label-secondary)}
.cait-alignrow-actions{display:flex;gap:2px;justify-content:flex-end}
.cait-termpanel{border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);padding:9px 10px;max-height:46vh;display:flex;flex-direction:column;gap:7px}
.cait-termpanel-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cait-termpanel-head strong{font-size:12px;color:var(--dsw-alias-label-primary)}
.cait-termpanel-actions{margin-left:auto;display:flex;gap:6px}
.cait-termlist{overflow:auto;display:flex;flex-direction:column;gap:3px}
.cait-termrow{display:flex;align-items:center;gap:7px;padding:3px 4px;border-radius:6px;font-size:11.5px}
.cait-termrow.picked{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,transparent)}
.cait-termname{font-family:var(--cait-mono,ui-monospace,monospace);color:var(--dsw-alias-label-primary);min-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-termcount{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;flex:0 0 auto}
.cait-termtarget{flex:1;min-width:120px;min-height:24px;height:24px}
.cait-usage{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11.5px;font-variant-numeric:tabular-nums;white-space:nowrap}
.cait-usage:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-usage strong{font-weight:650;color:var(--dsw-alias-label-primary)}
.cait-usage em{font-style:normal;font-size:11px;color:var(--dsw-alias-label-secondary);padding-left:5px;margin-left:5px;border-left:1px solid var(--dsw-alias-border-l1)}
.cait-usage-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:2px 0 12px}
.cait-usage-cell{padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-usage-cell span{display:block;font-size:10.5px;line-height:1.4;color:var(--dsw-alias-label-secondary)}
.cait-usage-cell strong{display:block;margin-top:3px;font-size:15px;font-weight:650;line-height:1.3;font-variant-numeric:tabular-nums}
.cait-usage-rows{display:flex;flex-direction:column;gap:4px;max-height:180px;overflow:auto}
.cait-usage-row{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;background:var(--dsw-alias-bg-layer-1);font-size:11.5px;line-height:1.45;font-variant-numeric:tabular-nums}
.cait-usage-row span{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-usage-row em{flex:0 0 auto;font-style:normal;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-usage-empty{margin:0;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.cait-doc-back{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;height:26px;max-width:180px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11px}
.cait-doc-back:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-doc-back span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-projpage{display:flex;flex-direction:column;gap:10px;height:100%;min-height:0;overflow:auto;padding:14px 18px 22px}
.cait-proj-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.cait-proj-body{display:grid;grid-template-columns:minmax(180px,208px) minmax(0,1fr);gap:12px;align-items:start}
.cait-proj-list{display:flex;flex-direction:column;gap:8px;min-width:0}
.cait-proj-new{display:flex;flex-direction:column;gap:6px}
.cait-proj-items{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px;max-height:calc(100vh - 210px);overflow:auto}
.cait-proj-item{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;padding:6px 9px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary)}
.cait-proj-item:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-proj-item.is-active{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 40%,transparent);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,transparent)}
.cait-proj-item-title{display:flex;align-items:flex-start;gap:6px;min-width:0}
.cait-proj-item-name{font-size:11.5px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}
.cait-proj-tag{flex:0 0 auto;padding:1px 6px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);font-size:9.5px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.cait-proj-item-meta{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-proj-detail{display:flex;flex-direction:column;gap:12px;min-width:0}
.cait-proj-hero{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;padding:13px 15px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.cait-proj-hero-main{display:flex;flex-direction:column;gap:5px;min-width:0}
.cait-proj-meta{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.cait-proj-meta b{font-weight:600;margin-right:4px;opacity:.72}
.cait-proj-hero-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cait-panel{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.cait-panel-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.cait-panel-toggle{display:inline-flex;align-items:center;gap:7px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;text-align:left}
.cait-panel-toggle.is-static{cursor:default}
.cait-panel-caret{width:9px;font-size:10px;color:var(--dsw-alias-label-secondary)}
.cait-panel-title{font-size:14px;font-weight:650}
.cait-panel-count{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 6px;border-radius:999px;font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-3)}
.cait-panel-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cait-panel-body{display:flex;flex-direction:column;gap:8px}
.cait-panel-sub{margin:6px 0 0;font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.cait-menu{position:relative;display:inline-flex}
.cait-btn.is-mini.is-icon{width:24px;padding:0;justify-content:center}
.cait-menu-pop{width:184px;position:absolute;right:0;top:calc(100% + 4px);z-index:80;min-width:170px;padding:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 10px 26px rgba(0,0,0,.3)}
.cait-menu-item{display:flex;align-items:center;gap:7px;width:100%;padding:6px 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;text-align:left;cursor:pointer}
.cait-menu-item:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-menu-item.is-danger{color:var(--dsw-alias-state-error-primary)}
.cait-menu-group{padding:6px 8px 3px;color:var(--dsw-alias-label-tertiary);font-size:10px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.cait-menu-sep{height:1px;margin:4px 6px;background:var(--dsw-alias-border-l1)}
.cait-menu-item>span:last-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-menu-caret{font-size:9px;color:var(--dsw-alias-label-secondary)}
.cait-menu-dots{font-size:14px;line-height:1}
.cait-btn.is-mini{height:22px;padding:0 7px;font-size:11px;gap:4px}
.cait-table.cait-proj-table td{padding:7px 10px;font-size:12px}
.cait-table.cait-proj-table th{white-space:nowrap}
.cait-proj-namecell{vertical-align:middle;max-width:100%}
.cait-table.cait-proj-table td{vertical-align:middle}
.cait-proj-seq{width:34px;text-align:right;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}
.cait-proj-pick{width:34px;text-align:center}
.cait-proj-pick input{width:13px;height:13px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}
.cait-batchbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 8px;padding:5px 8px;border-radius:9px;border:1px solid var(--dsw-alias-line-strong);background:var(--dsw-alias-bg-layer-1)}
.cait-batchcount{margin-right:auto;font-size:11.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-home-undo{display:flex;align-items:center;gap:8px;margin:6px 0 0}
.cait-import-hint{display:flex;align-items:center;gap:6px;margin:0 0 8px;font-size:11px;color:#f0a04b}
.cait-import-hint .cait-minibtn{margin-left:auto}
.cait-proj-search{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:0 2px}
.cait-search-input{flex:1 1 auto;min-width:0;height:28px;padding:0 10px;border-radius:7px;border:1px solid var(--dsw-alias-line-strong);background:var(--dsw-alias-bg-layer-1);color:inherit;font-size:12px}
.cait-search-clear{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.cait-search-clear:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-seg-same{display:inline-flex;align-items:center;justify-content:center;min-width:15px;height:14px;padding:0 3px;border-radius:3px;background:rgba(240,160,75,.16);color:#f0a04b;font-size:9px;font-weight:700;line-height:1}
/* 1.2.56：插件内所有滚动区统一用主题色，深色底与白底都能看清（验收第 4 条）。 */
.cait-root,.cait-root *{scrollbar-width:thin;scrollbar-color:var(--dsw-alias-line-strong) transparent}
.cait-root ::-webkit-scrollbar{width:10px;height:10px}
.cait-root ::-webkit-scrollbar-track{background:transparent}
.cait-root ::-webkit-scrollbar-thumb{border-radius:6px;background:var(--dsw-alias-line-strong);border:2px solid transparent;background-clip:content-box}
.cait-root ::-webkit-scrollbar-thumb:hover{background:var(--dsw-alias-label-secondary);border:2px solid transparent;background-clip:content-box}
.cait-root ::-webkit-scrollbar-corner{background:transparent}
.cait-same-lang{color:#f0a04b;border-color:rgba(240,160,75,.5);background:rgba(240,160,75,.12)}
.cait-same-hint{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0;padding:6px 10px;border-radius:8px;background:rgba(240,160,75,.1);border:1px solid rgba(240,160,75,.35);font-size:12px;color:#f0c58b}
.cait-same-hint .cait-minibtn{margin-left:auto}
.cait-proj-rowactions{flex-wrap:wrap;row-gap:4px}
.cait-proj-table{width:100%;table-layout:fixed;border-collapse:collapse}
.cait-table.cait-proj-table th{font-size:12px;font-weight:600;letter-spacing:.01em;text-transform:none;text-align:left;padding:8px 10px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-bottom:1px solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l1))}
.cait-table.cait-proj-table td{text-align:left;border-bottom:1px solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l1))}
.cait-table.cait-proj-table th+th,.cait-table.cait-proj-table td+td{border-left:1px solid var(--dsw-alias-border-l1)}
.cait-table.cait-proj-table th:last-child,.cait-table.cait-proj-table td:last-child{border-right:none}
.cait-confirm{display:inline-flex;gap:6px;align-items:center}
.cait-btn.is-danger{color:var(--dsw-alias-label-error,#d9534f);border-color:color-mix(in srgb,var(--dsw-alias-label-error,#d9534f) 55%,transparent);background:color-mix(in srgb,var(--dsw-alias-label-error,#d9534f) 10%,transparent)}
.cait-btn.is-danger:hover{background:color-mix(in srgb,var(--dsw-alias-label-error,#d9534f) 20%,transparent);border-color:var(--dsw-alias-label-error,#d9534f)}
.cait-proj-title{font-size:17px;font-weight:650;line-height:1.3}
.cait-proj-docname{font-size:13px;font-weight:600;white-space:normal;word-break:break-word;text-align:left;max-width:100%}
.cait-format-tag{display:inline-flex;align-items:center;height:16px;margin-left:4px;padding:0 5px;border-radius:4px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-tertiary);font-size:9.5px;font-weight:600;letter-spacing:.02em;line-height:1;vertical-align:middle;white-space:nowrap}
.cait-name-dot{display:inline-block;width:6px;height:6px;margin-left:5px;border-radius:50%;background:#f0a04b;vertical-align:middle}

.cait-dupes{display:flex;flex-direction:column;gap:12px;max-height:360px;overflow:auto;margin-top:8px}
.cait-dupes-group{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:8px 10px}
.cait-dupes-name{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary);margin-bottom:6px}
.cait-dupes-row{display:flex;gap:10px;align-items:baseline;padding:3px 0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.cait-dupes-row span:first-child{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cait-proj-progress{display:flex;align-items:center;gap:8px;justify-content:center}
.cait-proj-progress .cait-proj-bar{width:90px}
.cait-proj-percent{min-width:32px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-proj-row{cursor:pointer}
.cait-proj-row:hover td{background:var(--dsw-alias-bg-layer-2)}
.cait-proj-detail .cait-formrow{flex-wrap:wrap}
.cait-proj-detail .cait-formrow .cait-field{flex:1 1 150px;margin-bottom:0}
.cait-proj-detail-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.cait-proj-title{display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:650}
.cait-proj-head-actions,.cait-proj-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cait-proj-tablewrap{overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:8px}
.cait-proj-tablewrap .cait-table{margin:0}
.cait-proj-table td{vertical-align:middle}
.cait-format-btn{gap:4px;min-width:52px;justify-content:center}
.cait-format-btn .cait-menu-caret{font-size:9px}
.cait-proj-bar{display:block;height:4px;width:110px;border-radius:3px;overflow:hidden;background:var(--dsw-alias-bg-layer-3);margin-bottom:2px}
.cait-proj-bar span{display:block;height:100%;background:var(--dsw-alias-brand-primary);transition:width .2s ease}
.cait-proj-rowactions{display:inline-flex;align-items:center;gap:4px}
.cait-proj-status{display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;font-size:10px;line-height:1.5;white-space:nowrap;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.cait-proj-status.is-done{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 35%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,transparent)}
.cait-proj-status.is-translated{color:var(--dsw-alias-state-business-primary,#4c8dff);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4c8dff) 35%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4c8dff) 10%,transparent)}
.cait-proj-status.is-incomplete{color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 35%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,transparent)}
.cait-table{width:100%;border-collapse:collapse;font-size:11px;line-height:1.45}
.cait-table th,.cait-table td{padding:5px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);text-align:left;white-space:nowrap}
.cait-table th{font-size:10px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1)}
.cait-table tbody tr:last-child td{border-bottom:0}
.cait-table tr.is-current td{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 4%,transparent)}
/* 表头保持不换行，正文单元格允许换行；必须写在 .cait-table td 之后才不被覆盖（1.2.42）。 */
.cait-table.cait-proj-table td{white-space:normal;word-break:break-word;text-align:left}
.cait-proj-table .cait-linkbtn{white-space:normal;text-align:left;word-break:break-word}
.cait-checks{display:flex;flex-wrap:wrap;gap:6px 14px}
.cait-check{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--dsw-alias-label-primary)}
.cait-proj-alldocs{display:flex;flex-direction:column;gap:8px;min-width:0}
.cait-proj-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cait-proj-toolbar .cait-input{max-width:260px;height:26px}
.cait-proj-movesel{height:24px;font-size:10.5px;max-width:130px}
.cait-report-pick{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.cait-proj-addmore{margin:4px 0 0}
.cait-proj-addmore summary{display:flex;align-items:center;gap:5px;cursor:pointer;font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary)}
.cait-check.is-disabled{opacity:.55}
.cait-pick-pair{font-style:normal;font-size:11.5px;opacity:.75}
.cait-pick-pair.is-warn{color:#f0a04b;opacity:1}
.cait-proj-picklist{display:flex;flex-direction:column;gap:4px;max-height:220px;overflow:auto;margin:8px 0}
.cait-section-title{margin:8px 0 2px;font-size:10px;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-check-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px;max-height:180px;overflow:auto}
.cait-check-list li{display:flex;align-items:center;gap:6px}
.cait-time-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px;max-height:150px;overflow:auto;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-time-list li{display:flex;align-items:center;gap:6px;justify-content:space-between}
.cait-field textarea.cait-input{height:auto;min-height:44px;resize:vertical}
.cait-proj-analysis{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-proj-dirty{font-size:10.5px;color:var(--dsw-alias-state-warn-primary)}
/* —— 欢迎页 —— */
button.cait-brand{background:none;border:0;padding:0;cursor:pointer;text-align:left;color:inherit;font:inherit}
button.cait-brand:hover .cait-brand-text strong{color:var(--dsw-alias-state-business-primary,#4c8dff)}
button.cait-brand.active .cait-brand-text strong{color:var(--dsw-alias-state-business-primary,#4c8dff)}
.cait-home{flex:1 1 auto;min-height:0;overflow:auto;padding:22px 26px 30px;display:flex;flex-direction:column;gap:14px;max-width:1080px;width:100%;margin:0 auto}
.cait-home-hero{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
.cait-home-herotext{display:flex;flex-direction:column;gap:4px;min-width:0}
.cait-home-title{margin:0;font-size:19px;font-weight:700}
.cait-home-sub{margin:0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.cait-home-stats{display:flex;gap:14px;margin-top:4px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-home-resume{display:inline-flex;align-items:center;gap:6px;max-width:340px;height:30px;padding:0 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:11.5px;font-weight:600;cursor:pointer}
.cait-home-resume span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-home-resume:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary,#4c8dff)}
.cait-home-resume:disabled{opacity:.55;cursor:default}
.cait-home-card{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);padding:14px 15px;display:flex;flex-direction:column;gap:9px}
.cait-home-cardhead{margin:0;font-size:12.5px;font-weight:600}
.cait-home-starthead{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between}
.cait-home-textarea{height:132px;resize:vertical;font-family:var(--cait-mono,ui-monospace,monospace);font-size:12px}
.cait-home-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:132px;border:1px dashed var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:inherit;font:inherit;cursor:pointer}
.cait-home-drop.is-over,.cait-home-drop:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary,#4c8dff);background:var(--dsw-alias-bg-layer-3)}
.cait-home-drop strong{font-size:12.5px;max-width:84%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-home-actions{justify-content:space-between;align-items:center;gap:10px}
.cait-home-extras{display:flex;align-items:center;gap:12px}
.cait-home-work{gap:6px}
.cait-home-workhead{display:flex;align-items:center;gap:8px}
.cait-home-workhead .cait-linkbtn{margin-left:auto}
.cait-home-count{font-size:10.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-home-worklist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:1px}
.cait-home-workrow{display:grid;grid-template-columns:52px minmax(0,1fr) 84px 96px 66px;align-items:center;gap:10px;width:100%;padding:7px 8px;border:0;border-radius:7px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.cait-home-workrow:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-home-kind{display:inline-flex;align-items:center;justify-content:center;height:19px;border-radius:5px;font-size:10px;font-weight:600}
.cait-home-kind.is-project{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 15%,transparent);color:var(--dsw-alias-brand-primary)}
.cait-home-kind.is-doc{background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4c8dff) 15%,transparent);color:var(--dsw-alias-state-business-primary,#4c8dff)}
.cait-home-workname{font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-home-bar{height:4px;border-radius:999px;background:var(--dsw-alias-bg-layer-3);overflow:hidden}
.cait-home-bar i{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary)}
.cait-home-workmeta{font-size:10.5px;color:var(--dsw-alias-label-secondary);text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-home-worktime{font-size:10px;color:var(--dsw-alias-label-secondary);text-align:right;white-space:nowrap}
.cait-field-sm{flex:0 1 108px}
.cait-proj-docactions{display:flex;gap:6px;margin:0 0 6px}
.cait-proj-row{cursor:pointer}
.cait-proj-row:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-proj-updated{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-lib-error{gap:8px;flex-direction:column;align-items:center}
/* —— 渲染出错时的兜底 —— */
.cait-crash{display:flex;flex-direction:column;gap:10px;padding:18px;height:100%;overflow:auto;font-size:12px}
.cait-crash-title{margin:0;font-size:14px;font-weight:700;color:var(--dsw-alias-state-error-primary)}
.cait-crash-hint{margin:0;color:var(--dsw-alias-label-secondary)}
.cait-crash-detail{margin:0;padding:10px;max-height:46vh;overflow:auto;font-family:var(--cait-mono,ui-monospace,monospace);font-size:10.5px;line-height:1.5;white-space:pre-wrap;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2)}
@media(max-width:1180px){.cait-main{grid-template-columns:minmax(0,1fr) 308px}.cait-body{grid-template-columns:218px minmax(0,1fr)}.cait-editor-col{padding:18px 20px 34px}.cait-actions .cait-btn-label{display:none}.cait-actions .cait-btn{padding:0 8px}.cait-libpage-body{grid-template-columns:196px minmax(0,1fr)}.cait-proj-body{grid-template-columns:180px minmax(0,1fr)}}
@media(max-width:940px){.cait-topbar{flex-wrap:wrap}.cait-body{grid-template-columns:190px minmax(0,1fr)}.cait-main{grid-template-columns:minmax(0,1fr)}.cait-cat{border-left:0;border-top:1px solid var(--dsw-alias-border-l1);max-height:43%;min-height:210px}.cait-features{grid-template-columns:1fr}.cait-docbar{display:flex;order:3;flex:1 1 100%;padding:7px 0 0;border-left:0;border-top:1px solid var(--dsw-alias-border-l1)}}
@media(max-width:700px){.cait-body{grid-template-columns:minmax(0,1fr)}.cait-rail{display:none}.cait-editor-col{padding:14px}.cait-topbar{padding:9px 10px}.cait-export-grid{grid-template-columns:1fr}.cait-home-workrow{grid-template-columns:52px minmax(0,1fr) 66px}.cait-home-bar,.cait-home-workmeta{display:none}}
/* AI 工作区：预翻译 / 重译 / 审校三张卡片 */
.cait-ai-col{display:flex;flex-direction:column;gap:10px;overflow-y:auto}
.cait-ai-card{padding:10px 11px}
.cait-ai-card:not(.is-open) > *:not(.cait-ai-title){display:none}
.cait-card-toggle{display:inline-flex;align-items:center;gap:6px;flex:1;min-width:0;margin:-5px -4px;padding:5px 4px;border:0;border-radius:6px;background:none;text-align:left;user-select:none;color:var(--dsw-alias-label-primary,#e8e8e8);font:inherit;cursor:pointer}
.cait-card-pill{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary,#e8e8e8);font-size:12.5px;font-weight:700;letter-spacing:.02em;text-transform:none;transition:background .15s ease,border-color .15s ease,box-shadow .15s ease,transform .15s ease}
.cait-card-toggle:hover .cait-card-pill{background:var(--dsw-alias-bg-layer-3);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#7aa2f7) 45%,var(--dsw-alias-border-l2))}
.cait-card-toggle:active .cait-card-pill{transform:translateY(1px)}
.cait-card-toggle:focus-visible{outline:none}
.cait-card-toggle:focus-visible .cait-card-pill{outline:2px solid var(--dsw-alias-brand-primary,#7aa2f7);outline-offset:1px}
.cait-caret{display:inline-block;font-size:9px;color:var(--dsw-alias-label-secondary,#9a9a9a);transition:transform .15s ease}
.cait-caret.is-open{transform:rotate(90deg)}
.cait-card-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-ai-grow{flex:1}
.cait-ai-tools{display:inline-flex;gap:6px;align-items:center}
.cait-ai-run{width:100%;justify-content:center;margin-top:8px}
.cait-ai-settings{display:flex;flex-direction:column;gap:12px;padding:10px 12px;overflow-y:auto}
.cait-ai-toggle{display:flex;align-items:center;gap:8px;font-size:12px;margin:5px 0}
.cait-ai-context{width:88px}
.cait-ai-foot{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.cait-review-result{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.cait-copy-btn{height:20px;min-width:20px;padding:0 4px}
/* —— 翻译预设对话框：归纳入口与冲突选择 —— */
.cait-preset-learn{display:flex;flex-direction:column;gap:8px;padding:10px 12px;margin-bottom:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.cait-learn-modes{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;align-self:flex-start;max-width:100%;box-sizing:border-box;padding:5px;border:1px solid var(--dsw-alias-border-l1);border-radius:26px;background:var(--dsw-alias-bg-base)}
.cait-learn-help-btn{margin-left:auto;height:24px;padding:0 8px;font-size:11.5px;gap:4px}
.cait-learn-help{padding:10px 12px;margin:2px 0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.7}
.cait-learn-help strong{display:block;margin-bottom:4px;color:var(--dsw-alias-label-primary);font-size:12px}
.cait-learn-help p{margin:0 0 5px}
.cait-learn-help .cait-btn{margin-top:2px}
.cait-learn-title{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-learn-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.cait-learn-actions .cait-learn-go{margin-left:auto}
.cait-learn-hint{margin:0;line-height:1.45}
.cait-learn-lists{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cait-learn-lists:has(.cait-learn-side:only-child){grid-template-columns:1fr}
.cait-learn-side{display:flex;flex-direction:column;gap:6px;min-width:0;padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.cait-learn-side-label{font-size:11px;font-weight:700;letter-spacing:.02em;color:var(--dsw-alias-label-tertiary)}
.cait-learn-files{display:flex;flex-direction:column;gap:4px;min-width:0}
.cait-learn-file{display:flex;align-items:center;gap:6px;min-width:0;padding:3px 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-2)}
.cait-learn-file-name{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.cait-learn-file-x{border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:1;cursor:pointer;padding:0 2px}
.cait-learn-file-x:hover{color:var(--dsw-alias-state-error-primary)}
.cait-learn-merge{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cait-learn-side .cait-learn-btn{align-self:flex-start}
.cait-chipbtn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);border-radius:18px;padding:5px 12px;font-size:11.5px;font-weight:500;line-height:1.3;cursor:pointer;transition:background .15s ease,color .15s ease,border-color .15s ease,box-shadow .15s ease}
.cait-chipbtn:hover:not(:disabled){border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,var(--dsw-alias-border-l2));color:var(--dsw-alias-label-primary)}
.cait-chipbtn.is-active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 62%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary) 32%,transparent);color:var(--dsw-alias-brand-primary);font-weight:600}
.cait-chipbtn:disabled{opacity:.55;cursor:not-allowed}
.cait-learn-modes .cait-chipbtn{border-radius:20px}
.cait-preset-conflicts{display:flex;flex-direction:column;gap:6px;padding:10px 12px;margin-bottom:10px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,var(--dsw-alias-border-l1));border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,transparent)}
.cait-conflict-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cait-conflict-label{min-width:72px;font-weight:600;font-size:11.5px}
.cait-preset-summary{display:flex;flex-direction:column;gap:4px}
.cait-preset-line{font-size:12px;color:var(--dsw-alias-label-secondary)}
.cait-preset-line b{color:var(--dsw-alias-label-primary);font-weight:600;margin-right:4px}
.cait-preset-meta{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.cait-preset-loading{display:flex;flex-direction:column;align-items:center;gap:10px;padding:36px 0 40px}
.cait-conflict-diff{display:flex;flex-direction:column;gap:8px;margin:10px 0 4px;max-height:280px;overflow-y:auto}
.cait-conflict-warn{margin:8px 0 0;padding:8px 10px;border-radius:7px;border:1px solid color-mix(in oklab, var(--dsw-alias-state-error-primary) 34%, transparent);background:color-mix(in oklab, var(--dsw-alias-state-error-primary) 10%, transparent);color:var(--dsw-alias-label-primary);font-size:11.5px;line-height:1.5}
.cait-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in oklab, var(--dsw-alias-state-error-primary) 45%, transparent)}
.cait-btn-danger:hover{background:color-mix(in oklab, var(--dsw-alias-state-error-primary) 14%, transparent);border-color:color-mix(in oklab, var(--dsw-alias-state-error-primary) 60%, transparent)}
.cait-conflict-diffrow{display:grid;grid-template-columns:82px minmax(0,1fr) 18px minmax(0,1fr);gap:8px;align-items:start;font-size:12px}
.cait-conflict-field{color:var(--dsw-alias-label-secondary)}
.cait-conflict-before{color:var(--dsw-alias-label-tertiary);text-decoration:line-through}
.cait-conflict-after{color:var(--dsw-alias-label-primary)}
.cait-conflict-before,.cait-conflict-after{overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
.cait-conflict-arrow{color:var(--dsw-alias-label-tertiary);text-align:center}


.cait-preset-filegroup { display: flex; gap: 8px; flex-wrap: wrap; margin-right: auto; }
.cait-preset-imported { display: flex; flex-direction: column; gap: 2px; margin: 8px 0 2px; }

/* AI 控制台：一个弹窗、两个作用域。表单紧凑，避免在 720px 高的宿主里滚动。 */
.cait-ai-console{display:flex;flex-direction:column;gap:14px}
.cait-ai-tabs{display:flex;gap:6px;flex-wrap:wrap}
.cait-ai-banner{margin:0;font-size:11.5px;line-height:1.6;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:8px 10px}
.cait-ai-section{display:flex;flex-direction:column;gap:8px}
.cait-ai-section-head{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.cait-ai-section-head strong{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-ai-section-head span{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.cait-ai-row{display:grid;grid-template-columns:74px minmax(0,1fr) minmax(0,1fr) 78px auto;gap:8px;align-items:center}
.cait-ai-row.is-locked .cait-ai-label{color:var(--dsw-alias-label-tertiary)}
.cait-ai-row.is-locked .cait-input:disabled{opacity:.55;cursor:not-allowed}
.cait-ai-chip{grid-column:5;justify-self:start;font-size:10.5px;line-height:1;padding:5px 8px;border-radius:999px;border:1px solid var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-label);background:var(--dsw-alias-bg-layer-2);white-space:nowrap}
.cait-ai-context-row{grid-template-columns:74px 64px auto 64px auto}
.cait-ai-label{font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-ai-hint{font-size:11px;color:var(--dsw-alias-label-tertiary);margin:0}
.cait-ai-temp{text-align:center}
.cait-ai-num{width:100%;text-align:center}
.cait-ai-checks{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.cait-ai-check{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--dsw-alias-label-secondary);cursor:pointer}
.cait-ai-loading{display:flex;flex-direction:column;align-items:center;gap:10px;padding:36px 0 40px;color:var(--dsw-alias-label-secondary);font-size:12px}
.cait-ai-error{font-size:11.5px;color:var(--dsw-alias-state-error-primary);margin:0}
.cait-ai-preview{display:flex;flex-direction:column;gap:6px}
.cait-ai-preview-meta{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.cait-ai-preview pre{margin:0;max-height:220px;overflow:auto;padding:10px 12px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);font-size:11.5px;line-height:1.6;white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary)}

/* 指令条左侧的方框标签，与工具条里的其它方框同高同色。 */
.cait-ai-bar-chip{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);font-size:10.5px;font-weight:600;letter-spacing:.02em;color:var(--dsw-alias-label-primary);white-space:nowrap}
.cait-ai-foot{display:flex;align-items:center;gap:8px;margin-top:10px}
.cait-ai-foot-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;justify-content:flex-end}
.cait-ai-foot-spacer{flex:1}
.cait-ai-foot-hint{margin:10px 0 0;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-ai-help{display:flex;flex-direction:column;gap:10px;padding:4px 2px 12px}
.cait-ai-help p{margin:0;font-size:12.5px;line-height:1.65;color:var(--dsw-alias-label-secondary)}
.cait-modal-actions.is-wrap{flex-wrap:wrap;gap:8px}

.cait-exit{color:var(--dsw-alias-label-secondary)}
.cait-exit:hover{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,var(--dsw-alias-border-l1))}

/* 品牌名在句子里单独成节点，字重与颜色和正文区分开。 */
.cait-brand-inline{font-weight:650;letter-spacing:.02em;color:var(--dsw-alias-label-primary)}
/* AI 助理顶部：先说明这次对话围绕哪一句，避免“我读的是第几段”这类误解。 */
.cait-ai-segctx{display:flex;flex-direction:column;gap:4px;margin:0 0 10px;padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2)}
.cait-ai-segctx-head{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.cait-ai-segctx-src{margin:0;font-size:12.5px;line-height:1.55;color:var(--dsw-alias-label-primary);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.cait-ai-segctx-target{margin:0;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cait-ai-segctx-label{margin-right:6px;color:var(--dsw-alias-label-tertiary)}

.cait-tipwrap { position: relative; display: inline-flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.cait-tipbtn {
  display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 9px;
  border-radius: 12px; font-size: 11px; font-weight: 700; cursor: pointer;
  color: color-mix(in oklab, var(--dsw-alias-state-warn-primary) 88%, var(--dsw-alias-label-primary));
  border: 1px solid color-mix(in oklab, var(--dsw-alias-state-warn-primary) 52%, transparent);
  background: color-mix(in oklab, var(--dsw-alias-state-warn-primary) 12%, transparent);
}
.cait-tipbtn:hover, .cait-tipbtn.is-open {
  background: color-mix(in oklab, var(--dsw-alias-state-warn-primary) 20%, transparent);
  border-color: color-mix(in oklab, var(--dsw-alias-state-warn-primary) 70%, transparent);
}
.cait-tipbody {
  max-width: 300px; padding: 9px 11px; border-radius: 9px; font-size: 11.5px; line-height: 1.55;
  color: var(--dsw-alias-label-primary);
  border: 1px solid color-mix(in oklab, var(--dsw-alias-state-warn-primary) 34%, transparent);
  background: var(--dsw-alias-bg-layer-2, #1e1e1e);
  white-space: pre-line;
}
.cait-tipbody p { margin: 0; color: var(--dsw-alias-label-secondary); }
.cait-ai-bar-chip {
  color: color-mix(in oklab, var(--dsw-alias-state-error-primary) 82%, white);
  border-color: color-mix(in oklab, var(--dsw-alias-state-error-primary) 50%, transparent);
  background: color-mix(in oklab, var(--dsw-alias-state-error-primary) 14%, transparent);
}
.cait-ai-bar-open {
  color: color-mix(in oklab, var(--dsw-alias-state-error-primary) 82%, white);
  border-color: color-mix(in oklab, var(--dsw-alias-state-error-primary) 46%, transparent);
}
.cait-ai-bar-open:hover {
  background: color-mix(in oklab, var(--dsw-alias-state-error-primary) 16%, transparent);
  border-color: color-mix(in oklab, var(--dsw-alias-state-error-primary) 66%, transparent);
}
.cait-modal.is-ai .cait-modal-head h3::before {
  content: ''; display: inline-block; width: 8px; height: 8px; margin-right: 7px;
  border-radius: 50%; vertical-align: 1px;
  background: var(--dsw-alias-state-error-primary);
}


.cait-toast-action {
  margin-left: 6px;
  padding: 2px 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.cait-toast-action:hover { background: var(--dsw-alias-bg-layer-3); }
.cait-backfill p { margin: 0 0 12px; line-height: 1.7; }

.cait-preset-fold {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin: 4px 0 8px;
  padding: 7px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.cait-preset-fold-meta { margin-left: auto; font-weight: 400; font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.cait-field-card{display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;margin:0 0 8px;overflow:hidden;background:var(--dsw-alias-bg-layer-2)}
.cait-field-head{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;background:transparent;border:0;text-align:left;cursor:pointer;color:var(--dsw-alias-label-primary);font-size:12.5px;font-weight:700}
.cait-field-head:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-field-title{white-space:nowrap}
.cait-field-summary{margin-left:auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:500;color:var(--dsw-alias-label-tertiary)}
.cait-field-body{padding:0 10px 10px}
.cait-formgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 10px;margin:10px 0}
.cait-field-check{display:flex;align-items:center;gap:8px;margin:6px 0 2px}
.cait-field-check input{width:14px;height:14px;accent-color:var(--cait-primary,#5b8cff)}
.cait-input-static{display:flex;align-items:center;height:30px;font-size:12px;opacity:.85}
.cait-quote-summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}
.cait-quote-summary > span:first-child{margin-right:auto;font-weight:600}
.cait-quote-pick{display:grid;gap:4px;max-height:220px;overflow:auto;margin:6px 0 10px}
.cait-quote-pickrow{display:flex;align-items:center;gap:8px;font-size:12px}
.cait-quote-pickname{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-quote-pickwords{flex:0 0 auto;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}
.cait-quote-result{margin-top:10px}
.cait-quote-head{margin-bottom:4px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.cait-quote-rows{display:grid;gap:2px}
.cait-quote-row{display:grid;grid-template-columns:minmax(0,1fr) auto 118px;gap:10px;align-items:center;padding:4px 0;border-bottom:1px dashed var(--dsw-alias-border-l1);font-size:12px}
.cait-quote-rowname{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-quote-rowcount{white-space:nowrap;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-quote-rowsub{text-align:right;white-space:nowrap;font-weight:600;font-variant-numeric:tabular-nums}
.cait-quote-total{display:flex;justify-content:flex-end;margin-top:8px;font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}
.cait-field-body .cait-textarea{min-height:64px;max-height:180px;overflow:auto;padding:8px 10px;border-radius:8px;font-size:12px;line-height:1.65;resize:vertical}
.cait-preset-conflict-head{display:flex;align-items:flex-start;gap:10px;margin-bottom:2px}
.cait-preset-conflict-head .cait-mt-hint{flex:1 1 auto;margin:0}
.cait-preset-diff-all{flex:none;padding:3px 9px;font-size:11px}
.cait-preset-diff-btn{color:var(--dsw-alias-brand-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 42%,var(--dsw-alias-border-l2))}
.cait-overlay.is-nested{z-index:60}
.cait-preset-diff-modal .cait-modal-body{display:flex;flex-direction:column;gap:12px}
.cait-preset-diff-group{display:flex;flex-direction:column;gap:6px}
.cait-preset-diff-group-title{font-size:12px;font-weight:700;color:var(--dsw-alias-label-primary)}
.cait-preset-diff-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cait-preset-diff-pane-wrap{display:flex;flex-direction:column;gap:4px;min-width:0}
.cait-preset-diff-pane-title{font-size:11px;font-weight:600;color:var(--dsw-alias-label-tertiary)}
.cait-preset-diff-pane{max-height:150px;overflow:auto;white-space:pre-wrap;word-break:break-word;padding:8px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2);font-size:12px;line-height:1.65}
.cait-preset-diff-list{display:flex;flex-direction:column;gap:4px;max-height:210px;overflow:auto}
.cait-preset-diff-item{display:flex;align-items:flex-start;gap:8px;padding:5px 8px;border-radius:7px;font-size:11.5px;line-height:1.6}
.cait-preset-diff-item.is-before{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent)}
.cait-preset-diff-item.is-after{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,transparent)}
.cait-preset-diff-tag{flex:none;font-size:10.5px;font-weight:700;color:var(--dsw-alias-label-tertiary)}
.cait-preset-diff-text{min-width:0;word-break:break-word}
.cait-preset-diff-same{font-size:12px;color:var(--dsw-alias-label-tertiary)}
.cait-preset-clear { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
.cait-preset-clear .cait-clear-warn { color: var(--dsw-alias-state-error-primary); font-size: 11.5px; }

.cait-preset-learn.is-collapsed > *:not(.cait-learn-title) {
  display: none;
}
.cait-learn-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-weight: 650;
  cursor: pointer;
}
.cait-learn-toggle:hover {
  color: var(--dsw-alias-brand-primary);
}

.cait-inbox-intro {
  margin-top: 8px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-state-warn-primary);
  border-radius: 10px;
  background: color-mix(in oklab, var(--dsw-alias-state-warn-primary) 8%, transparent);
  font-size: 12px;
  line-height: 1.6;
}
.cait-inbox-intro p { margin: 0; }
.cait-inbox-can { margin-top: 4px !important; color: var(--dsw-alias-label-primary); }
.cait-inbox-cannot { color: var(--dsw-alias-label-secondary); }
`;
var CSS_SCALED = scaleCssLengths(CSS, CAIT_UNIT_VAR);

// client/components/brand.js
function withBrand(t, text) {
  const brand = t("app.title");
  const parts = String(text ?? "").split("{brand}");
  const nodes = [];
  parts.forEach((part, index) => {
    if (part) nodes.push(part);
    if (index < parts.length - 1) {
      nodes.push(h("strong", { key: `brand-${index}`, className: "cait-brand-inline" }, brand));
    }
  });
  return nodes;
}

// client/rpc.js
var API = "/cait/api/rpc";
var ClientError = class extends Error {
  constructor(message, code, vars) {
    super(message);
    this.name = "ClientError";
    this.code = code;
    this.vars = vars;
  }
};
var RpcError = class extends ClientError {
  constructor(message, code, vars) {
    super(message, code, vars);
    this.name = "RpcError";
  }
};
async function rpc(method, params = {}) {
  let response;
  try {
    response = await fetch(API, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method, params })
    });
  } catch (error) {
    throw new RpcError(`Cannot reach the AI Translation service: ${error?.message ?? error}`, "NETWORK");
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok || !payload?.ok) {
    const message = payload?.error?.message || `The AI Translation service returned HTTP ${response.status}`;
    throw new RpcError(message, payload?.error?.code || "HTTP", { status: response.status, ...payload?.error?.vars || {} });
  }
  return payload.data;
}
function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
function filePayload(file) {
  const extension = (file.name.match(/\.([a-z0-9]+)$/i)?.[1] || "").toLowerCase();
  if (extension === "docx" || extension === "xlsx" || extension === "pptx" || extension === "epub" || extension === "doc" || extension === "docm" || extension === "xls" || extension === "xlsm" || extension === "ppt") {
    return file.arrayBuffer().then((buffer) => {
      const bytes = new Uint8Array(buffer);
      let binary = "";
      const chunk = 32768;
      for (let offset = 0; offset < bytes.length; offset += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + chunk));
      }
      return { name: file.name, base64: btoa(binary) };
    });
  }
  return file.text().then((text) => ({ name: file.name, text }));
}
function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime || "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "cait-export";
  link.target = "_blank";
  link.rel = "noopener";
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4e3);
  }
}
function decodeBase64(value) {
  const binary = atob(String(value ?? ""));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}
async function copyText(value) {
  if (!navigator.clipboard?.writeText) {
    throw new ClientError("Clipboard is not available in this environment.", "CLIPBOARD");
  }
  await navigator.clipboard.writeText(value);
}

// client/components/base.js
function Spinner() {
  return h("span", { className: "cait-spinner", "aria-hidden": true });
}
function scaledLength(value) {
  return `calc(${value}px * var(${CAIT_UNIT_VAR}, 1))`;
}
function Icon({ name, size = 16 }) {
  const paths = {
    plus: ["M8 3v10", "M3 8h10"],
    upload: ["M8 11V2", "M5 5l3-3 3 3", "M2 12v1.5a.5.5 0 0 0 .5.5h11a.5.5 0 0 0 .5-.5V12"],
    download: ["M8 2v9", "M5 8l3 3 3-3", "M2 12v1.5a.5.5 0 0 0 .5.5h11a.5.5 0 0 0 .5-.5V12"],
    settings: ["M2 4h12", "M2 8h12", "M2 12h12", "M5 2.5v3", "M11 6.5v3", "M7 10.5v3"],
    sliders: ["M2 5h12", "M2 11h12", "M6 3v4", "M10 9v4"],
    chevronRight: ["M6 3l5 5-5 5"],
    chevronLeft: ["M10 3L5 8l5 5"],
    chevronDown: ["M3 6l5 5 5-5"],
    search: ["M7.2 12.4a5.2 5.2 0 1 0 0-10.4 5.2 5.2 0 0 0 0 10.4Z", "M10.9 10.9L14 14"],
    sparkles: [
      "M8 2l1.3 3.7L13 7l-3.7 1.3L8 12l-1.3-3.7L3 7l3.7-1.3L8 2Z",
      "M13 12l.6 1.4L15 14l-1.4.6L13 16l-.6-1.4L11 14l1.4-.6L13 12Z"
    ],
    book: [
      "M2 3.5A1.5 1.5 0 0 1 3.5 2H7v12H3.5A1.5 1.5 0 0 1 2 12.5v-9Z",
      "M14 3.5A1.5 1.5 0 0 0 12.5 2H9v12h3.5a1.5 1.5 0 0 0 1.5-1.5v-9Z"
    ],
    database: [
      "M8 2c3.3 0 5.5.9 5.5 2s-2.2 2-5.5 2-5.5-.9-5.5-2S4.7 2 8 2Z",
      "M2.5 4v8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2V4",
      "M2.5 8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2"
    ],
    close: ["M3 3l10 10", "M13 3L3 13"],
    trash: ["M3 4h10", "M6 4V2.5h4V4", "M5 4l.6 9.5h4.8L11 4"],
    copy: ["M5.5 5.5h7v8h-7z", "M3.5 3.5h7v2"],
    file: ["M4 1.5h5L13 5v9.5H4z", "M9 1.5V5h4"],
    refresh: ["M13 8a5 5 0 1 1-1.5-3.6", "M13 2v3h-3"],
    arrowUp: ["M8 13V3", "M4 7l4-4 4 4"],
    arrowDown: ["M8 3v10", "M4 9l4 4 4-4"],
    arrowRight: ["M2 8h11", "M9 4l4 4-4 4"],
    arrowLeft: ["M14 8H3", "M7 4L3 8l4 4"],
    swap: ["M3 4h8", "M8.5 1.8L11 4l-2.5 2.2", "M13 12H5", "M7.5 9.8L5 12l2.5 2.2"],
    arrowUp: ["M8 13V3", "M4 7l4-4 4 4"],
    arrowDown: ["M8 3v10", "M4 9l4 4 4-4"],
    play: ["M4 2l9 6-9 6z"],
    globe: [
      "M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12Z",
      "M2.5 8h11",
      "M8 2c2 2 2 10 0 12",
      "M8 2c-2 2-2 10 0 12"
    ],
    alert: ["M8 2L14 13H2L8 2Z", "M8 6v3.5", "M8 11.5v.2"],
    save: ["M3 2h8l2 2v10H3z", "M5 2v4h6V2", "M5 14v-4h6v4"],
    pencil: ["M11 2.5l2.5 2.5-8 8L2 14l1-3.5 8-8Z", "M9.5 4l2.5 2.5"],
    languages: [
      "M2 4h7",
      "M5.5 4v2c0 2-1.5 4-3.5 5",
      "M4 8c0 1.5 2 3 4.5 3.5",
      "M9 13l3-7 3 7",
      "M10 11h4"
    ],
    check: ["M3 8.5l3.2 3.2L13 4.3"],
    align: ["M2 5h8", "M2 11h5", "M12 3v10", "M10 11l2 2 2-2"],
    folder: ["M2 4h4l1.5 2H14v6.5H2z"],
    chart: ["M3 13V8", "M8 13V3", "M13 13V6", "M2 14h12"],
    message: ["M2 3h12v8H8l-3 3v-3H2z"],
    lock: ["M4 7h8v6H4z", "M6 7V5a2 2 0 0 1 4 0v2"],
    unlock: ["M4 7h8v6H4z", "M6 7V5a2 2 0 0 1 3.8-1"]
  };
  const shape = paths[name] || paths.file;
  return h(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 16 16",
      fill: "none",
      style: { width: scaledLength(size), height: scaledLength(size), flex: "0 0 auto" },
      stroke: "currentColor",
      strokeWidth: 1.6,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true,
      focusable: false
    },
    shape.map(
      (d, index) => h("path", {
        key: index,
        d,
        ...name === "play" ? { fill: "currentColor", stroke: "none" } : {}
      })
    )
  );
}
function CaitMark({ size = 16 }) {
  return h(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 32 32",
      fill: "none",
      style: { width: scaledLength(size), height: scaledLength(size), flex: "0 0 auto" },
      "aria-hidden": true,
      focusable: false
    },
    h("path", {
      d: "M7.2 3.8H15.6L19.6 7.8V22.2C19.6 23.97 18.17 25.4 16.4 25.4H7.2C5.43 25.4 4 23.97 4 22.2V7C4 5.23 5.43 3.8 7.2 3.8Z",
      fill: "var(--dsw-alias-bg-base, #ffffff)",
      stroke: "currentColor",
      strokeWidth: 2.1,
      strokeLinejoin: "round"
    }),
    h("path", {
      d: "M15.6 3.8V7.8H19.6",
      stroke: "currentColor",
      strokeWidth: 2.1,
      strokeLinejoin: "round"
    }),
    h("path", {
      d: "M7.8 12H15.4",
      stroke: "currentColor",
      strokeWidth: 2.1,
      strokeLinecap: "round"
    }),
    h("path", {
      d: "M9 17H14.2",
      stroke: "currentColor",
      strokeWidth: 2.1,
      strokeLinecap: "round",
      opacity: 0.6
    }),
    h("path", {
      d: "M25.4 16.8C25.75 20.1 27.7 21.85 30.8 22.2C27.7 22.55 25.75 24.3 25.4 27.6C25.05 24.3 23.1 22.55 20 22.2C23.1 21.85 25.05 20.1 25.4 16.8Z",
      fill: "var(--dsw-alias-brand-primary, currentColor)"
    })
  );
}
function highlightSource(text, hits) {
  const terms = [...new Set((hits || []).map((hit) => hit.term).filter(Boolean))].sort(
    (a, b) => b.length - a.length
  );
  if (!terms.length) return text;
  const pattern = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
  return String(text).split(pattern).map((part, index) => {
    const hit = (hits || []).find(
      (item) => item.term.toLowerCase() === String(part).toLowerCase()
    );
    if (!hit) return part;
    return h("mark", { key: `m${index}`, title: `${hit.term} → ${hit.target}` }, part);
  });
}
function Modal({ title, children, onClose, wide, tone }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return h(
    "div",
    {
      className: "cait-overlay",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose();
      }
    },
    h(
      "div",
      {
        className: `cait-modal${wide ? " cait-modal-wide" : ""}${tone ? ` is-${tone}` : ""}`,
        role: "dialog",
        "aria-modal": "true",
        "aria-label": title
      },
      h(
        "div",
        { className: "cait-modal-head" },
        h("h3", null, title),
        h(
          "button",
          { className: "cait-iconbtn", onClick: onClose, "aria-label": "Close" },
          h(Icon, { name: "close", size: 14 })
        )
      ),
      h("div", { className: "cait-modal-body" }, children)
    )
  );
}
function Toast({ toast }) {
  const icon = toast.kind === "error" ? "alert" : toast.kind === "info" ? "sparkles" : "check";
  return h(
    "div",
    { className: `cait-toast cait-toast-${toast.kind || "success"}`, role: "status" },
    h(Icon, { name: icon, size: 14 }),
    h("span", null, toast.message),
    toast.action ? h(
      "button",
      {
        type: "button",
        className: "cait-toast-action",
        onClick: () => toast.action.onClick()
      },
      toast.action.label
    ) : null
  );
}

// client/components/language-field.js
var BUILTIN_LANGUAGE_CODES = [
  "en",
  "en-US",
  "en-GB",
  "zh-CN",
  "zh-TW",
  "pt",
  "pt-BR",
  "pt-PT",
  "es",
  "es-ES",
  "es-419",
  "fr",
  "fr-FR",
  "fr-CA",
  "ja",
  "ko",
  "de",
  "ru",
  "ar",
  "it"
];
var CUSTOM = "__custom__";
var BASE_CODES_WITH_VARIANTS = new Set(
  BUILTIN_LANGUAGE_CODES.filter(
    (code) => BUILTIN_LANGUAGE_CODES.some((other) => other !== code && other.startsWith(code + "-"))
  )
);
function visibleLanguageCodes(current = "") {
  const value = String(current || "");
  const list = BUILTIN_LANGUAGE_CODES.filter((code) => !BASE_CODES_WITH_VARIANTS.has(code));
  if (value && BASE_CODES_WITH_VARIANTS.has(value) && !list.includes(value)) list.unshift(value);
  return list;
}
var displayNames = null;
function uiLocale() {
  if (typeof document !== "undefined" && document.documentElement?.lang) {
    return document.documentElement.lang;
  }
  if (typeof navigator !== "undefined" && navigator.language) return navigator.language;
  return "en";
}
function languageNames() {
  if (displayNames) return displayNames;
  try {
    displayNames = new Intl.DisplayNames([uiLocale()], { type: "language", fallback: "code" });
  } catch {
    displayNames = null;
  }
  return displayNames;
}
var ZH_VARIANT_NAMES = {
  "zh-cn": "简体中文",
  "zh-hans": "简体中文",
  "zh-sg": "简体中文",
  "zh-tw": "繁體中文（台灣）",
  "zh-hk": "繁體中文（香港）",
  "zh-hant": "繁體中文"
};
function languageLabel(code, t) {
  const value = String(code || "");
  if (!value) return "";
  if (uiLocale().toLowerCase().startsWith("zh")) {
    const fixed = ZH_VARIANT_NAMES[value.toLowerCase()];
    if (fixed) return fixed;
  }
  const api = languageNames();
  if (api) {
    try {
      const name = api.of(value);
      if (name && name !== value) return name;
    } catch {
    }
  }
  return t ? t("lang.unknown", { code: value }) : value;
}
function isBuiltin(code) {
  return BUILTIN_LANGUAGE_CODES.includes(code);
}
function LanguageField({ t, value, onChange, disabled = false, id }) {
  const [custom, setCustom] = useState(() => Boolean(value) && !isBuiltin(value));
  const [draft, setDraft] = useState(() => isBuiltin(value) ? "" : String(value || ""));
  useEffect(() => {
    const builtin = isBuiltin(value);
    setCustom(!builtin && Boolean(value));
    setDraft(builtin ? "" : String(value || ""));
  }, [value]);
  const selectValue = custom ? CUSTOM : value || "";
  return h(
    "span",
    { className: "cait-langfield" },
    h(
      "select",
      {
        id,
        className: "cait-input cait-langfield-select",
        value: selectValue,
        disabled,
        onChange: (event) => {
          const next = event.target.value;
          if (next === CUSTOM) {
            setCustom(true);
            setDraft("");
            onChange("");
            return;
          }
          setCustom(false);
          setDraft("");
          onChange(next);
        }
      },
      visibleLanguageCodes(value).map(
        (code) => h(
          "option",
          { key: code, value: code },
          `${languageLabel(code, t)} · ${code}`
        )
      ),
      custom && value && !isBuiltin(value) ? h("option", { key: "__current", value }, `${value} · ${t("lang.custom")}`) : null,
      h("option", { key: CUSTOM, value: CUSTOM }, t("lang.custom"))
    ),
    custom ? h("input", {
      className: "cait-input cait-langfield-code",
      value: draft,
      disabled,
      placeholder: t("lang.customPlaceholder"),
      spellCheck: false,
      onChange: (event) => {
        const next = event.target.value.trim();
        setDraft(next);
        onChange(next);
      }
    }) : null
  );
}
function SwapLanguages({ t, disabled, onSwap }) {
  return h(
    "button",
    {
      type: "button",
      className: "cait-btn cait-btn-ghost cait-langswap",
      title: t("lang.swap"),
      "aria-label": t("lang.swap"),
      disabled,
      onClick: onSwap
    },
    h(Icon, { name: "swap", size: 13 })
  );
}

// client/components/forms.js
var MAX_IMPORT_FILES = 20;
var MAX_FILE_BYTES = 28 * 1024 * 1024;
function filterImportFiles(list) {
  const incoming = Array.from(list || []).filter((entry2) => entry2 && entry2.name);
  const ok = [];
  const skipped = [];
  for (const entry2 of incoming) {
    if (entry2.size > MAX_FILE_BYTES) skipped.push(entry2.name);
    else if (ok.length >= MAX_IMPORT_FILES) skipped.push(entry2.name);
    else ok.push(entry2);
  }
  return { ok, skipped };
}
function FileDropField({ t, files, skipped = [], onPick, disabled = false }) {
  const inputRef = useRef(null);
  return h(
    "div",
    { className: "cait-dropzone" },
    h(
      "label",
      {
        className: `cait-drop${disabled ? " is-disabled" : ""}`,
        onDragOver: (event) => event.preventDefault(),
        onDrop: (event) => {
          event.preventDefault();
          if (!disabled) onPick(event.dataTransfer?.files);
        }
      },
      h("input", {
        ref: inputRef,
        type: "file",
        multiple: true,
        accept: ".txt,.md,.markdown,.tmx,.docx,.epub,.csv,.srt,.vtt,.po,.pot,.xliff,.xlf,.sdlxliff,.html,.htm,.mhtml,.mht,.json,.rtf,.xlsx,.pptx,.doc,.xls,.ppt,.strings,.stringsdict,.resx,.arb,.yaml,.yml,.properties",
        hidden: true,
        disabled,
        onChange: (event) => {
          onPick(event.target.files);
          event.target.value = "";
        }
      }),
      h(Icon, { name: files.length ? "file" : "upload", size: 22 }),
      h(
        "strong",
        null,
        files.length > 1 ? t("modal.import.pickedMany", { count: files.length }) : files.length === 1 ? files[0].name : t("empty.drop")
      ),
      h(
        "span",
        null,
        files.length > 1 ? files.map((entry2) => entry2.name).slice(0, 3).join(" · ") : files.length === 1 ? formatBytes(files[0].size) : t("modal.new.dropHint")
      )
    ),
    h("p", { className: "cait-modal-hint" }, t("modal.import.limits")),
    skipped.length ? h(
      "p",
      { className: "cait-modal-hint is-warn" },
      t("modal.import.skipped", {
        count: skipped.length,
        names: skipped.slice(0, 3).join(" · ")
      })
    ) : null
  );
}
function ImportProgress({ t, progress, onCancel }) {
  const total = Math.max(1, progress.total || 1);
  const percent = Math.max(0, Math.min(100, Math.round(progress.done / total * 100)));
  return h(
    "div",
    { className: "cait-import-progress" },
    h("div", { className: "cait-import-bar" }, h("i", { style: { width: `${percent}%` } })),
    h(
      "div",
      { className: "cait-import-line" },
      h(
        "span",
        null,
        progress.name ? t("modal.import.importing", {
          done: progress.done,
          total: progress.total,
          name: progress.name
        }) : t("modal.import.progress", { done: progress.done, total: progress.total })
      ),
      onCancel ? h(
        "button",
        { type: "button", className: "cait-linkbtn is-danger", onClick: onCancel },
        t("modal.import.cancel")
      ) : null
    )
  );
}
function DocumentSourceForm({
  t,
  settings,
  busy,
  submitLabel,
  onSubmit,
  defaultMode = "text",
  fixedMode = "",
  progress = null,
  onCancelImport = null,
  languageLock = null,
  languages = null,
  onPreviewImport = null,
  initialFiles = null
}) {
  const [mode, setMode] = useState(fixedMode || defaultMode);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [skipped, setSkipped] = useState([]);
  const [sourceLang, setSourceLang] = useState(
    languageLock?.sourceLang || languages?.sourceLang || settings.sourceLang || "en"
  );
  const [targetLang, setTargetLang] = useState(
    languageLock?.targetLang || languages?.targetLang || settings.targetLang || "zh-CN"
  );
  const [csvSourceColumn, setCsvSourceColumn] = useState("");
  const [csvTargetColumn, setCsvTargetColumn] = useState("");
  const [entries, setEntries] = useState([]);
  const normBase = (code) => String(code || "").toLowerCase().split("-")[0];
  const langGuess = entries.find((entry2) => entry2.checked && entry2.detected && entry2.confidence && entry2.confidence !== "low");
  const langHint = !languageLock && langGuess && normBase(langGuess.detected) !== normBase(sourceLang) ? langGuess.detected : "";
  const [previewing, setPreviewing] = useState(false);
  const [cleared, setCleared] = useState(null);
  const clearInput = () => {
    if (mode === "file") {
      if (!files.length) return;
      setCleared({ kind: "file", files, entries, skipped, name });
      setFiles([]);
      setEntries([]);
      setSkipped([]);
      return;
    }
    if (!text.trim()) return;
    setCleared({ kind: "text", text });
    setText("");
  };
  const undoClear = () => {
    if (!cleared) return;
    if (cleared.kind === "file") {
      setFiles(cleared.files);
      setEntries(cleared.entries);
      setSkipped(cleared.skipped);
      setName(cleared.name);
    } else {
      setText(cleared.text);
    }
    setCleared(null);
  };
  useEffect(() => {
    if (languageLock?.sourceLang) {
      setSourceLang(languageLock.sourceLang);
      setTargetLang(languageLock.targetLang);
      return;
    }
    if (languages?.sourceLang) setSourceLang(languages.sourceLang);
    else if (settings.sourceLang) setSourceLang(settings.sourceLang);
    if (languages?.targetLang) setTargetLang(languages.targetLang);
    else if (settings.targetLang) setTargetLang(settings.targetLang);
  }, [settings.sourceLang, settings.targetLang, languageLock?.sourceLang, languageLock?.targetLang, languages?.sourceLang, languages?.targetLang]);
  useEffect(() => {
    if (fixedMode) setMode(fixedMode);
  }, [fixedMode]);
  useEffect(() => {
    if (!initialFiles?.length) return;
    void pickFiles(initialFiles);
  }, []);
  const pickFiles = async (list) => {
    const { ok, skipped: rejected } = filterImportFiles(list);
    if (!ok.length) {
      setSkipped(rejected);
      return;
    }
    setFiles(ok);
    setSkipped(rejected);
    setMode("file");
    const next = ok.map((file) => ({ file, name: file.name, checked: true, detected: "", confidence: "" }));
    setEntries(next);
    if (ok.length === 1 && !name.trim()) setName(ok[0].name);
    if (!onPreviewImport) return;
    setPreviewing(true);
    try {
      const textOf = (file) => /.(docx?|xlsx?|pptx?|epub|doc|xls|ppt)$/i.test(file.name) ? "" : new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => resolve("");
        reader.readAsText(file);
      });
      const payload = await Promise.all(
        ok.map(async (file) => ({ name: file.name, text: await textOf(file) }))
      );
      const preview = await onPreviewImport(payload);
      const byName = new Map((preview || []).map((row) => [row.name, row]));
      setEntries(
        (current) => current.map((entry2) => {
          const row = byName.get(entry2.file.name);
          return row ? { ...entry2, detected: row.detectedLang || "", confidence: row.confidence || "" } : entry2;
        })
      );
      const only = ok.length === 1 ? byName.get(ok[0].name) : null;
      if (only?.detectedLang && !languageLock?.sourceLang) setSourceLang(only.detectedLang);
    } catch {
    } finally {
      setPreviewing(false);
    }
  };
  const updateEntry = (index, patch) => setEntries((current) => current.map((entry2, at) => at === index ? { ...entry2, ...patch } : entry2));
  const picked = entries.filter((entry2) => entry2.checked);
  const submit = (event) => {
    event.preventDefault();
    onSubmit({
      mode,
      name: picked.length === 1 ? picked[0].name : name,
      text,
      files: picked.map((entry2) => entry2.file),
      names: picked.map((entry2) => entry2.name.trim() || entry2.file.name),
      languages: picked.map((entry2) => entry2.detected || ""),
      file: picked[0]?.file || null,
      sourceLang,
      targetLang,
      csvSourceColumn,
      csvTargetColumn
    });
  };
  const canSubmit = mode === "file" ? picked.length > 0 : Boolean(text.trim());
  const isCsv = mode === "file" && picked.length === 1 && /\.csv$/i.test(picked[0]?.file?.name || "");
  const actionLabel = mode === "file" ? picked.length > 1 ? t("modal.import.submitMany", { count: picked.length }) : t("modal.import.submit") : submitLabel;
  return h(
    "form",
    { className: "cait-docform", onSubmit: submit },
    fixedMode ? null : h(
      "div",
      { className: "cait-segmented" },
      h(
        "button",
        {
          type: "button",
          className: mode === "text" ? "active" : "",
          onClick: () => setMode("text")
        },
        t("empty.paste")
      ),
      h(
        "button",
        {
          type: "button",
          className: mode === "file" ? "active" : "",
          onClick: () => setMode("file")
        },
        t("empty.file")
      )
    ),
    h(
      "div",
      { className: "cait-name-row" },
      mode === "file" && entries.length > 1 ? h("p", { className: "cait-modal-hint" }, t("modal.import.nameNote", { count: entries.length })) : h(
        "label",
        { className: "cait-field" },
        h("span", null, t("modal.new.name")),
        h("input", {
          className: "cait-input",
          value: mode === "file" && entries.length === 1 ? entries[0].name : name,
          onChange: (event) => {
            if (cleared?.kind === "text") setCleared(null);
            if (mode === "file" && entries.length === 1) updateEntry(0, { name: event.target.value });
            else setName(event.target.value);
          },
          placeholder: t("modal.new.namePlaceholder")
        })
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-minibtn cait-clear-btn",
          disabled: Boolean(busy) || (mode === "file" ? !files.length : !text.trim()),
          onClick: clearInput
        },
        mode === "file" ? t("modal.clearFiles") : t("modal.clearPaste")
      )
    ),
    cleared ? h(
      "div",
      { className: "cait-import-hint" },
      h(Icon, { name: "alert", size: 12 }),
      h("span", null, cleared.kind === "file" ? t("modal.clearedFiles") : t("modal.clearedPaste")),
      h("button", { type: "button", className: "cait-minibtn", onClick: undoClear }, t("modal.undoClear"))
    ) : null,
    h(
      "div",
      { className: "cait-grid2" },
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("modal.new.sourceLang")),
        h(LanguageField, {
          t,
          value: sourceLang,
          onChange: setSourceLang,
          disabled: Boolean(busy) || Boolean(languageLock)
        })
      ),
      h(SwapLanguages, {
        t,
        disabled: Boolean(busy) || Boolean(languageLock),
        onSwap: () => {
          setSourceLang(targetLang);
          setTargetLang(sourceLang);
        }
      }),
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("modal.new.targetLang")),
        h(LanguageField, {
          t,
          value: targetLang,
          onChange: setTargetLang,
          disabled: Boolean(busy) || Boolean(languageLock)
        })
      )
    ),
    langHint ? h(
      "div",
      { className: "cait-import-hint" },
      h(Icon, { name: "alert", size: 12 }),
      h("span", null, t("modal.import.langHint", { detected: languageLabel(langHint, t) })),
      h(
        "button",
        {
          type: "button",
          className: "cait-minibtn",
          disabled: Boolean(busy),
          onClick: () => setSourceLang(langHint)
        },
        t("modal.import.langUse", { detected: languageLabel(langHint, t) })
      )
    ) : null,
    isCsv ? h(
      "div",
      { className: "cait-grid2" },
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("modal.new.csvSource")),
        h("input", {
          className: "cait-input",
          value: csvSourceColumn,
          onChange: (event) => setCsvSourceColumn(event.target.value),
          placeholder: t("modal.new.csvColumnPlaceholder")
        })
      ),
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("modal.new.csvTarget")),
        h("input", {
          className: "cait-input",
          value: csvTargetColumn,
          onChange: (event) => setCsvTargetColumn(event.target.value),
          placeholder: t("modal.new.csvColumnPlaceholder")
        })
      ),
      h("p", { className: "cait-modal-hint" }, t("modal.new.csvHint"))
    ) : null,
    mode === "text" ? h("textarea", {
      className: "cait-formtext",
      value: text,
      onChange: (event) => setText(event.target.value),
      placeholder: t("empty.textPlaceholder"),
      rows: 6
    }) : h(
      "div",
      null,
      h(FileDropField, {
        t,
        files,
        skipped,
        onPick: pickFiles,
        disabled: Boolean(busy)
      }),
      entries.length ? h(
        "div",
        { className: "cait-import-list" },
        h(
          "p",
          { className: "cait-modal-hint" },
          previewing ? t("modal.import.previewing") : t("modal.import.listHint", { count: entries.length })
        ),
        entries.map(
          (entry2, index) => h(
            "div",
            { className: "cait-import-row" },
            h("input", {
              type: "checkbox",
              checked: entry2.checked,
              onChange: (event) => updateEntry(index, { checked: event.target.checked })
            }),
            h("input", {
              className: "cait-input cait-import-rename",
              value: entry2.name,
              onChange: (event) => updateEntry(index, { name: event.target.value })
            }),
            entry2.detected ? h(
              "span",
              { className: "cait-import-lang" },
              t("modal.import.langDetected", { lang: entry2.detected }),
              entry2.confidence === "low" ? h("em", null, t("modal.import.confLow")) : null
            ) : null,
            languageLock?.sourceLang && entry2.detected && entry2.detected !== languageLock.sourceLang ? h(
              "span",
              { className: "cait-import-warn" },
              t("modal.import.langMismatch", { lang: entry2.detected })
            ) : null
          )
        )
      ) : null
    ),
    busy === "create" && progress ? h(ImportProgress, { t, progress, onCancel: onCancelImport }) : null,
    h(
      "div",
      { className: "cait-formfoot" },
      h("span", { className: "cait-muted" }, t("empty.formats")),
      h(
        "button",
        {
          className: "cait-btn cait-btn-primary",
          type: "submit",
          disabled: Boolean(busy) || !canSubmit
        },
        busy === "create" ? h(Spinner) : h(Icon, { name: "plus", size: 13 }),
        busy === "create" ? progress ? t("modal.import.progress", { done: progress.done, total: progress.total }) : t("modal.new.importing") : actionLabel
      )
    )
  );
}
function DocModalShell({
  t,
  settings,
  busy,
  title,
  projectName,
  submitLabel,
  fixedMode,
  onClose,
  onCreate,
  hint,
  progress,
  onCancelImport,
  languages = null,
  languageLock = null,
  onPreviewImport = null,
  initialFiles = null
}) {
  return h(
    Modal,
    { title, onClose },
    projectName ? h(
      "p",
      { className: "cait-modal-hint cait-modal-project" },
      h(Icon, { name: "folder", size: 12 }),
      h("span", null, t("modal.new.joinProject", { name: projectName }))
    ) : null,
    hint ? h("p", { className: "cait-modal-hint" }, hint) : null,
    h(DocumentSourceForm, {
      t,
      settings,
      busy,
      submitLabel,
      onSubmit: onCreate,
      fixedMode,
      progress,
      onCancelImport,
      languages,
      languageLock,
      onPreviewImport,
      initialFiles
    }),
    fixedMode === "text" ? h(
      "div",
      { className: "cait-demo-row" },
      h("span", null, t("modal.new.sample")),
      h(
        "button",
        {
          className: "cait-linkbtn",
          onClick: () => onCreate({ demo: true }),
          disabled: Boolean(busy)
        },
        t("modal.new.demo")
      )
    ) : null
  );
}
function NewDocModal({
  t,
  settings,
  busy,
  projectName = "",
  languageLock = null,
  languages = null,
  onClose,
  onCreate
}) {
  return h(DocModalShell, {
    t,
    settings,
    busy,
    title: t("modal.new.title"),
    projectName,
    submitLabel: t("modal.new.create"),
    fixedMode: "text",
    languageLock,
    languages,
    onClose,
    onCreate
  });
}
function ImportDocModal({
  t,
  settings,
  busy,
  projectName = "",
  languageLock = null,
  languages = null,
  progress = null,
  onCancelImport,
  onPreviewImport = null,
  initialFiles = null,
  onClose,
  onCreate
}) {
  return h(DocModalShell, {
    t,
    settings,
    busy,
    title: t("modal.import.title"),
    projectName,
    submitLabel: t("modal.import.submit"),
    fixedMode: "file",
    languageLock,
    onClose,
    onCreate,
    progress,
    onCancelImport,
    languages,
    onPreviewImport,
    initialFiles
  });
}

// client/components/usage.js
function formatTokenCount(value) {
  const number = Math.max(0, Number(value) || 0);
  const trim = (text) => text.replace(/\.0$/, "");
  if (number >= 1e9) return `${trim((number / 1e9).toFixed(1))}B`;
  if (number >= 1e6) return `${trim((number / 1e6).toFixed(1))}M`;
  if (number >= 1e4) return `${trim((number / 1e3).toFixed(1))}k`;
  return String(number);
}
function formatUsageTime(at) {
  const date = new Date(Number(at) || 0);
  if (!at || Number.isNaN(date.getTime())) return "";
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`;
}
function usagePurposeLabel(t, purpose) {
  const key = String(purpose || "");
  if (key === "cait-mt") return t("usage.purpose.mt");
  if (key === "cait-mt-batch") return t("usage.purpose.mtBatch");
  if (key === "cait-chat") return t("usage.purpose.chat");
  if (key === "cait-review") return t("usage.purpose.review");
  if (key === "cait-review-segment") return t("usage.purpose.reviewSegment");
  if (key === "cait-revise") return t("usage.purpose.revise");
  if (key === "cait-preset-learn") return t("usage.purpose.presetLearn");
  return t("usage.purpose.other");
}
function formatMoney(value) {
  const number = Math.max(0, Number(value) || 0);
  if (!number) return "¥0.00";
  if (number < 0.01) return `¥${number.toFixed(4)}`;
  if (number < 1) return `¥${number.toFixed(3)}`;
  return `¥${number.toFixed(2)}`;
}
function bucketValue(bucket) {
  const tokens = formatTokenCount(bucket?.totalTokens || 0);
  const cost = Number(bucket?.costCny) || 0;
  return cost > 0 ? `${tokens} · ${formatMoney(cost)}` : tokens;
}
function usageTooltip(t, usage) {
  return t("usage.tooltip", {
    today: formatTokenCount(usage?.today?.totalTokens || 0),
    total: formatTokenCount(usage?.total?.totalTokens || 0),
    count: usage?.total?.requests || 0
  });
}
function UsageBadge({ t, usage, onOpen, disabled = false, title }) {
  const today = usage?.today?.totalTokens || 0;
  const cost = Number(usage?.today?.costCny) || 0;
  return h(
    "button",
    {
      type: "button",
      className: "cait-usage",
      title: title || usageTooltip(t, usage),
      onClick: onOpen,
      disabled
    },
    h(Icon, { name: "chart", size: 13 }),
    h("span", null, t("usage.badge")),
    today > 0 ? h("strong", null, formatTokenCount(today)) : null,
    cost > 0 ? h("em", null, formatMoney(cost)) : null
  );
}
function UsageSection({ title, rows, empty }) {
  return h(
    "div",
    { className: "cait-settings-section" },
    h("h4", { className: "cait-settings-title" }, title),
    rows.length ? h(
      "div",
      { className: "cait-usage-rows" },
      rows.map(
        (row, index) => h(
          "div",
          { key: `${row.label}-${index}`, className: "cait-usage-row" },
          h("span", null, row.label),
          row.meta ? h("em", null, row.meta) : null,
          h("em", null, row.value)
        )
      )
    ) : h("p", { className: "cait-usage-empty" }, empty)
  );
}
function UsageModal({ t, onClose }) {
  const [state, setState] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setBusy(true);
    try {
      setState(await rpc("usage"));
      setError("");
    } catch (failure) {
      setError(failure?.message || String(failure));
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const total = state?.total || null;
  const today = state?.today || null;
  const pricing = state?.pricing || null;
  const peakNow = state?.peakNow || null;
  const purposeRows = Object.entries(state?.byPurpose || {}).sort((left, right) => (right[1]?.totalTokens || 0) - (left[1]?.totalTokens || 0)).map(([purpose, bucket]) => ({
    label: usagePurposeLabel(t, purpose),
    meta: `${t("usage.requests")} ${bucket?.requests || 0}`,
    value: bucketValue(bucket)
  }));
  const routeRows = Object.entries(state?.byRoute || {}).sort((left, right) => (right[1]?.totalTokens || 0) - (left[1]?.totalTokens || 0)).map(([route, bucket]) => ({
    label: route,
    meta: `${bucket?.requests || 0} ×`,
    value: bucketValue(bucket)
  }));
  const recentRows = (state?.recent || []).slice(0, 20).map((item) => ({
    label: `${usagePurposeLabel(t, item.purpose)} · ${item.model || t("usage.unknown")}`,
    meta: formatUsageTime(item.at),
    value: item.priced ? `${formatTokenCount(item.totalTokens || 0)} · ${formatMoney(item.costCny)}` : `${formatTokenCount(item.totalTokens || 0)} · ${t("usage.unpriced")}`
  }));
  return h(
    Modal,
    { title: t("usage.title"), onClose, wide: true },
    h(
      "div",
      { className: "cait-usage-grid" },
      h(
        "div",
        { className: "cait-usage-cell" },
        h("span", null, t("usage.requests")),
        h("strong", null, total ? String(total.requests || 0) : "—")
      ),
      h(
        "div",
        { className: "cait-usage-cell" },
        h("span", null, t("usage.today")),
        h("strong", null, today ? formatTokenCount(today.totalTokens) : "—")
      ),
      h(
        "div",
        { className: "cait-usage-cell" },
        h("span", null, t("usage.total")),
        h("strong", null, total ? formatTokenCount(total.totalTokens) : "—")
      ),
      h(
        "div",
        { className: "cait-usage-cell" },
        h("span", null, t("usage.todayCost")),
        h("strong", null, today ? formatMoney(today.costCny) : "—")
      ),
      h(
        "div",
        { className: "cait-usage-cell" },
        h("span", null, t("usage.totalCost")),
        h("strong", null, total ? formatMoney(total.costCny) : "—")
      ),
      h(
        "div",
        { className: "cait-usage-cell" },
        h("span", null, t("usage.tier")),
        h("strong", null, peakNow ? peakNow.peak ? t("usage.peak") : t("usage.offPeak") : "—")
      )
    ),
    error ? h("p", { className: "cait-usage-empty" }, t("usage.loadError") + error) : null,
    h("p", { className: "cait-modal-hint" }, withBrand(t, t("usage.tip"))),
    pricing ? h(
      "p",
      { className: "cait-modal-hint" },
      `${t("usage.pricing")} ${pricing.updatedAt || ""} · ${t("usage.costNote")}`
    ) : null,
    state?.costFrom ? h(
      "p",
      { className: "cait-modal-hint" },
      t("usage.costFrom", { time: formatUsageTime(state.costFrom) })
    ) : null,
    UsageSection({ t, title: t("usage.byPurpose"), rows: purposeRows, empty: t("usage.empty") }),
    UsageSection({ t, title: t("usage.byRoute"), rows: routeRows, empty: t("usage.empty") }),
    UsageSection({ t, title: t("usage.recent"), rows: recentRows, empty: t("usage.empty") }),
    h(
      "div",
      { className: "cait-modal-actions" },
      h(
        "button",
        { type: "button", className: "cait-btn cait-btn-ghost", onClick: load, disabled: busy },
        busy ? h(Spinner) : h(Icon, { name: "refresh", size: 13 }),
        t("usage.refresh")
      ),
      h("button", { type: "button", className: "cait-btn", onClick: onClose }, t("usage.close"))
    )
  );
}

// client/components/shell.js
function CaitSidebarIcon({ size = 18, active }) {
  return h(
    "span",
    {
      style: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        color: active ? "var(--dsw-alias-brand-primary)" : "currentColor"
      },
      "aria-hidden": true
    },
    h(CaitMark, { size })
  );
}
function SaveBanner({ t, storage, stale, onRefresh }) {
  const error = storage?.error ? String(storage.error) : "";
  if (!error && !stale) return null;
  const message = error ? `${t("storage.saveFailed")}${error}${stale ? ` ${t("storage.stale")}` : ""}` : t("storage.stale");
  return h(
    "div",
    { className: `cait-savebanner${error ? " is-error" : ""}`, role: "alert" },
    h(
      "span",
      { className: "cait-savebanner-icon" },
      h(Icon, { name: error ? "alert" : "refresh", size: 14 })
    ),
    h("span", { className: "cait-savebanner-text" }, message),
    h("button", { className: "cait-btn cait-btn-ghost", onClick: onRefresh }, t("common.refresh"))
  );
}
function DocTabs({ t, documents, activeId, busy, onOpen, onClose, onNew }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  useEffect(() => {
    if (!open) return void 0;
    const onPointer = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const list = documents || [];
  const active = list.find((doc) => doc.id === activeId) || list[0];
  const others = list.filter((doc) => doc.id !== active?.id);
  const renderTab = (doc, extra = "") => h(
    "div",
    { key: doc.id, className: `cait-doctab${doc.id === activeId ? " active" : ""}${extra}` },
    h(
      "button",
      {
        type: "button",
        role: "tab",
        className: "cait-doctab-main",
        "aria-selected": doc.id === activeId,
        title: `${doc.name} · ${doc.progress.percent}%`,
        onClick: () => onOpen(doc.id)
      },
      h("span", { className: "cait-doctab-name" }, doc.name),
      h("span", { className: "cait-doctab-progress" }, `${doc.progress.percent}%`)
    ),
    h(
      "button",
      {
        type: "button",
        className: "cait-doctab-close",
        title: t("tabs.close"),
        "aria-label": t("tabs.close"),
        disabled: Boolean(busy),
        onClick: (event) => {
          event.stopPropagation();
          onClose(doc.id);
        }
      },
      h(Icon, { name: "close", size: 11 })
    )
  );
  return h(
    "div",
    { className: "cait-doctabs-wrap" },
    h(
      "div",
      { className: "cait-doctabs", role: "tablist", "aria-label": t("tabs.title") },
      active ? renderTab(active, others.length ? " is-current" : "") : null,
      onNew ? h(
        "button",
        {
          type: "button",
          className: "cait-doctab-new",
          title: t("tabs.new"),
          "aria-label": t("tabs.new"),
          disabled: Boolean(busy),
          onClick: onNew
        },
        h(Icon, { name: "plus", size: 13 }),
        h("span", null, t("tabs.new"))
      ) : null
    ),
    others.length ? h(
      "div",
      { className: "cait-doctabs-more", ref: wrapRef },
      h(
        "button",
        {
          type: "button",
          className: `cait-doctabs-morebtn${open ? " open" : ""}`,
          "aria-haspopup": "true",
          "aria-expanded": open,
          title: t("tabs.restTabs", { count: others.length }),
          onClick: () => setOpen(!open)
        },
        h("span", null, t("tabs.restTabs", { count: others.length })),
        h(Icon, { name: "chevronDown", size: 11 })
      ),
      open ? h(
        "div",
        { className: "cait-opendocs-menu cait-doctabs-menu", role: "menu" },
        others.map(
          (doc) => h(
            "div",
            { key: doc.id, className: "cait-opendocs-row" },
            h(
              "button",
              {
                type: "button",
                role: "menuitem",
                className: "cait-opendocs-main",
                title: doc.name,
                onClick: () => {
                  setOpen(false);
                  onOpen(doc.id);
                }
              },
              h("span", { className: "cait-opendocs-name" }, doc.name),
              h(
                "span",
                { className: "cait-opendocs-progress" },
                `${doc.progress?.percent ?? 0}%`
              )
            ),
            h(
              "button",
              {
                type: "button",
                className: "cait-opendocs-close",
                title: t("tabs.close"),
                "aria-label": t("tabs.close"),
                disabled: Boolean(busy),
                onClick: (event) => {
                  event.stopPropagation();
                  onClose(doc.id);
                }
              },
              h(Icon, { name: "close", size: 11 })
            )
          )
        )
      ) : null
    ) : null
  );
}
function OpenDocsMenu({ t, documents, busy, onOpen, onClose }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  useEffect(() => {
    if (!open) return void 0;
    const onPointer = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const list = documents || [];
  if (!list.length) return null;
  return h(
    "div",
    { className: "cait-opendocs", ref: wrapRef },
    h(
      "button",
      {
        type: "button",
        className: `cait-opendocs-btn${open ? " open" : ""}`,
        "aria-haspopup": "true",
        "aria-expanded": open,
        title: t("tabs.openList"),
        onClick: () => setOpen(!open)
      },
      h(Icon, { name: "folder", size: 12 }),
      h("span", { className: "cait-opendocs-count" }, t("tabs.openCount", { count: list.length })),
      h(Icon, { name: "chevronDown", size: 11 })
    ),
    open ? h(
      "div",
      { className: "cait-opendocs-menu", role: "menu", "aria-label": t("tabs.openList") },
      h("p", { className: "cait-opendocs-title" }, t("tabs.openList")),
      list.map(
        (item) => h(
          "div",
          { key: item.id, className: "cait-opendocs-row" },
          h(
            "button",
            {
              type: "button",
              role: "menuitem",
              className: "cait-opendocs-main",
              title: item.name,
              onClick: () => {
                setOpen(false);
                onOpen(item.id);
              }
            },
            h("span", { className: "cait-opendocs-name" }, item.name),
            h(
              "span",
              { className: "cait-opendocs-progress" },
              `${item.progress?.percent ?? 0}%`
            )
          ),
          h(
            "button",
            {
              type: "button",
              className: "cait-opendocs-close",
              title: t("tabs.close"),
              "aria-label": t("tabs.close"),
              disabled: Boolean(busy),
              onClick: (event) => {
                event.stopPropagation();
                onClose(item.id);
              }
            },
            h(Icon, { name: "close", size: 11 })
          )
        )
      )
    ) : null
  );
}
function RecentDocsModal({ t, documents, busy, onClose, onDelete, onClear }) {
  return h(
    Modal,
    { title: t("doc.cleanTitle"), onClose },
    h("p", { className: "cait-modal-hint" }, withBrand(t, t("doc.cleanHint"))),
    documents.length ? h(
      "div",
      { className: "cait-recent-list" },
      documents.map(
        (doc) => h(
          "div",
          { key: doc.id, className: "cait-recent-row" },
          h(
            "div",
            { className: "cait-recent-meta" },
            h("strong", null, doc.name),
            h(
              "small",
              null,
              `${doc.sourceLang} → ${doc.targetLang} · ${doc.progress.confirmed}/${doc.progress.total}`
            )
          ),
          h(
            "button",
            {
              type: "button",
              className: "cait-iconbtn cait-recent-del",
              title: t("doc.delete"),
              "aria-label": t("doc.delete"),
              disabled: Boolean(busy),
              onClick: () => onDelete(doc)
            },
            h(Icon, { name: "trash", size: 12 })
          )
        )
      )
    ) : h("p", { className: "cait-muted cait-tiny" }, t("doc.cleanEmpty")),
    h(
      "div",
      { className: "cait-modal-actions" },
      h(
        "button",
        { className: "cait-btn cait-btn-ghost", onClick: onClose, disabled: Boolean(busy) },
        t("modal.confirm.cancel")
      ),
      h(
        "button",
        {
          className: "cait-btn cait-btn-danger",
          onClick: onClear,
          disabled: Boolean(busy) || !documents.length
        },
        busy ? h(Spinner) : null,
        t("doc.cleanAll")
      )
    )
  );
}
function Topbar({
  t,
  doc,
  data,
  usage,
  onUsage,
  busy,
  onNew,
  onImport,
  onExport,
  onSettings,
  onBack,
  canGoBack,
  onOpenAiConsole,
  onOpenDoc,
  onCloseDoc,
  onOpenDelivery,
  onOpenBatch,
  onOpenQuote,
  onReplace,
  inboxDoc,
  view,
  onView,
  onHome,
  projectOpen = false
}) {
  const progress = doc?.progress || { percent: 0, confirmed: 0, total: 0 };
  const documentsView = view === "documents";
  const projectsView = view === "projects";
  const canCreateHere = projectsView && !projectOpen;
  const viewTabs = [
    { id: "projects", label: t("projects.title") },
    { id: "libraries", label: t("nav.libraries") },
    { id: "align", label: t("nav.align") }
  ];
  return h(
    "header",
    { className: "cait-topbar" },
    h(
      "button",
      {
        type: "button",
        className: `cait-brand${view === "home" ? " active" : ""}`,
        title: t("home.open"),
        onClick: () => onHome ? onHome() : onView("home")
      },
      h("span", { className: "cait-logo" }, h(CaitMark, { size: 17 })),
      h(
        "span",
        { className: "cait-brand-text" },
        h("strong", null, t("app.title")),
        h("span", null, t("app.subtitle"))
      )
    ),
    h(
      "div",
      { className: "cait-viewtabs" },
      viewTabs.map(
        (tab) => h(
          "button",
          {
            key: tab.id,
            type: "button",
            className: `cait-viewtab${view === tab.id ? " active" : ""}`,
            onClick: () => onView(tab.id)
          },
          tab.label
        )
      )
    ),
    documentsView ? h(
      "div",
      { className: "cait-docbar" },
      h(
        "button",
        {
          type: "button",
          className: "cait-doc-back",
          title: t("projects.backToProject"),
          onClick: () => onView("projects")
        },
        h(Icon, { name: "folder", size: 12 }),
        h("span", null, doc?.projectName || t("projects.title"))
      ),
      h(DocTabs, {
        t,
        documents: data.openDocuments || data.documents || [],
        activeId: doc?.id,
        busy,
        onOpen: onOpenDoc,
        onClose: onCloseDoc
      }),
      doc ? h(
        "span",
        { className: "cait-doc-progress" },
        `${progress.confirmed}/${progress.total} · ${progress.percent}%`
      ) : null
    ) : h(
      "div",
      { className: "cait-docbar" },
      h(OpenDocsMenu, {
        t,
        documents: data?.openDocuments || data?.documents || [],
        busy,
        onOpen: onOpenDoc,
        onClose: onCloseDoc
      })
    ),
    h(
      "div",
      { className: "cait-actions" },
      documentsView ? h(
        "button",
        {
          className: "cait-btn",
          onClick: onOpenAiConsole,
          disabled: Boolean(busy) || !doc || inboxDoc,
          title: inboxDoc ? t("ai.inboxLocked") : `${t("ai.consoleTitle")} (Ctrl+Shift+A)`,
          "aria-keyshortcuts": "Control+Shift+A"
        },
        h(Icon, { name: "sliders", size: 14 }),
        h("span", { className: "cait-btn-label" }, t("ai.consoleShort"))
      ) : null,
      h(UsageBadge, { t, usage, onOpen: onUsage, disabled: !usage }),
      canCreateHere ? h(
        "button",
        { className: "cait-btn", onClick: onNew, disabled: Boolean(busy), title: t("nav.new") },
        h(Icon, { name: "plus", size: 14 }),
        h("span", { className: "cait-btn-label" }, t("nav.new"))
      ) : null,
      canCreateHere ? h(
        "button",
        {
          className: "cait-btn",
          onClick: onImport,
          disabled: Boolean(busy),
          title: t("nav.import")
        },
        h(Icon, { name: "download", size: 14 }),
        h("span", { className: "cait-btn-label" }, t("nav.import"))
      ) : null,
      canGoBack ? h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-ghost cait-back",
          onClick: onBack,
          title: t("nav.backHint"),
          "aria-label": t("nav.backHint")
        },
        h(Icon, { name: "arrowLeft", size: 14 }),
        h("span", { className: "cait-btn-label" }, t("nav.back"))
      ) : null,
      h(
        "button",
        {
          className: "cait-iconbtn",
          onClick: onSettings,
          disabled: Boolean(busy),
          title: t("nav.settings")
        },
        h(Icon, { name: "settings", size: 15 })
      )
    )
  );
}
function EmptyState({ t, settings, busy, onCreate, onDemo, onBackToProject, onOpenDocs }) {
  return h(
    "div",
    { className: "cait-empty" },
    h(
      "div",
      { className: "cait-empty-inner" },
      h(
        "div",
        { className: "cait-empty-nav" },
        h(
          "button",
          { className: "cait-btn", onClick: onBackToProject, disabled: Boolean(busy) },
          h(Icon, { name: "folder", size: 13 }),
          t("empty.backToProject")
        ),
        h(
          "button",
          { className: "cait-btn", onClick: onOpenDocs, disabled: Boolean(busy) },
          h(Icon, { name: "file", size: 13 }),
          t("empty.openDocs")
        )
      ),
      h("span", { className: "cait-kicker" }, `${t("app.title")} · CAT WORKBENCH`),
      h("h1", null, t("empty.title")),
      h("p", { className: "cait-lede" }, withBrand(t, t("empty.desc"))),
      h(
        "div",
        { className: "cait-features" },
        h(
          "div",
          { className: "cait-feature" },
          h("strong", null, h(Icon, { name: "database", size: 12 }), t("empty.features.tm")),
          h("span", null, t("empty.features.tmDesc"))
        ),
        h(
          "div",
          { className: "cait-feature" },
          h("strong", null, h(Icon, { name: "book", size: 12 }), t("empty.features.glossary")),
          h("span", null, t("empty.features.glossaryDesc"))
        ),
        h(
          "div",
          { className: "cait-feature" },
          h("strong", null, h(Icon, { name: "sparkles", size: 12 }), t("empty.features.mt")),
          h("span", null, t("empty.features.mtDesc"))
        )
      ),
      h(DocumentSourceForm, {
        t,
        settings,
        busy,
        submitLabel: t("empty.create"),
        onSubmit: onCreate
      }),
      h(
        "div",
        { className: "cait-demo-row" },
        h("span", null, t("empty.demoHint")),
        h(
          "button",
          { className: "cait-linkbtn", onClick: onDemo, disabled: Boolean(busy) },
          t("empty.demo")
        )
      )
    )
  );
}

// client/components/rail.js
var SEGMENT_FILTERS = ["all", "pending", "translated", "confirmed", "risk"];
function SegmentRail({
  t,
  doc,
  selected,
  query,
  setQuery,
  filter,
  setFilter,
  onSelect,
  onConfirmAll,
  onPropagate,
  onClearPretranslated,
  busy,
  qa
}) {
  const activeRef = useRef(null);
  const storage = typeof localStorage !== "undefined" ? localStorage : null;
  const [pageSize, setPageSize] = useState(() => readPageSize(storage));
  const [page, setPage] = useState(1);
  const [gotoText, setGotoText] = useState("");
  const [gotoBad, setGotoBad] = useState(false);
  const lastSelected = useRef(selected);
  const listRef = useRef(null);
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    const node = activeRef.current;
    const box = listRef.current;
    if (!node || !box) return;
    const boxRect = box.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    box.scrollTop += nodeRect.top - boxRect.top - (box.clientHeight - nodeRect.height) / 2;
    setFlash(true);
    const timer = setTimeout(() => setFlash(false), 1600);
    return () => clearTimeout(timer);
  }, [selected, filter]);
  const warns = /* @__PURE__ */ new Map();
  for (const issue of qa?.issues || []) {
    const list = warns.get(issue.index) || [];
    list.push(issue.code);
    warns.set(issue.index, list);
  }
  const riskByIndex = /* @__PURE__ */ new Map();
  for (const item of qa?.risks || []) riskByIndex.set(item.index, item);
  const counts = {
    all: doc.progress.total,
    pending: doc.progress.pending,
    translated: doc.progress.translated,
    confirmed: doc.progress.confirmed,
    risk: riskByIndex.size
  };
  const duplicateGroups = /* @__PURE__ */ new Map();
  for (const segment of doc.segments) {
    const key = String(segment.source || "").replace(/\s+/g, " ").trim().toLowerCase();
    if (!key) continue;
    const list = duplicateGroups.get(key) || [];
    list.push(segment);
    duplicateGroups.set(key, list);
  }
  let duplicated = 0;
  for (const list of duplicateGroups.values()) {
    if (list.length < 2 || !list.some((segment) => segment.target)) continue;
    duplicated += list.filter((segment) => !segment.target).length;
  }
  const pretranslated = doc.segments.filter(
    (segment) => segment.target && !segment.confirmedAt && ["tm", "mt", "auto"].includes(segment.origin)
  ).length;
  const needle = query.trim().toLowerCase();
  const filtered = doc.segments.map((segment, index) => ({ segment, index })).filter(
    ({ segment, index }) => filter === "all" || (filter === "risk" ? riskByIndex.has(index) : segment.status === filter)
  ).filter(({ segment }) => {
    if (!needle) return true;
    return segment.source.toLowerCase().includes(needle) || (segment.target || "").toLowerCase().includes(needle) || (segment.suggestion || "").toLowerCase().includes(needle);
  });
  const bounds = pageBounds(page, filtered.length, pageSize);
  const firstRow = bounds.start === 0 ? 0 : bounds.start - 1;
  const visible = filtered.slice(firstRow, bounds.end);
  useEffect(() => {
    if (bounds.page !== page) setPage(bounds.page);
  }, [bounds.page, page]);
  useEffect(() => {
    if (lastSelected.current === selected) return;
    lastSelected.current = selected;
    const position = filtered.findIndex((item) => item.index === selected);
    if (position < 0) return;
    const target = Math.floor(position / pageSize) + 1;
    if (target !== bounds.page) setPage(target);
  }, [selected]);
  const changePageSize = (value) => {
    const size = writePageSize(storage, value);
    setPageSize(size);
    setPage(1);
  };
  const submitGoto = () => {
    const index = segmentNumberToIndex(gotoText, doc.progress.total);
    if (index === null) {
      setGotoBad(true);
      return;
    }
    setGotoBad(false);
    setGotoText("");
    if (needle || filter !== "all") {
      setQuery("");
      setFilter("all");
    }
    lastSelected.current = index;
    setPage(Math.floor(index / pageSize) + 1);
    onSelect(index);
  };
  return h(
    "aside",
    { className: "cait-rail" },
    h(
      "div",
      { className: "cait-rail-head" },
      h(
        "div",
        { className: "cait-rail-title" },
        h("span", null, t("rail.title")),
        h(
          "span",
          { className: "cait-count", title: `${filtered.length} / ${doc.progress.total}` },
          needle || filter !== "all" ? `${filtered.length}/${doc.progress.total}` : doc.progress.total
        )
      ),
      h(
        "div",
        { className: "cait-mini-progress" },
        h("i", { style: { width: `${doc.progress.percent}%` } })
      ),
      h(
        "div",
        { className: "cait-rail-filters" },
        SEGMENT_FILTERS.map(
          (key) => h(
            "button",
            {
              key,
              className: `cait-filterchip${filter === key ? " active" : ""}`,
              onClick: () => setFilter(key),
              title: t(`rail.filter.${key}`)
            },
            h("span", null, t(`rail.filter.${key}`)),
            h("span", { className: `cait-filtercount ${key}` }, counts[key])
          )
        )
      ),
      doc.progress.translated > 0 ? h(
        "button",
        {
          className: "cait-batchbtn",
          onClick: onConfirmAll,
          disabled: Boolean(busy),
          title: t("rail.confirmAllHint")
        },
        h(Icon, { name: "check", size: 11 }),
        `${t("rail.confirmAll")} · ${doc.progress.translated}`
      ) : null,
      duplicated > 0 ? h(
        "button",
        {
          className: "cait-batchbtn cait-batchbtn-plain",
          onClick: onPropagate,
          disabled: Boolean(busy),
          title: t("rail.propagateMessage")
        },
        h(Icon, { name: "copy", size: 11 }),
        `${t("rail.propagate")} · ${duplicated}`
      ) : null,
      pretranslated > 0 ? h(
        "button",
        {
          className: "cait-batchbtn cait-batchbtn-danger",
          onClick: onClearPretranslated,
          disabled: Boolean(busy),
          title: t("rail.clearPretranslatedHint")
        },
        h(Icon, { name: "trash", size: 11 }),
        `${t("rail.clearPretranslated")} · ${pretranslated}`
      ) : null,
      h(
        "div",
        { className: "cait-rail-goto" },
        h("input", {
          className: `cait-goto-input${gotoBad ? " bad" : ""}`,
          value: gotoText,
          onChange: (event) => {
            setGotoText(event.target.value);
            setGotoBad(false);
          },
          onKeyDown: (event) => {
            if (event.key === "Enter") submitGoto();
          },
          placeholder: t("rail.goto"),
          "aria-label": t("rail.goto"),
          title: gotoBad ? t("rail.gotoInvalid") : t("rail.goto"),
          inputMode: "numeric"
        }),
        h(
          "button",
          {
            type: "button",
            className: "cait-gotobtn",
            onClick: submitGoto,
            disabled: Boolean(busy),
            title: t("rail.goto"),
            "aria-label": t("rail.goto")
          },
          h(Icon, { name: "arrowRight", size: 12 })
        )
      )
    ),
    h(
      "div",
      { className: "cait-rail-search" },
      h(Icon, { name: "search", size: 13 }),
      h("input", {
        value: query,
        onChange: (event) => setQuery(event.target.value),
        placeholder: t("rail.search"),
        "aria-label": t("rail.search")
      })
    ),
    h(
      "div",
      { className: "cait-rail-list", ref: listRef },
      visible.length ? visible.map(
        ({ segment, index }) => h(
          "button",
          {
            key: segment.id,
            ref: index === selected ? activeRef : null,
            className: `cait-segitem${index === selected ? " active" : ""}${index === selected && flash ? " is-flash" : ""}`,
            onClick: () => onSelect(index),
            title: segment.source
          },
          h(
            "span",
            { className: "cait-seg-main" },
            h(
              "span",
              { className: "cait-seg-line" },
              h("span", { className: "cait-seg-index" }, String(index + 1).padStart(2, "0")),
              h("span", { className: `cait-dot ${segment.status}` }),
              segment.sameAsTarget ? h("span", {
                className: "cait-seg-same",
                title: t("editor.sameAsTargetTitle"),
                "aria-label": t("editor.sameAsTargetTitle")
              }, "同") : null,
              warns.has(index) ? h("span", {
                className: `cait-seg-warn ${riskByIndex.get(index)?.risk || "low"}`,
                title: (warns.get(index) || []).map((code) => t(`qa.code.${code}`)).join(" · "),
                "aria-label": t("qa.warn")
              }) : null
            ),
            h("span", { className: "cait-seg-text" }, segment.source),
            segment.target ? h("span", { className: "cait-seg-target" }, segment.target) : null
          )
        )
      ) : h("div", { className: "cait-empty-note" }, t("rail.empty"))
    ),
    h(
      "div",
      { className: "cait-rail-page" },
      h(
        "button",
        {
          type: "button",
          className: "cait-pagebtn",
          onClick: () => setPage(bounds.page - 1),
          disabled: bounds.page <= 1,
          title: t("library.prev"),
          "aria-label": t("library.prev")
        },
        h(Icon, { name: "chevronLeft", size: 12 })
      ),
      h(
        "span",
        { className: "cait-pageinfo" },
        t("rail.pageInfo", { start: bounds.start, end: bounds.end, total: bounds.total })
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-pagebtn",
          onClick: () => setPage(bounds.page + 1),
          disabled: bounds.page >= bounds.pages,
          title: t("library.next"),
          "aria-label": t("library.next")
        },
        h(Icon, { name: "chevronRight", size: 12 })
      ),
      h(
        "select",
        {
          className: "cait-pagesize",
          value: String(pageSize),
          onChange: (event) => changePageSize(Number(event.target.value)),
          title: t("library.pageSize"),
          "aria-label": t("library.pageSize")
        },
        PAGE_SIZE_OPTIONS.map(
          (size) => h("option", { key: size, value: String(size) }, String(size))
        )
      )
    )
  );
}

// client/components/editor.js
var DOC_EXPORT_FORMATS = [
  ["docx", "modal.export.docx"],
  ["bilingual-docx", "modal.export.bilingualDocx"],
  ["bilingual-xlsx", "modal.export.bilingualXlsx"],
  ["tmx", "modal.export.tmx"],
  ["xliff", "modal.export.xliff"],
  ["bilingual-csv", "modal.export.bilingualCsv"]
];
function EditorPane({
  t,
  doc,
  index,
  segment,
  detail,
  draft,
  setDraft,
  dirty,
  busy,
  onConfirm,
  onUnconfirm,
  onNext,
  onPrev,
  onSave,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onToggleLock,
  onMerge,
  onSplit,
  onMergeCue,
  onSplitCue,
  onShiftSubtitles,
  onAdopt,
  onApplyTerm,
  onDefineTerm,
  onOpenBrief,
  onLanguagePair,
  onOpenProjectPreset,
  onOpenProjectDetail,
  onOpenResources,
  onOpenAnalysis,
  onExport,
  onMoveDoc,
  onOpenNotes,
  noteCount,
  qaRisk,
  textareaRef,
  onCaret,
  features,
  reviseBusy,
  reviseError,
  onRevise,
  onAdoptRevise,
  onCopy,
  onCopySource,
  onEditSource,
  segmentReview,
  onRunReviewSegment,
  onApplyReviewSegment,
  onCloseReviewSegment
}) {
  const hits = detail?.index === index ? detail.glossaryHits : [];
  const charCount = Array.from(draft || "").length;
  const isSubtitle = doc.format === "srt" || doc.format === "vtt";
  const [shiftSeconds, setShiftSeconds] = useState("1");
  const [openCards, setOpenCards] = useState({ suggestion: true, revise: true, review: false });
  const [reviewText, setReviewText] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [editingSource, setEditingSource] = useState(false);
  const [sourceDraft, setSourceDraft] = useState("");
  const segmentVerdict = segmentReview?.verdict || null;
  const revise = segment.revise || null;
  useEffect(() => {
    setReviewText(segmentVerdict?.suggestion || "");
  }, [segmentVerdict]);
  const toggleCard = (key) => setOpenCards((current) => ({ ...current, [key]: !current[key] }));
  const featureOn = (key) => features?.[key] !== false;
  const stamp = (iso) => iso ? String(iso).slice(11, 16) : "";
  const cardHead = (key, label, extra) => h(
    "div",
    { className: "cait-ai-title" },
    h(
      "button",
      {
        className: "cait-card-toggle",
        type: "button",
        onClick: () => toggleCard(key),
        "aria-expanded": openCards[key] ? "true" : "false"
      },
      h(
        "span",
        { className: "cait-card-pill" },
        h("span", { className: `cait-caret${openCards[key] ? " is-open" : ""}` }, "▸"),
        h("span", { className: "cait-card-label" }, label)
      ),
      h("span", { className: "cait-ai-grow" })
    ),
    extra || null
  );
  const cueStart = Number(segment.meta?.start);
  const cueEnd = Number(segment.meta?.end);
  const formatCue = (value) => {
    if (!Number.isFinite(value)) return "--:--.-";
    const total = Math.max(0, Math.round(value));
    const minutes = Math.floor(total / 6e4);
    const seconds = Math.floor(total % 6e4 / 1e3);
    const millis = total % 1e3;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
  };
  const progress = doc.progress;
  const remaining = progress.total - progress.confirmed;
  const statusLabel = segment.status === "confirmed" ? t("status.confirmed") : segment.status === "translated" ? t("status.translated") : t("status.pending");
  const baselineText = segment.suggestion || "";
  const baselineOrigin = segment.origin || "agent";
  const canMerge = !segment.locked && index < doc.segments.length - 1;
  const canSplit = !segment.locked && String(segment.source || "").length > 1;
  const splitAtCursor = () => {
    const sourceLength = String(segment.source || "").length;
    const targetLength = String(draft || "").length;
    const cursor = textareaRef?.current?.selectionStart;
    const ratio = targetLength > 0 && Number.isInteger(cursor) ? cursor / targetLength : 0.5;
    const at = Math.max(1, Math.min(sourceLength - 1, Math.round(sourceLength * ratio)));
    onSplit(at);
  };
  const onKeyDown = (event) => {
    const mod = event.metaKey || event.ctrlKey;
    if (mod && event.key.toLowerCase() === "z") {
      if (canUndo || canRedo) {
        event.preventDefault();
        if (event.shiftKey) onRedo();
        else onUndo();
      }
    } else if (mod && event.key.toLowerCase() === "y") {
      if (canRedo) {
        event.preventDefault();
        onRedo();
      }
    } else if (mod && event.key === "Enter") {
      event.preventDefault();
      onConfirm();
    } else if (mod && event.altKey && event.key.toLowerCase() === "t") {
      event.preventDefault();
      defineTerm();
    } else if (mod && event.key.toLowerCase() === "s") {
      event.preventDefault();
      onSave();
    } else if (event.altKey && event.key === "ArrowDown") {
      event.preventDefault();
      onNext();
    } else if (event.altKey && event.key === "ArrowUp") {
      event.preventDefault();
      onPrev();
    }
  };
  const [termPick, setTermPick] = useState({ source: "", target: "" });
  const [termMenu, setTermMenu] = useState(null);
  const [exportMenu, setExportMenu] = useState(false);
  const [exportPos, setExportPos] = useState(null);
  const captureSourcePick = () => {
    const selection = typeof window !== "undefined" && window.getSelection ? window.getSelection() : null;
    const text = selection ? String(selection).replace(/\s+/g, " ").trim() : "";
    if (text) setTermPick((current) => ({ ...current, source: text.slice(0, 200) }));
    setTermMenu(null);
  };
  const captureTargetPick = (event) => {
    const element = event.currentTarget;
    if (Number.isInteger(element.selectionStart)) onCaret?.(element.selectionStart);
    const text = String(element.value || "").slice(element.selectionStart, element.selectionEnd).replace(/\s+/g, " ").trim();
    if (text) setTermPick((current) => ({ ...current, target: text.slice(0, 200) }));
    setTermMenu(null);
  };
  const openTermMenu = (event) => {
    event.preventDefault();
    setTermMenu({ x: event.clientX, y: event.clientY });
  };
  const defineTerm = () => {
    setTermMenu(null);
    onDefineTerm(termPick);
  };
  const clampMenu = (value, limit, size) => Math.max(8, Math.min(value, Math.max(8, limit - size)));
  const menuLeft = termMenu ? clampMenu(termMenu.x, typeof window === "undefined" ? 1280 : window.innerWidth, 236) : 0;
  const menuTop = termMenu ? clampMenu(termMenu.y, typeof window === "undefined" ? 800 : window.innerHeight, 96) : 0;
  useEffect(() => {
    if (!exportMenu) return void 0;
    const closeMenu = () => setExportMenu(false);
    const onMenuKey = (event) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("mousedown", closeMenu);
    window.addEventListener("keydown", onMenuKey);
    return () => {
      window.removeEventListener("mousedown", closeMenu);
      window.removeEventListener("keydown", onMenuKey);
    };
  }, [exportMenu]);
  useEffect(() => {
    if (!termMenu) return void 0;
    const closeMenu = () => setTermMenu(null);
    const onMenuKey = (event) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("mousedown", closeMenu);
    window.addEventListener("scroll", closeMenu, true);
    window.addEventListener("keydown", onMenuKey);
    return () => {
      window.removeEventListener("mousedown", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
      window.removeEventListener("keydown", onMenuKey);
    };
  }, [termMenu]);
  const [inboxHelp, setInboxHelp] = useState(false);
  const inboxDoc = doc.projectId === "project_inbox";
  const canEditLang = Boolean(onLanguagePair) && (!doc.projectId || inboxDoc);
  return h(
    "div",
    { className: "cait-editor-col" },
    h(
      "div",
      { className: "cait-doc-head" },
      h("h2", { className: "cait-doc-title", title: doc.name }, doc.name),
      h(
        "div",
        { className: "cait-doc-meta" },
        h(
          "button",
          {
            type: "button",
            className: canEditLang ? "cait-langchip cait-langchip-btn" : "cait-langchip",
            disabled: !canEditLang,
            title: canEditLang ? t("editor.changeLang") : "",
            onClick: canEditLang ? () => onLanguagePair(doc) : void 0
          },
          doc.sourceLang
        ),
        h(Icon, { name: "arrowRight", size: 11 }),
        h(
          "button",
          {
            type: "button",
            className: canEditLang ? "cait-langchip cait-langchip-btn" : "cait-langchip",
            disabled: !canEditLang,
            title: canEditLang ? t("editor.changeLang") : "",
            onClick: canEditLang ? () => onLanguagePair(doc) : void 0
          },
          doc.targetLang
        ),
        h("span", { className: "cait-doc-pct" }, `${progress.percent}%`),
        inboxDoc ? null : h(
          "button",
          {
            className: "cait-linkbtn cait-brieflink",
            onClick: onOpenBrief,
            title: doc.brief ? t("panel.briefHint") : t("brief.empty")
          },
          h(Icon, { name: "file", size: 11 }),
          t("editor.brief"),
          doc.brief ? h("span", { className: "cait-briefdot" }) : null
        ),
        inboxDoc ? null : h(
          "button",
          {
            className: "cait-linkbtn cait-projectlink",
            onClick: onOpenProjectPreset,
            title: t("panel.projectPresetHint")
          },
          h(Icon, { name: "folder", size: 11 }),
          t("editor.projectBrief")
        ),
        inboxDoc ? null : h(
          "button",
          {
            className: "cait-linkbtn",
            onClick: onOpenResources,
            title: t("resources.hint")
          },
          h(Icon, { name: "database", size: 11 }),
          t("editor.resources")
        ),
        h(
          "button",
          {
            className: "cait-linkbtn",
            onClick: onOpenAnalysis,
            title: t("analysis.hint")
          },
          h(Icon, { name: "chart", size: 11 }),
          t("editor.analysis")
        ),
        inboxDoc ? h(
          "button",
          {
            className: "cait-linkbtn cait-movebtn",
            onClick: () => onMoveDoc?.(doc),
            title: t("editor.moveDocHint")
          },
          h(Icon, { name: "folder", size: 11 }),
          t("editor.moveDoc")
        ) : null,
        inboxDoc ? h(
          "span",
          { className: "cait-export-wrap" },
          h(
            "button",
            {
              className: "cait-linkbtn",
              onClick: (event) => {
                event.stopPropagation();
                if (!exportMenu) {
                  const rect = event.currentTarget.getBoundingClientRect();
                  setExportPos({
                    top: rect.bottom + 4,
                    left: Math.max(8, rect.right - 172)
                  });
                }
                setExportMenu((open) => !open);
              },
              title: t("editor.exportHint")
            },
            h(Icon, { name: "download", size: 11 }),
            t("editor.export")
          ),
          exportMenu ? h(
            "div",
            {
              className: "cait-export-menu",
              style: exportPos || void 0,
              onMouseDown: (event) => event.stopPropagation()
            },
            DOC_EXPORT_FORMATS.map(
              ([format, key]) => h(
                "button",
                {
                  key: format,
                  className: "cait-export-item",
                  onClick: () => {
                    setExportMenu(false);
                    onExport?.(doc.id, format);
                  }
                },
                h(Icon, { name: "download", size: 12 }),
                t(key)
              )
            )
          ) : null
        ) : null,
        inboxDoc ? null : h(
          "button",
          {
            className: "cait-linkbtn",
            onClick: onOpenProjectDetail,
            title: t("panel.projectDetailHint")
          },
          h(Icon, { name: "file", size: 11 }),
          t("editor.projectDetail")
        )
      )
    ),
    h(
      "div",
      { className: "cait-seg-head" },
      h(
        "span",
        { className: "cait-seg-label" },
        `${t("editor.segment")} ${index + 1} / ${doc.segments.length}`
      ),
      h(
        "span",
        { className: "cait-seg-flags" },
        h(
          "button",
          {
            className: `cait-linkbtn ${segment.locked ? "active" : ""}`,
            onClick: onToggleLock,
            title: segment.locked ? t("editor.unlock") : t("editor.lock"),
            "aria-pressed": Boolean(segment.locked)
          },
          h(Icon, { name: segment.locked ? "unlock" : "lock", size: 11 }),
          segment.locked ? t("editor.locked") : t("editor.lock")
        ),
        h(
          "button",
          {
            className: "cait-linkbtn cait-notelink",
            onClick: onOpenNotes,
            title: t("notes.hint")
          },
          h(Icon, { name: "message", size: 11 }),
          t("editor.notes"),
          noteCount ? h("span", { className: "cait-notecount" }, String(noteCount)) : null
        ),
        qaRisk ? h(
          "span",
          {
            className: `cait-riskchip ${qaRisk.risk}`,
            title: qaRisk.codes.map((code) => t(`qa.code.${code}`)).join(" · ")
          },
          `${t("qa.risk")} · ${t(`qa.${qaRisk.risk}`)}`
        ) : null,
        h("span", { className: `cait-badge ${segment.status}` }, statusLabel)
      )
    ),
    h(
      "div",
      { className: "cait-review" },
      h(
        "section",
        { className: "cait-revcol cait-rev-src" },
        h(
          "div",
          { className: "cait-labelrow" },
          h("span", { className: "cait-label" }, t("editor.source")),
          h(
            "button",
            {
              className: "cait-minibtn cait-copy-btn",
              type: "button",
              title: t("panel.copy"),
              onClick: () => onCopy(segment.source || "")
            },
            h(Icon, { name: "copy", size: 12 })
          ),
          onEditSource && !segment.locked ? h(
            "button",
            {
              className: "cait-minibtn cait-copy-btn",
              type: "button",
              title: t("editor.editSource"),
              onClick: () => {
                setSourceDraft(segment.source || "");
                setEditingSource(true);
              }
            },
            h(Icon, { name: "pencil", size: 12 })
          ) : null,
          h("span", { className: "cait-langchip" }, doc.sourceLang),
          detail?.sameAsTarget ? h(
            "span",
            {
              className: "cait-langchip cait-same-lang",
              title: t("editor.sameLangTip")
            },
            h(Icon, { name: "alert", size: 11 }),
            t("editor.sameLangTag")
          ) : null
        ),
        editingSource ? h(
          "div",
          { className: "cait-source-edit" },
          h("textarea", {
            className: "cait-formtext",
            rows: 4,
            value: sourceDraft,
            autoFocus: true,
            onChange: (event) => setSourceDraft(event.target.value),
            onKeyDown: (event) => {
              if (event.key === "Escape") setEditingSource(false);
              if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                const next = sourceDraft.trim();
                if (!next) return;
                setEditingSource(false);
                onEditSource(index, next);
              }
            }
          }),
          h(
            "div",
            { className: "cait-source-edit-actions" },
            h("p", { className: "cait-modal-hint" }, t("editor.editSourceHint")),
            h(
              "button",
              { className: "cait-btn cait-btn-ghost cait-btn-sm", type: "button", onClick: () => setEditingSource(false) },
              t("panel.cancel")
            ),
            h(
              "button",
              {
                className: "cait-btn cait-btn-primary cait-btn-sm",
                type: "button",
                disabled: !sourceDraft.trim(),
                onClick: () => {
                  const next = sourceDraft.trim();
                  if (!next) return;
                  setEditingSource(false);
                  onEditSource(index, next);
                }
              },
              t("editor.editSourceSave")
            )
          )
        ) : h(
          "div",
          {
            className: "cait-source-text",
            onMouseUp: captureSourcePick,
            onKeyUp: captureSourcePick,
            onContextMenu: openTermMenu
          },
          highlightSource(segment.source, hits)
        ),
        hits.length ? h(
          "div",
          { className: "cait-hitrow" },
          hits.map(
            (hit) => h(
              "button",
              {
                key: hit.id,
                className: "cait-chip cait-chip-action",
                onClick: () => onApplyTerm(hit),
                title: hit.note || `${hit.term} → ${hit.target}`
              },
              h(Icon, { name: "book", size: 11 }),
              `${hit.term} → ${hit.target}`
            )
          )
        ) : null
      ),
      inboxDoc ? h(
        "div",
        { className: "cait-revcol cait-rev-sugg cait-ai-col" },
        h(
          "section",
          { className: "cait-card cait-ai-card is-open" },
          h(
            "div",
            { className: "cait-ai-title" },
            h("span", { className: "cait-card-pill" }, t("editor.suggestion")),
            baselineText ? h(
              "span",
              { className: "cait-ai-tools" },
              h(
                "button",
                { className: "cait-minibtn", type: "button", onClick: () => onCopy(baselineText) },
                t("panel.copy")
              )
            ) : null
          ),
          baselineText ? h("div", { className: "cait-suggest-text" }, baselineText) : h("div", { className: "cait-suggest-empty" }, t("editor.noSuggestion")),
          h("div", { className: "cait-rev-hint" }, t("editor.baselineHint"))
        ),
        h(
          "div",
          { className: "cait-inbox-ai-hint" },
          h(Icon, { name: "sparkles", size: 12 }),
          h("span", null, t("editor.inboxAiNote")),
          h(
            "button",
            {
              type: "button",
              className: `cait-tipbtn${inboxHelp ? " is-open" : ""}`,
              onClick: () => setInboxHelp((open) => !open),
              "aria-expanded": inboxHelp
            },
            h(Icon, { name: "alert", size: 11 }),
            h("span", null, t("common.remind"))
          ),
          inboxHelp ? h("div", { className: "cait-tipbody" }, h("p", null, t("editor.inboxAiTip"))) : null
        )
      ) : h(
        "section",
        { className: "cait-revcol cait-rev-sugg cait-ai-col" },
        featureOn("suggestion") ? h(
          "section",
          { className: `cait-card cait-ai-card${openCards["suggestion"] ? " is-open" : ""}` },
          cardHead(
            "suggestion",
            t("editor.suggestion"),
            h(
              "span",
              { className: "cait-ai-tools" },
              baselineText ? h(
                "button",
                {
                  className: "cait-minibtn",
                  type: "button",
                  onClick: () => onCopy(baselineText)
                },
                t("panel.copy")
              ) : null,
              segment.suggestion ? h(
                "button",
                {
                  className: "cait-minibtn",
                  type: "button",
                  onClick: onAdopt,
                  disabled: Boolean(busy) || draft.trim() === segment.suggestion,
                  title: t("editor.adoptHint")
                },
                t("editor.adopt")
              ) : null
            )
          ),
          baselineText ? h("div", { className: "cait-suggest-text" }, baselineText) : h("div", { className: "cait-suggest-empty" }, t("editor.noSuggestion")),
          h(
            "div",
            { className: "cait-rev-hint" },
            segment.suggestion ? t("editor.adoptHint") : t("editor.baselineHint")
          )
        ) : null,
        featureOn("revise") ? h(
          "section",
          { className: `cait-card cait-ai-card${openCards["revise"] ? " is-open" : ""}` },
          cardHead(
            "revise",
            t("editor.revise"),
            revise ? h(
              "span",
              { className: "cait-ai-tools" },
              h(
                "button",
                {
                  className: "cait-minibtn",
                  type: "button",
                  onClick: () => onCopy(revise.text)
                },
                t("panel.copy")
              ),
              h(
                "button",
                {
                  className: "cait-minibtn",
                  type: "button",
                  onClick: onAdoptRevise,
                  disabled: Boolean(busy) || draft.trim() === revise.text,
                  title: t("editor.adoptHint")
                },
                t("editor.adopt")
              )
            ) : null
          ),
          h("p", { className: "cait-mt-hint" }, t("editor.reviseHint")),
          h(
            "button",
            {
              className: "cait-btn cait-btn-primary cait-ai-run",
              type: "button",
              onClick: onRevise,
              disabled: Boolean(busy) || Boolean(reviseBusy)
            },
            reviseBusy ? h(Spinner) : h(Icon, { name: "sparkles", size: 14 }),
            reviseBusy ? t("editor.revising") : t("editor.reviseRun")
          ),
          reviseError ? h("div", { className: "cait-mt-error" }, reviseError) : null,
          revise ? h("div", { className: "cait-suggest-text" }, revise.text) : null,
          revise ? h(
            "div",
            { className: "cait-rev-hint" },
            t("editor.reviseAt", {
              time: stamp(revise.at),
              model: revise.model || ""
            })
          ) : null
        ) : null,
        featureOn("review") ? h(
          "section",
          { className: `cait-card cait-ai-card${openCards["review"] ? " is-open" : ""}` },
          cardHead(
            "review",
            t("editor.reviewTitle"),
            segmentVerdict ? h(
              "button",
              {
                className: "cait-minibtn",
                type: "button",
                onClick: onCloseReviewSegment
              },
              t("panel.reviewClear")
            ) : null
          ),
          h("p", { className: "cait-mt-hint" }, t("editor.reviewHint")),
          h("textarea", {
            className: "cait-input cait-review-paste",
            value: pasteText,
            placeholder: t("panel.reviewPaste"),
            onChange: (event) => setPasteText(event.target.value),
            rows: 2
          }),
          h(
            "button",
            {
              className: "cait-btn cait-btn-primary cait-ai-run",
              type: "button",
              onClick: () => onRunReviewSegment(pasteText),
              disabled: Boolean(busy) || Boolean(segmentReview?.busy)
            },
            segmentReview?.busy ? h(Spinner) : h(Icon, { name: "check", size: 14 }),
            segmentReview?.busy ? t("panel.reviewRunning") : t("panel.reviewRun")
          ),
          segmentReview?.error ? h("div", { className: "cait-mt-error" }, segmentReview.error) : null,
          segmentVerdict ? (() => {
            const clean = segmentVerdict.severity === "none" || !segmentVerdict.message && !segmentVerdict.suggestion;
            return h(
              "div",
              { className: "cait-review-result" },
              h(
                "div",
                { className: "cait-labelrow" },
                h(
                  "span",
                  { className: "cait-label" },
                  clean ? t("panel.reviewClean") : t("editor.reviewIssue", { code: segmentVerdict.code })
                ),
                h(
                  "span",
                  { className: "cait-meta" },
                  segmentVerdict.latencyMs ? t("editor.reviewMs", { ms: segmentVerdict.latencyMs }) : ""
                )
              ),
              segmentVerdict.message ? h("p", { className: "cait-mt-text" }, segmentVerdict.message) : null,
              clean ? null : h("textarea", {
                className: "cait-input cait-review-edit",
                value: reviewText,
                onChange: (event) => setReviewText(event.target.value),
                rows: 3
              }),
              h(
                "div",
                { className: "cait-ai-tools" },
                h(
                  "button",
                  {
                    className: "cait-minibtn",
                    type: "button",
                    onClick: () => onCopy(reviewText || segmentVerdict.suggestion || "")
                  },
                  t("panel.copy")
                ),
                clean ? null : h(
                  "button",
                  {
                    className: "cait-minibtn",
                    type: "button",
                    onClick: () => onApplyReviewSegment(reviewText)
                  },
                  t("panel.reviewApply")
                )
              ),
              clean ? null : h("p", { className: "cait-mt-hint" }, t("editor.reviewNote"))
            );
          })() : h("p", { className: "cait-empty-note" }, t("editor.reviewEmpty"))
        ) : null
      ),
      h(
        "section",
        { className: "cait-revcol cait-rev-target" },
        h(
          "div",
          { className: "cait-labelrow" },
          h("span", { className: "cait-label" }, t("editor.target")),
          h(
            "button",
            {
              className: "cait-minibtn cait-copy-btn",
              type: "button",
              title: t("panel.copy"),
              onClick: () => onCopy(draft || "")
            },
            h(Icon, { name: "copy", size: 12 })
          ),
          h(
            "span",
            { className: "cait-meta" },
            `${charCount} ${t("editor.chars")}${dirty ? ` · ${t("editor.unsaved")}` : ""}`
          )
        ),
        detail?.sameAsTarget ? h(
          "div",
          { className: "cait-same-hint" },
          h(Icon, { name: "alert", size: 12 }),
          h("span", null, t("editor.sameLangHint")),
          h(
            "button",
            {
              type: "button",
              className: "cait-minibtn cait-same-hint-btn",
              disabled: Boolean(busy) || Boolean(segment.locked),
              onClick: () => onCopySource(index)
            },
            t("editor.copySource")
          )
        ) : null,
        h("textarea", {
          ref: textareaRef,
          className: "cait-textarea",
          value: draft,
          onChange: (event) => setDraft(event.target.value),
          onKeyDown,
          onMouseUp: captureTargetPick,
          onKeyUp: captureTargetPick,
          onSelect: (event) => onCaret?.(event.currentTarget.selectionStart),
          onContextMenu: openTermMenu,
          readOnly: Boolean(segment.locked),
          placeholder: t("editor.targetPlaceholder"),
          spellCheck: false,
          rows: 8
        })
      )
    ),
    h(
      "div",
      { className: "cait-actionbar" },
      h(
        "button",
        {
          className: "cait-btn cait-btn-primary",
          onClick: onConfirm,
          disabled: Boolean(busy) || Boolean(segment.locked) || !draft.trim()
        },
        busy === "confirm" ? h(Spinner) : h(Icon, { name: "check", size: 14 }),
        inboxDoc ? t("editor.confirmDraft") : detail?.sameAsTarget ? segment.status === "confirmed" ? t("editor.updateNoTm") : t("editor.confirmNoTm") : segment.status === "confirmed" ? t("editor.update") : t("editor.confirm")
      ),
      segment.status === "confirmed" ? h(
        "button",
        {
          className: "cait-btn cait-btn-ghost",
          onClick: onUnconfirm,
          disabled: Boolean(busy) || Boolean(segment.locked),
          title: t("editor.unconfirmHint")
        },
        h(Icon, { name: "refresh", size: 13 }),
        t("editor.unconfirm")
      ) : null,
      h(
        "button",
        { className: "cait-btn", onClick: onNext, disabled: Boolean(busy) },
        t("editor.next"),
        h(Icon, { name: "chevronRight", size: 13 })
      ),
      h(
        "button",
        { className: "cait-btn cait-btn-ghost", onClick: onPrev, disabled: Boolean(busy) },
        h(Icon, { name: "chevronLeft", size: 13 }),
        t("editor.prev")
      ),
      isSubtitle ? h(
        "div",
        { className: "cait-subbar" },
        h(
          "span",
          { className: "cait-subtime" },
          `${formatCue(cueStart)} → ${formatCue(cueEnd)}`
        ),
        h("input", {
          className: "cait-suboffset",
          type: "number",
          step: "0.1",
          value: shiftSeconds,
          onChange: (event) => setShiftSeconds(event.target.value),
          title: t("editor.shiftHint")
        }),
        h(
          "button",
          {
            className: "cait-btn cait-btn-ghost",
            onClick: () => onShiftSubtitles(Math.round(Number(shiftSeconds) * 1e3)),
            disabled: Boolean(busy) || Boolean(segment.locked) || !Number.isFinite(Number(shiftSeconds))
          },
          t("editor.shift")
        ),
        h(
          "button",
          {
            className: "cait-btn cait-btn-ghost",
            onClick: onMergeCue,
            disabled: Boolean(busy) || Boolean(segment.locked) || index >= doc.segments.length - 1
          },
          t("editor.mergeCue")
        ),
        h(
          "button",
          {
            className: "cait-btn cait-btn-ghost",
            onClick: () => onSplitCue(Math.round((cueStart + cueEnd) / 2)),
            disabled: Boolean(busy) || Boolean(segment.locked) || !(cueEnd > cueStart)
          },
          t("editor.splitCue")
        )
      ) : [
        h(
          "button",
          {
            key: "merge",
            className: "cait-btn cait-btn-ghost",
            onClick: (event) => onMerge(event),
            disabled: Boolean(busy) || !canMerge,
            title: t("editor.mergeHint")
          },
          t("editor.merge")
        ),
        h(
          "button",
          {
            key: "split",
            className: "cait-btn cait-btn-ghost",
            onClick: splitAtCursor,
            disabled: Boolean(busy) || !canSplit,
            title: t("editor.splitHint")
          },
          t("editor.split")
        )
      ],
      h(
        "button",
        {
          className: "cait-iconbtn",
          onClick: onUndo,
          disabled: Boolean(busy) || !canUndo,
          title: t("editor.undo"),
          "aria-label": t("editor.undo")
        },
        "↶"
      ),
      h(
        "button",
        {
          className: "cait-iconbtn",
          onClick: onRedo,
          disabled: Boolean(busy) || !canRedo,
          title: t("editor.redo"),
          "aria-label": t("editor.redo")
        },
        "↷"
      ),
      h(
        "button",
        {
          className: "cait-iconbtn cait-savebtn",
          onClick: onSave,
          disabled: Boolean(busy) || Boolean(segment.locked) || !dirty,
          title: t("editor.save")
        },
        h(Icon, { name: "save", size: 14 })
      ),
      h("span", { className: "cait-hint" }, t("editor.hint"))
    ),
    termMenu ? h(
      "div",
      {
        className: "cait-termmenu",
        onMouseDown: (event) => event.stopPropagation(),
        style: {
          position: "fixed",
          left: menuLeft,
          top: menuTop,
          zIndex: 60
        }
      },
      h(
        "button",
        {
          className: "cait-minibtn",
          onClick: defineTerm,
          disabled: !termPick.source && !termPick.target
        },
        t("term.menuItem")
      ),
      h(
        "div",
        { className: "cait-hint" },
        termPick.source || termPick.target ? (termPick.source || "…") + " → " + (termPick.target || "…") : t("term.menuHint")
      )
    ) : null,
    h(
      "div",
      { className: "cait-editor-foot" },
      remaining === 0 ? h(
        "span",
        { className: "cait-donechip" },
        h(Icon, { name: "check", size: 11 }),
        t("editor.done")
      ) : h("span", null, `${remaining} ${t("editor.remaining")}`),
      segment.confirmedAt ? h(
        "span",
        null,
        `${t("editor.confirmedAt")} ${new Date(segment.confirmedAt).toLocaleString()}`
      ) : null
    )
  );
}
function TmMatchCard({ t, match, onApply, onEdit, onDelete, busy }) {
  const matchType = match.matchType || (match.exact ? "exact" : "low_fuzzy");
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(match.target);
  useEffect(() => {
    setEditing(false);
    setValue(match.target);
  }, [match.id, match.target]);
  const save = async () => {
    if (!value.trim()) return;
    const ok = await onEdit({ id: match.id, target: value });
    if (ok) setEditing(false);
  };
  return h(
    "article",
    { className: "cait-card" },
    h(
      "div",
      { className: "cait-card-head" },
      h("span", { className: `cait-score ${matchType}` }, `${match.percent}%`),
      h("span", { className: "cait-score-label" }, t(`match.${matchType}`)),
      h(
        "div",
        { className: "cait-term-actions" },
        h("button", { className: "cait-minibtn", onClick: () => onApply(match) }, t("panel.apply")),
        h(
          "button",
          {
            className: "cait-minibtn",
            onClick: () => setEditing((current) => !current),
            disabled: Boolean(busy),
            title: t("panel.edit")
          },
          h(Icon, { name: "pencil", size: 11 })
        ),
        h(
          "button",
          {
            className: "cait-deletebtn",
            onClick: () => onDelete(match),
            disabled: Boolean(busy),
            title: t("panel.delete")
          },
          h(Icon, { name: "trash", size: 11 })
        )
      )
    ),
    h("p", { className: "cait-card-source" }, match.source),
    match.context ? h(
      "p",
      { className: "cait-card-context" },
      `${t("panel.contextPrev")} ${match.context.prev || "—"} · ${t("panel.contextNext")} ${match.context.next || "—"}`
    ) : null,
    editing ? h(
      "div",
      { className: "cait-tmedit" },
      h("textarea", {
        className: "cait-textarea cait-tmedit-input",
        value,
        rows: 3,
        autoFocus: true,
        onChange: (event) => setValue(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            save();
          }
          if (event.key === "Escape") setEditing(false);
        }
      }),
      h(
        "div",
        { className: "cait-formrow" },
        h(
          "button",
          {
            className: "cait-btn cait-btn-primary",
            onClick: save,
            disabled: Boolean(busy) || !value.trim()
          },
          t("panel.saveEntry")
        ),
        h(
          "button",
          { className: "cait-btn cait-btn-ghost", onClick: () => setEditing(false) },
          t("panel.cancel")
        )
      )
    ) : h("p", { className: "cait-card-target" }, match.target)
  );
}

// client/components/panels.js
function PreTranslatePane({ t, pre, progress, busy, inboxDoc, onStart, onCancel }) {
  const running = Boolean(pre?.running);
  const total = progress?.total || 0;
  const confirmed = progress?.confirmed || 0;
  const translated = progress?.translated || 0;
  const pending = Math.max(0, total - confirmed - translated);
  const done = pre?.done || 0;
  const percent = total ? Math.min(100, Math.round(done / total * 100)) : 0;
  const left = Math.max(0, total - done);
  const stopped = !running && (pre?.cancelled || (pre?.filled || 0) > 0);
  const stat = (label, value) => h(
    "div",
    { className: "cait-pre-stat" },
    h("span", { className: "cait-pre-stat-label" }, label),
    h("span", { className: "cait-pre-stat-value" }, value)
  );
  return h(
    "div",
    { className: "cait-pre-pane" },
    h(
      "div",
      { className: "cait-pre-stats" },
      stat(t("pretranslate.total"), total),
      stat(t("pretranslate.confirmed"), confirmed),
      stat(t("pretranslate.translated"), translated),
      stat(t("pretranslate.pending"), pending)
    ),
    running ? h(
      "div",
      null,
      h("div", { className: "cait-pre-bar" }, h("span", { style: { width: percent + "%" } })),
      h("div", { className: "cait-pre-line" }, t("pretranslate.running") + " " + done + "/" + total)
    ) : null,
    stopped && !running ? h(
      "div",
      { className: "cait-pre-line" },
      t("pretranslate.stopped", { filled: pre?.filled || 0, left })
    ) : null,
    !running && pre?.failed ? h("div", { className: "cait-pre-line" }, t("pretranslate.failedLine", { count: pre.failed })) : null,
    inboxDoc ? h("div", { className: "cait-pre-line" }, t("pretranslate.inboxHint")) : null,
    h(
      "div",
      { className: "cait-pre-actions" },
      running ? h(
        "button",
        { type: "button", className: "cait-btn cait-btn-ghost", onClick: onCancel },
        t("pretranslate.cancel")
      ) : h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-primary",
          disabled: Boolean(busy) || !pending,
          onClick: onStart
        },
        h(Icon, { name: "sparkles", size: 13 }),
        stopped ? t("pretranslate.continue") : t("pretranslate.begin")
      )
    )
  );
}
function CatPanel({
  t,
  doc,
  data,
  settings,
  mtRoutes,
  tab,
  setTab,
  tmQuery,
  setTmQuery,
  tmResults,
  tmError,
  onApplyTm,
  onEditTm,
  onDeleteTm,
  onImportTmx,
  onClearTm,
  onApplyTerm,
  onImportGlossary,
  onExportGlossary,
  onOpenIo,
  onClearGlossary,
  segmentReview,
  onReviewSegment,
  onApplySegmentReview,
  onCloseSegmentReview,
  onCopy,
  onSearchLibrary,
  qa,
  onRefreshQa,
  onJumpQa,
  onFixQa,
  review,
  reviewBusy,
  reviewIssues,
  reviewCounts,
  visibleReviewIssues,
  reviewFilter,
  onSetReviewFilter,
  onReview,
  onCancelReview,
  onApplyReview,
  onReviewState,
  onExportReview,
  onClearReview,
  concordance,
  concordanceQuery,
  setConcordanceQuery,
  onConcordance,
  onApplyConcordance,
  busy,
  inboxDoc = false,
  rail = false,
  onToggleRail = null,
  pre,
  onStartPreTranslate,
  onCancelPreTranslate,
  onOpenReplace,
  onOpenBatch
}) {
  const tmxInput = useRef(null);
  const glossaryInput = useRef(null);
  const [exportFormat, setExportFormat] = useState("tbx");
  useEffect(() => {
    if (tab === "mt") setTab("tm");
  }, [tab, setTab]);
  const current = doc.current;
  const tmMatches = tmResults?.matches ?? current?.tmMatches ?? [];
  const hits = current?.glossaryHits ?? [];
  const [collapsed, setCollapsed] = useState(false);
  const [mountsHelp, setMountsHelp] = useState(false);
  useEffect(() => {
    setCollapsed(false);
  }, [tab]);
  const pickTab = (key) => {
    if (key === tab && !collapsed) {
      setCollapsed(true);
      return;
    }
    setCollapsed(false);
    if (key !== tab) setTab(key);
  };
  if (rail) {
    const railTabs = [
      ["pre", "sparkles", t("pretranslate.start")],
      ["tm", "book", t("panel.tm")],
      ["glossary", "database", t("panel.glossary")],
      ["concordance", "search", t("panel.concordance")],
      ["qa", "alert", t("panel.qa")]
    ];
    return h(
      "aside",
      { className: "cait-cat is-rail" },
      h(
        "button",
        {
          type: "button",
          className: "cait-rail-toggle",
          title: t("panel.expand"),
          "aria-label": t("panel.expand"),
          onClick: () => onToggleRail?.()
        },
        h(Icon, { name: "chevronLeft", size: 15 })
      ),
      railTabs.map(
        ([key, icon, label]) => h(
          "button",
          {
            key,
            type: "button",
            className: `cait-rail-btn${tab === key ? " is-active" : ""}`,
            title: label,
            "aria-label": label,
            onClick: () => {
              setCollapsed(false);
              setTab(key);
              onToggleRail?.();
            }
          },
          h(Icon, { name: icon, size: 14 })
        )
      )
    );
  }
  return h(
    "aside",
    { className: "cait-cat" },
    h(
      "div",
      { className: "cait-cat-head" },
      h("span", { className: "cait-cat-title" }, t("panel.title")),
      inboxDoc ? h(
        "div",
        { className: "cait-cat-tipwrap" },
        h(
          "button",
          {
            type: "button",
            className: `cait-tipbtn${mountsHelp ? " is-open" : ""}`,
            onClick: () => setMountsHelp((open) => !open),
            title: t("panel.inboxMountsTip"),
            "aria-expanded": mountsHelp
          },
          h(Icon, { name: "alert", size: 11 }),
          h("span", null, t("common.remind"))
        ),
        mountsHelp ? h(
          "div",
          { className: "cait-tipbody" },
          h("strong", null, t("panel.inboxMountsTip")),
          h("p", null, t("panel.inboxMountsBody"))
        ) : null
      ) : null,
      h(
        "div",
        { className: "cait-cat-head-actions" },
        h(
          "button",
          {
            type: "button",
            className: "cait-iconbtn cait-cat-collapse",
            title: t("panel.collapse"),
            "aria-label": t("panel.collapse"),
            onClick: () => onToggleRail?.()
          },
          h(Icon, { name: "chevronRight", size: 13 })
        ),
        h(
          "button",
          {
            className: "cait-btn cait-libopen",
            onClick: () => onSearchLibrary(tab === "glossary" ? "glossary" : "tm", tab === "tm" ? tmQuery : ""),
            disabled: Boolean(busy),
            title: t("libraries.open")
          },
          h(Icon, { name: "database", size: 12 }),
          t("libraries.short")
        ),
        h("span", { className: "cait-live-dot", title: t("panel.live") })
      )
    ),
    h(
      "div",
      { className: "cait-tabs" },
      h(
        "button",
        {
          type: "button",
          className: `cait-tab cait-tab-action${tab === "pre" && !collapsed ? " active" : ""}`,
          title: t("pretranslate.title"),
          disabled: Boolean(busy),
          onClick: () => pickTab("pre")
        },
        h(Icon, { name: "sparkles", size: 13 }),
        t("pretranslate.start")
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-tab cait-tab-action",
          title: t("replace.open"),
          disabled: Boolean(busy),
          onClick: () => onOpenReplace?.()
        },
        h(Icon, { name: "search", size: 13 }),
        t("replace.open"),
        h("span", { className: "cait-tab-open" }, "↗")
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-tab cait-tab-action",
          title: t("batch.open"),
          disabled: Boolean(busy),
          onClick: () => onOpenBatch?.()
        },
        h(Icon, { name: "list", size: 13 }),
        t("batch.open")
      ),
      h(
        "button",
        { className: `cait-tab${tab === "tm" ? " active" : ""}`, onClick: () => pickTab("tm") },
        h(Icon, { name: "database", size: 13 }),
        t("panel.tm"),
        h("span", { className: "cait-count cait-count-tm" }, data.tm.count)
      ),
      h(
        "button",
        {
          className: `cait-tab${tab === "glossary" ? " active" : ""}`,
          onClick: () => pickTab("glossary")
        },
        h(Icon, { name: "book", size: 13 }),
        t("panel.glossary"),
        h("span", { className: "cait-count cait-count-glossary" }, data.glossary.length)
      ),
      h(
        "button",
        {
          className: `cait-tab${tab === "concordance" ? " active" : ""}`,
          onClick: () => pickTab("concordance")
        },
        h(Icon, { name: "search", size: 13 }),
        t("panel.concordance")
      ),
      h(
        "button",
        { className: `cait-tab${tab === "qa" ? " active" : ""}`, onClick: () => pickTab("qa") },
        h(Icon, { name: "alert", size: 13 }),
        t("panel.qa"),
        qa?.issueCount ? h("span", { className: "cait-count cait-count-qa" }, qa.issueCount) : null
      )
    ),
    collapsed ? null : h(
      "div",
      { className: "cait-tabbody" },
      tab === "pre" ? h(PreTranslatePane, {
        t,
        pre,
        progress: doc?.progress || {},
        busy,
        inboxDoc,
        onStart: onStartPreTranslate,
        onCancel: onCancelPreTranslate
      }) : tab === "tm" ? h(
        "div",
        null,
        h(
          "form",
          {
            className: "cait-search",
            onSubmit: (event) => {
              event.preventDefault();
              setTmQuery(tmQuery);
            }
          },
          h(Icon, { name: "search", size: 13 }),
          h("input", {
            value: tmQuery,
            onChange: (event) => {
              setTmQuery(event.target.value);
              if (tmResults) {
              }
            },
            placeholder: t("panel.searchPlaceholder"),
            "aria-label": t("panel.searchPlaceholder")
          }),
          h(
            "button",
            { className: "cait-iconbtn", type: "submit", title: t("panel.search") },
            h(Icon, { name: "arrowRight", size: 13 })
          )
        ),
        // The panel searches what is mounted; the library workspace
        // searches everything. This carries the typed query across.
        h(
          "div",
          { className: "cait-paneljump" },
          h(
            "button",
            {
              className: "cait-linkbtn",
              type: "button",
              onClick: () => onSearchLibrary("tm", tmQuery)
            },
            t("panel.searchInLibrary")
          )
        ),
        h(
          "div",
          { className: "cait-listhead" },
          h("span", null, tmResults ? t("panel.searchResults") : t("panel.currentMatches")),
          h("span", { className: "cait-count" }, tmError ? "!" : tmMatches.length)
        ),
        tmError ? h("div", { className: "cait-mt-error" }, tmError) : null,
        tmMatches.length ? tmMatches.map(
          (match) => h(TmMatchCard, {
            key: match.id,
            t,
            match,
            busy,
            onApply: onApplyTm,
            onEdit: onEditTm,
            onDelete: onDeleteTm
          })
        ) : h(
          "p",
          { className: "cait-empty-note" },
          tmResults ? t("panel.noMatches") : t("panel.noCurrentMatches")
        ),
        h("p", { className: "cait-mt-hint" }, t("panel.tmHint")),
        h(
          "div",
          { className: "cait-panel-foot" },
          h("input", {
            ref: tmxInput,
            type: "file",
            accept: ".tmx,application/xml,text/xml",
            hidden: true,
            onChange: (event) => {
              const file = event.target.files?.[0];
              if (file) onImportTmx(file);
              event.target.value = "";
            }
          }),
          h(
            "button",
            {
              className: "cait-btn",
              onClick: () => tmxInput.current?.click(),
              disabled: Boolean(busy)
            },
            h(Icon, { name: "download", size: 12 }),
            t("panel.importTmx")
          ),
          h(
            "button",
            {
              className: "cait-btn cait-btn-danger",
              onClick: onClearTm,
              disabled: Boolean(busy) || data.tm.count === 0
            },
            t("panel.clearTm")
          )
        )
      ) : null,
      tab === "glossary" ? h(
        "div",
        null,
        h(
          "div",
          { className: "cait-subhead" },
          h("span", null, t("panel.termHits")),
          h("span", { className: "cait-count" }, hits.length)
        ),
        hits.length ? h(
          "div",
          { className: "cait-hitrow", style: { marginTop: 0, marginBottom: 10 } },
          hits.map(
            (hit) => h(
              "button",
              {
                key: hit.id,
                className: "cait-chip cait-chip-action",
                onClick: () => onApplyTerm(hit),
                title: hit.note || hit.target
              },
              `${hit.term} → ${hit.target}${hit.forbidden ? ` · ${t("panel.termForbidden")}` : hit.preferred ? ` · ${t("panel.termPreferred")}` : ""}`
            )
          )
        ) : h("p", { className: "cait-empty-note" }, t("panel.noHits")),
        // The panel is a per-segment view: whole-library browsing,
        // adding and editing live on the library page, so the panel
        // stays short instead of dumping the mounted glossary.
        h("p", { className: "cait-mt-hint" }, t("panel.glossaryMatchesOnly")),
        h(
          "div",
          { className: "cait-panel-foot" },
          h(
            "button",
            {
              className: "cait-btn",
              onClick: () => onSearchLibrary("glossary", ""),
              disabled: Boolean(busy)
            },
            h(Icon, { name: "book", size: 12 }),
            t("panel.viewAll")
          )
        ),
        h(
          "div",
          { className: "cait-panel-foot" },
          h("input", {
            ref: glossaryInput,
            type: "file",
            accept: ".csv,.tsv,.txt",
            hidden: true,
            onChange: (event) => {
              const file = event.target.files?.[0];
              if (file) onImportGlossary(file);
              event.target.value = "";
            }
          }),
          h(
            "button",
            {
              className: "cait-btn",
              onClick: () => onOpenIo?.("import"),
              disabled: Boolean(busy)
            },
            h(Icon, { name: "download", size: 12 }),
            t("panel.importCsv")
          ),
          h(
            "button",
            {
              className: "cait-btn",
              onClick: () => onOpenIo?.("export"),
              disabled: Boolean(busy) || data.glossary.length === 0,
              title: t("library.export")
            },
            h(Icon, { name: "upload", size: 12 }),
            t("library.export")
          ),
          h(
            "button",
            {
              className: "cait-btn cait-btn-danger",
              onClick: onClearGlossary,
              disabled: Boolean(busy) || data.glossary.length === 0
            },
            t("panel.clearGlossary")
          )
        )
      ) : null,
      tab === "qa" ? h(
        "div",
        null,
        h(
          "div",
          { className: "cait-subhead" },
          h("span", null, t("qa.title")),
          h(
            "div",
            { className: "cait-subhead-actions" },
            h(
              "button",
              {
                className: "cait-btn cait-btn-primary",
                onClick: () => onReview("page"),
                disabled: Boolean(busy) || Boolean(reviewBusy),
                title: t("qa.reviewPageHint")
              },
              h(Icon, { name: "sparkles", size: 12 }),
              reviewBusy ? t("qa.reviewing") : t("qa.reviewPage")
            ),
            h(
              "button",
              {
                className: "cait-linkbtn",
                onClick: () => onReview("risk"),
                disabled: Boolean(busy) || Boolean(reviewBusy) || (qa?.risks || []).every((item) => item.risk !== "high"),
                title: t("qa.reviewRiskHint")
              },
              t("qa.reviewRisk", {
                count: (qa?.risks || []).filter((item) => item.risk === "high").length
              })
            ),
            h(
              "button",
              { className: "cait-linkbtn", onClick: onRefreshQa, disabled: Boolean(busy) },
              h(Icon, { name: "refresh", size: 12 }),
              t("qa.refresh")
            )
          )
        ),
        qa ? h(
          "div",
          null,
          h(
            "div",
            { className: "cait-riskcounts" },
            ["high", "medium", "low"].map(
              (level) => h(
                "span",
                { key: level, className: `cait-riskcount ${level}` },
                `${t(`qa.${level}`)} ${qa.riskCounts?.[level] || 0}`
              )
            )
          ),
          (qa.risks || []).length ? qa.risks.map((item) => {
            const segment = doc.segments[item.index];
            const codes = (item.codes || []).map((code) => t(`qa.code.${code}`)).join(" · ");
            return h(
              "div",
              {
                key: item.index,
                className: `cait-riskrow ${item.risk}`,
                role: "button",
                tabIndex: 0,
                onClick: () => onJumpQa(item.index),
                onKeyDown: (event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onJumpQa(item.index);
                  }
                },
                title: codes
              },
              h("span", { className: "cait-riskrow-index" }, `${item.index + 1}`),
              h(
                "div",
                { className: "cait-riskrow-body" },
                h("span", { className: "cait-riskrow-source" }, segment?.source || ""),
                h("span", { className: "cait-riskrow-codes" }, codes),
                onFixQa ? h(
                  "div",
                  { className: "cait-riskactions" },
                  h(
                    "button",
                    {
                      className: "cait-riskaction",
                      onClick: (event) => {
                        event.stopPropagation();
                        onFixQa(item, "copy-source");
                      },
                      disabled: Boolean(busy)
                    },
                    t("qa.fixCopy")
                  ),
                  h(
                    "button",
                    {
                      className: "cait-riskaction",
                      onClick: (event) => {
                        event.stopPropagation();
                        onFixQa(item, "clear");
                      },
                      disabled: Boolean(busy)
                    },
                    t("qa.fixClear")
                  ),
                  item.termTarget ? h(
                    "button",
                    {
                      className: "cait-riskaction",
                      onClick: (event) => {
                        event.stopPropagation();
                        onFixQa(item, "term");
                      },
                      disabled: Boolean(busy)
                    },
                    t("qa.fixTerm")
                  ) : null
                ) : null
              ),
              h(Icon, { name: "chevronRight", size: 12 })
            );
          }) : h("p", { className: "cait-empty-note" }, t("qa.empty"))
        ) : h("p", { className: "cait-empty-note" }, t("qa.loading")),
        review || reviewIssues.length ? h(
          "div",
          { className: "cait-reviewlist" },
          h(
            "div",
            { className: "cait-listhead" },
            t("qa.reviewTitle"),
            h(
              "span",
              { className: "cait-reviewmeta" },
              review ? h(
                "span",
                { className: "cait-muted" },
                t("qa.reviewProgress", { done: review.done, total: review.total })
              ) : null,
              review && review.running ? h(
                "button",
                { className: "cait-linkbtn", onClick: onCancelReview },
                t("qa.reviewCancel")
              ) : null,
              reviewIssues.length ? h(
                "button",
                {
                  className: "cait-linkbtn",
                  onClick: () => onExportReview("csv"),
                  title: t("qa.reviewExportCsvHint")
                },
                h(Icon, { name: "download", size: 12 }),
                t("qa.reviewExportCsv")
              ) : null,
              reviewIssues.length ? h(
                "button",
                {
                  className: "cait-linkbtn",
                  onClick: () => onExportReview("markdown"),
                  title: t("qa.reviewExportMarkdownHint")
                },
                h(Icon, { name: "download", size: 12 }),
                t("qa.reviewExportMarkdown")
              ) : null,
              reviewIssues.length ? h(
                "button",
                { className: "cait-linkbtn", onClick: onClearReview },
                t("qa.reviewClear")
              ) : null
            )
          ),
          review && review.cancelled && !review.running ? h("p", { className: "cait-empty-note" }, t("qa.reviewCancelled")) : null,
          reviewIssues.length ? h(
            "div",
            { className: "cait-reviewfilters" },
            ["open", "applied", "ignored", "all"].map(
              (status) => h(
                "button",
                {
                  key: status,
                  className: `cait-filterchip${reviewFilter === status ? " active" : ""}`,
                  onClick: () => onSetReviewFilter(status)
                },
                `${t(`qa.reviewFilter.${status}`)} ${reviewCounts[status] || 0}`
              )
            )
          ) : null,
          visibleReviewIssues.length ? visibleReviewIssues.map((issue) => {
            const severity = ["high", "medium", "low"].includes(issue.severity) ? issue.severity : "medium";
            return h(
              "div",
              {
                key: issue.index,
                className: `cait-reviewrow is-${issue.status}`,
                role: "button",
                tabIndex: 0,
                onClick: () => onJumpQa(issue.index),
                onKeyDown: (event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onJumpQa(issue.index);
                  }
                }
              },
              h("span", { className: "cait-reviewrow-index" }, `${issue.index + 1}`),
              h(
                "div",
                { className: "cait-reviewrow-body" },
                h(
                  "span",
                  { className: `cait-reviewrow-msg ${severity}` },
                  `[${t(`qa.${severity}`)}] ${issue.message}`
                ),
                h(
                  "div",
                  { className: "cait-riskactions" },
                  h(
                    "span",
                    { className: `cait-reviewstatus ${issue.status}` },
                    t(`qa.reviewStatus.${issue.status}`)
                  ),
                  issue.suggestion ? h(
                    "button",
                    {
                      className: "cait-riskaction",
                      onClick: (event) => {
                        event.stopPropagation();
                        onApplyReview(issue);
                      }
                    },
                    t("qa.reviewApply")
                  ) : null,
                  issue.status === "applied" ? h(
                    "button",
                    {
                      className: "cait-riskaction",
                      onClick: (event) => {
                        event.stopPropagation();
                        onReviewState(issue, "open");
                      }
                    },
                    t("qa.reviewReopen")
                  ) : h(
                    "button",
                    {
                      className: "cait-riskaction",
                      onClick: (event) => {
                        event.stopPropagation();
                        onReviewState(issue, "applied");
                      }
                    },
                    t("qa.reviewMarkApplied")
                  ),
                  issue.status === "ignored" ? h(
                    "button",
                    {
                      className: "cait-riskaction",
                      onClick: (event) => {
                        event.stopPropagation();
                        onReviewState(issue, "open");
                      }
                    },
                    t("qa.reviewReopen")
                  ) : h(
                    "button",
                    {
                      className: "cait-riskaction",
                      onClick: (event) => {
                        event.stopPropagation();
                        onReviewState(issue, "ignored");
                      }
                    },
                    t("qa.reviewMarkIgnored")
                  )
                )
              )
            );
          }) : reviewIssues.length ? h("p", { className: "cait-empty-note" }, t("qa.reviewFilterEmpty")) : review && !review.running ? h("p", { className: "cait-empty-note" }, t("qa.reviewEmpty")) : null
        ) : null
      ) : null,
      tab === "concordance" ? h(
        "div",
        null,
        h(
          "form",
          {
            className: "cait-search",
            onSubmit: (event) => {
              event.preventDefault();
              onConcordance();
            }
          },
          h(Icon, { name: "search", size: 13 }),
          h("input", {
            value: concordanceQuery,
            onChange: (event) => setConcordanceQuery(event.target.value),
            placeholder: t("panel.concordancePlaceholder"),
            "aria-label": t("panel.concordancePlaceholder")
          }),
          h(
            "button",
            { className: "cait-iconbtn", type: "submit", title: t("panel.searchConcordance") },
            h(Icon, { name: "arrowRight", size: 13 })
          )
        ),
        h("p", { className: "cait-mt-hint" }, t("panel.concordanceHint")),
        concordance ? h(
          "div",
          null,
          h(
            "div",
            { className: "cait-listhead" },
            h("span", null, t("panel.concordance")),
            h(
              "span",
              { className: "cait-count" },
              concordance.total ?? concordance.entries?.length ?? 0
            )
          ),
          (concordance.entries || []).length ? concordance.entries.map(
            (entry2, i) => h(
              "button",
              {
                key: `${entry2.tmId || entry2.library || "c"}-${i}`,
                className: "cait-concordance-row",
                onClick: () => onApplyConcordance(entry2)
              },
              h("span", { className: "cait-concordance-source" }, entry2.source),
              h("span", { className: "cait-concordance-target" }, entry2.target),
              h("span", { className: "cait-concordance-meta" }, entry2.library || "")
            )
          ) : h("p", { className: "cait-empty-note" }, t("panel.noConcordance"))
        ) : null
      ) : null
    )
  );
}

// client/components/home.js
function relativeStamp(t, iso) {
  const stamp = Date.parse(iso || "");
  if (!stamp) return "";
  const minutes = Math.max(0, Math.round((Date.now() - stamp) / 6e4));
  if (minutes < 1) return t("home.timeNow");
  if (minutes < 60) return t("home.timeMins", { n: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t("home.timeHours", { n: hours });
  return t("home.timeDays", { n: Math.round(hours / 24) });
}
function HomePage({
  t,
  busy,
  data,
  onPasteCreate,
  onImportFiles = null,
  // 1.2.55：本次导入的文档还没定归属时，导入区可以直接撤销整批。
  canUndoImport = false,
  onUndoImport = null,
  onDemo,
  onOpenProject,
  onOpenDoc,
  onOpenProjects,
  onResume
}) {
  const settings = data?.settings || {};
  const [mode, setMode] = useState("text");
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [sourceLang, setSourceLang] = useState(settings.sourceLang || "en");
  const [targetLang, setTargetLang] = useState(settings.targetLang || "zh-CN");
  const [files, setFiles] = useState([]);
  const [skipped, setSkipped] = useState([]);
  const projects = (data?.projects?.projects || []).filter((item) => !item.inbox);
  const openDocs = data?.openDocuments || [];
  const stats = data?.stats || {};
  const work = useMemo(() => {
    const rows = [
      ...projects.map((project) => ({
        key: `p:${project.id}`,
        kind: "project",
        id: project.id,
        name: project.name,
        percent: project.percent ?? 0,
        meta: t("home.projectMeta", { docs: project.documents ?? 0, percent: project.percent ?? 0 }),
        updatedAt: project.updatedAt
      })),
      ...openDocs.map((item) => ({
        key: `d:${item.id}`,
        kind: "doc",
        id: item.id,
        name: item.name,
        percent: item.progress?.percent ?? 0,
        meta: t("home.docMeta", {
          segments: item.progress?.total ?? 0,
          percent: item.progress?.percent ?? 0
        }),
        updatedAt: item.updatedAt
      }))
    ];
    return rows.sort((a, b) => (Date.parse(b.updatedAt || "") || 0) - (Date.parse(a.updatedAt || "") || 0)).slice(0, 6);
  }, [projects, openDocs, t]);
  const canCreate = mode === "text" ? Boolean(text.trim()) && !busy : files.length > 0 && !busy;
  const resumeTarget = openDocs[0] || projects[0] || null;
  const showDemo = projects.length === 0 && openDocs.length === 0;
  const submit = (event) => {
    event?.preventDefault?.();
    if (!canCreate) return;
    if (mode === "file") {
      if (onImportFiles) {
        onImportFiles(files, { sourceLang, targetLang });
        return;
      }
      onPasteCreate({
        mode: "file",
        files,
        file: files[0] || null,
        name: "",
        sourceLang,
        targetLang
      });
      return;
    }
    onPasteCreate({
      mode: "text",
      name: name.trim() || text.trim().slice(0, 40),
      text,
      sourceLang,
      targetLang
    });
  };
  const pickFiles = (list) => {
    if (busy) return;
    const { ok, skipped: rejected } = filterImportFiles(list);
    if (!ok.length) {
      setSkipped(rejected);
      return;
    }
    setFiles(ok);
    setSkipped(rejected);
    setMode("file");
    if (!name.trim()) setName(ok.length === 1 ? ok[0].name.replace(/\.[^.]+$/, "") : "");
  };
  return h(
    "div",
    {
      className: "cait-home",
      // Dropping anywhere else on the page must not make the webview navigate to the file.
      onDragOver: (event) => event.preventDefault(),
      onDrop: (event) => event.preventDefault()
    },
    h(
      "div",
      { className: "cait-home-hero" },
      h(
        "div",
        { className: "cait-home-herotext" },
        h("h1", { className: "cait-home-title" }, t("home.title")),
        h("p", { className: "cait-home-sub" }, t("home.subtitle")),
        h(
          "div",
          { className: "cait-home-stats" },
          h("span", null, t("home.statsDocs", { n: stats.documents ?? 0 })),
          h("span", null, t("home.statsSegments", { n: stats.segments ?? 0 })),
          h("span", null, t("home.statsTm", { n: stats.tm ?? 0 }))
        )
      ),
      resumeTarget ? h(
        "button",
        {
          type: "button",
          className: "cait-home-resume",
          disabled: Boolean(busy),
          title: t("home.resume"),
          onClick: onResume
        },
        h(Icon, { name: "play", size: 13 }),
        h("span", null, t("home.resumeShow", { name: resumeTarget.name }))
      ) : null
    ),
    h(
      "form",
      { className: "cait-home-card cait-home-start", onSubmit: submit },
      h(
        "div",
        { className: "cait-home-starthead" },
        h(
          "div",
          { className: "cait-libtabs", role: "tablist" },
          [["text", "home.tabsPaste"], ["file", "home.tabsFile"]].map(
            ([id, key]) => h(
              "button",
              {
                key: id,
                type: "button",
                role: "tab",
                "aria-selected": mode === id,
                className: `cait-libtabs-item${mode === id ? " active" : ""}`,
                onClick: () => setMode(id)
              },
              t(key)
            )
          )
        ),
        h("span", { className: "cait-hint" }, t("home.pasteHint"))
      ),
      h(
        "div",
        { className: "cait-formrow" },
        h(
          "label",
          { className: "cait-field" },
          h("span", null, t("modal.new.name")),
          h("input", {
            className: "cait-input",
            value: name,
            placeholder: t("modal.new.namePlaceholder"),
            onChange: (event) => setName(event.target.value)
          })
        ),
        h(
          "label",
          { className: "cait-field cait-field-sm" },
          h("span", null, t("modal.new.sourceLang")),
          h(LanguageField, {
            t,
            value: sourceLang,
            onChange: setSourceLang,
            disabled: Boolean(busy)
          })
        ),
        h(SwapLanguages, {
          t,
          disabled: Boolean(busy),
          onSwap: () => {
            setSourceLang(targetLang);
            setTargetLang(sourceLang);
          }
        }),
        h(
          "label",
          { className: "cait-field cait-field-sm" },
          h("span", null, t("modal.new.targetLang")),
          h(LanguageField, {
            t,
            value: targetLang,
            onChange: setTargetLang,
            disabled: Boolean(busy)
          })
        )
      ),
      mode === "text" ? h("textarea", {
        className: "cait-input cait-home-textarea",
        value: text,
        placeholder: t("home.pastePlaceholder"),
        onChange: (event) => setText(event.target.value)
      }) : h(FileDropField, {
        t,
        files,
        skipped,
        onPick: pickFiles,
        disabled: Boolean(busy)
      }),
      canUndoImport && onUndoImport ? h(
        "div",
        { className: "cait-home-undo" },
        h("span", { className: "cait-hint" }, t("home.undoHint")),
        h(
          "button",
          {
            type: "button",
            className: "cait-btn cait-btn-ghost",
            disabled: Boolean(busy),
            onClick: () => onUndoImport()
          },
          h(Icon, { name: "refresh", size: 13 }),
          t("home.undoImport")
        )
      ) : null,
      h(
        "div",
        { className: "cait-modal-actions cait-home-actions" },
        h("span", { className: "cait-hint" }, t("home.pasteNote")),
        h(
          "button",
          { type: "submit", className: "cait-btn primary", disabled: !canCreate },
          busy === "create" ? h(Spinner, { size: 13 }) : h(Icon, { name: "plus", size: 14 }),
          mode === "file" ? t("home.startImport") : t("home.create")
        )
      )
    ),
    showDemo ? h(
      "div",
      { className: "cait-home-extras" },
      h(
        "button",
        { type: "button", className: "cait-linkbtn", disabled: Boolean(busy), onClick: onDemo },
        h(Icon, { name: "sparkles", size: 13 }),
        t("home.demo")
      )
    ) : null,
    work.length ? h(
      "section",
      { className: "cait-home-card cait-home-work" },
      h(
        "header",
        { className: "cait-home-workhead" },
        h("h2", { className: "cait-home-cardhead" }, t("home.workTitle")),
        h("span", { className: "cait-home-count" }, work.length),
        h(
          "button",
          { type: "button", className: "cait-linkbtn", onClick: onOpenProjects },
          t("home.allProjects"),
          h(Icon, { name: "arrowRight", size: 12 })
        )
      ),
      h(
        "ul",
        { className: "cait-home-worklist" },
        work.map(
          (row) => h(
            "li",
            { key: row.key },
            h(
              "button",
              {
                type: "button",
                className: "cait-home-workrow",
                onClick: () => row.kind === "project" ? onOpenProject(row.id) : onOpenDoc(row.id)
              },
              h(
                "span",
                { className: `cait-home-kind is-${row.kind}` },
                row.kind === "project" ? t("home.kindProject") : t("home.kindDoc")
              ),
              h("span", { className: "cait-home-workname" }, row.name),
              h(
                "span",
                { className: "cait-home-bar" },
                h("i", { style: { width: `${Math.max(0, Math.min(100, row.percent))}%` } })
              ),
              h("span", { className: "cait-home-workmeta" }, row.meta),
              h("span", { className: "cait-home-worktime" }, relativeStamp(t, row.updatedAt))
            )
          )
        )
      )
    ) : null
  );
}

// client/components/pages.js
function AlignPage({ t, data, notify, report, onConfirm }) {
  const [sourceFile, setSourceFile] = useState(null);
  const [targetFile, setTargetFile] = useState(null);
  const [sourceLang, setSourceLang] = useState("");
  const [targetLang, setTargetLang] = useState("");
  const [result, setResult] = useState(null);
  const [rows, setRows] = useState([]);
  const [working, setWorking] = useState(false);
  const [tmId, setTmId] = useState("");
  const sourceRef = useRef(null);
  const targetRef = useRef(null);
  const libraries = data?.tmLibraries || [];
  const languageOptions = [
    "zh-CN",
    "zh-TW",
    "en",
    "ja",
    "ko",
    "fr",
    "de",
    "es",
    "pt-BR",
    "ru",
    "it",
    "ar"
  ];
  useEffect(() => {
    if (!tmId && libraries.length) setTmId(libraries[0].id);
  }, [libraries.length]);
  const readBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(t("align.readError")));
    reader.onload = () => {
      const value = String(reader.result || "");
      const comma = value.indexOf(",");
      resolve(comma >= 0 ? value.slice(comma + 1) : "");
    };
    reader.readAsDataURL(file);
  });
  const pick = async (which, file) => {
    if (!file) return;
    setWorking(true);
    try {
      const uploaded = await rpc("readUploadText", {
        name: file.name,
        base64: await readBase64(file)
      });
      const picked = { name: uploaded.name, text: uploaded.text, chars: uploaded.chars };
      if (which === "source") setSourceFile(picked);
      else setTargetFile(picked);
    } catch (error) {
      report(error);
    } finally {
      setWorking(false);
    }
  };
  const run = async () => {
    if (!sourceFile || !targetFile) {
      notify(t("align.needFiles"), true);
      return;
    }
    setWorking(true);
    try {
      const aligned = await rpc("alignUploads", {
        sourceFile: { name: sourceFile.name, text: sourceFile.text },
        targetFile: { name: targetFile.name, text: targetFile.text },
        sourceLang,
        targetLang
      });
      setResult(aligned);
      setRows(aligned.rows.map((row) => ({ ...row, include: row.confidence === "high" })));
    } catch (error) {
      report(error);
    } finally {
      setWorking(false);
    }
  };
  const updateRow = (at, patch) => setRows(
    (current) => current.map((row, position) => position === at ? { ...row, ...patch } : row)
  );
  const removeRow = (at) => setRows((current) => current.filter((_row, position) => position !== at));
  const mergeRow = (at) => setRows((current) => {
    const head = current[at];
    const next = current[at + 1];
    if (!head || !next) return current;
    const merged = {
      ...head,
      target: [head.target, next.target].filter(Boolean).join(" "),
      include: head.include,
      merged: true
    };
    return [...current.slice(0, at), merged, ...current.slice(at + 2)];
  });
  const splitRow = (at) => setRows((current) => {
    const row = current[at];
    if (!row || !row.target) return current;
    const parts = String(row.target).split(/\n+/).filter(Boolean);
    if (parts.length < 2) return current;
    const replacement = parts.map((part) => ({ ...row, target: part }));
    return [...current.slice(0, at), ...replacement, ...current.slice(at + 1)];
  });
  const write = async () => {
    const pairs = rows.filter((row) => row.include && row.source && row.target).map((row) => ({ source: row.source, target: row.target, sourceLang, targetLang }));
    if (!pairs.length) {
      notify(t("align.nothing"), true);
      return;
    }
    onConfirm({
      title: t("align.write"),
      message: t("align.writeMessage", { count: pairs.length }),
      action: async () => {
        setWorking(true);
        try {
          const written = await rpc("writeAlignment", {
            pairs,
            tmId: tmId || void 0,
            sourceLang: sourceLang || void 0,
            targetLang: targetLang || void 0
          });
          notify(t("align.written", { written: written.written, skipped: written.skipped }));
        } catch (error) {
          report(error);
        } finally {
          setWorking(false);
        }
      }
    });
  };
  const included = rows.filter((row) => row.include && row.source && row.target).length;
  const fileCard = (which, file, ref) => h(
    "div",
    { className: "cait-alignfile" },
    h(
      "span",
      { className: "cait-alignlabel" },
      t(which === "source" ? "align.sourceFile" : "align.targetFile")
    ),
    h(
      "span",
      { className: `cait-alignname${file ? "" : " empty"}` },
      file ? file.name : t("align.pick")
    ),
    h(
      "span",
      { className: "cait-alignmeta" },
      file ? t("align.chars", { count: file.chars }) : ""
    ),
    h("input", {
      ref,
      type: "file",
      accept: ".txt,.md,.docx,.epub,.html,.htm,.mhtml,.mht,.xlsx,.pptx,.doc,.xls,.ppt,.csv,.srt,.vtt,.po,.json,.rtf,.xliff",
      style: { display: "none" },
      onChange: (event) => {
        const chosen = event.target.files && event.target.files[0];
        pick(which, chosen);
        event.target.value = "";
      }
    }),
    h(
      "button",
      {
        type: "button",
        className: "cait-btn",
        onClick: () => ref.current && ref.current.click(),
        disabled: working
      },
      h(Icon, { name: "folder", size: 13 }),
      h("span", { className: "cait-btn-label" }, t("align.choose"))
    )
  );
  return h(
    "div",
    { className: "cait-alignpage" },
    h(
      "div",
      { className: "cait-alignhead" },
      h(
        "div",
        null,
        h("h2", null, t("align.title")),
        h("p", { className: "cait-mt-hint" }, withBrand(t, t("align.hint")))
      ),
      h(
        "div",
        { className: "cait-alignactions" },
        h(
          "datalist",
          { id: "cait-align-languages" },
          languageOptions.map((code) => h("option", { key: code, value: code }))
        ),
        h("input", {
          className: "cait-libinput",
          placeholder: t("align.sourceLang"),
          title: t("align.langHint"),
          list: "cait-align-languages",
          value: sourceLang,
          onChange: (event) => setSourceLang(event.target.value)
        }),
        h("input", {
          className: "cait-libinput",
          placeholder: t("align.targetLang"),
          title: t("align.langHint"),
          list: "cait-align-languages",
          value: targetLang,
          onChange: (event) => setTargetLang(event.target.value)
        }),
        h(
          "select",
          {
            className: "cait-select cait-liblang",
            value: tmId,
            onChange: (event) => setTmId(event.target.value),
            title: t("align.tmHint"),
            "aria-label": t("align.tm"),
            disabled: !libraries.length
          },
          libraries.length ? libraries.map(
            (library) => h(
              "option",
              { key: library.id, value: library.id },
              t("align.tmOption", { name: library.name })
            )
          ) : h("option", { value: "" }, t("align.noTm"))
        ),
        h(
          "button",
          {
            type: "button",
            className: "cait-btn cait-btn-primary",
            onClick: run,
            disabled: working || !sourceFile || !targetFile
          },
          h(Icon, { name: "align", size: 13 }),
          h("span", { className: "cait-btn-label" }, working ? t("align.running") : t("align.run"))
        )
      )
    ),
    h(
      "div",
      { className: "cait-alignfiles" },
      fileCard("source", sourceFile, sourceRef),
      fileCard("target", targetFile, targetRef)
    ),
    result ? h(
      "div",
      { className: "cait-alignstats" },
      h(
        "span",
        null,
        t("align.stats", {
          high: result.high,
          medium: result.medium,
          low: result.low
        })
      ),
      h("span", null, `${t("align.unpairedSource")}: ${result.unpairedSource}`),
      h("span", null, `${t("align.unpairedTarget")}: ${result.unpairedTarget}`),
      result.blocked ? h("span", { className: "cait-alignwarn" }, t("align.blocked")) : null,
      h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          onClick: write,
          disabled: working || !included
        },
        h(Icon, { name: "check", size: 13 }),
        h("span", { className: "cait-btn-label" }, t("align.writeCount", { count: included }))
      )
    ) : null,
    rows.length ? h(
      "div",
      { className: "cait-libtable-wrap cait-aligntable-wrap" },
      h(
        "table",
        { className: "cait-libtable cait-aligntable" },
        h(
          "thead",
          null,
          h(
            "tr",
            null,
            h("th", null, ""),
            h("th", null, t("align.sourceFile")),
            h("th", null, t("align.targetFile")),
            h("th", null, t("align.confidence")),
            h("th", null, "")
          )
        ),
        h(
          "tbody",
          null,
          rows.map(
            (row, at) => h(
              "tr",
              {
                key: `${row.sourceIndex}-${row.targetIndex}-${at}`,
                className: row.include ? "included" : ""
              },
              h(
                "td",
                null,
                h("input", {
                  type: "checkbox",
                  checked: Boolean(row.include),
                  onChange: (event) => updateRow(at, { include: event.target.checked })
                })
              ),
              h("td", null, row.source),
              h("td", null, row.target || h("span", { className: "cait-alignmissing" }, "—")),
              h(
                "td",
                null,
                h(
                  "span",
                  { className: `cait-confidence ${row.confidence}` },
                  `${Math.round(row.score * 100)}%`
                )
              ),
              h(
                "td",
                { className: "cait-alignrow-actions" },
                h(
                  "button",
                  {
                    type: "button",
                    className: "cait-minibtn",
                    title: t("align.merge"),
                    onClick: () => mergeRow(at)
                  },
                  h(Icon, { name: "chevronDown", size: 12 })
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "cait-minibtn",
                    title: t("align.split"),
                    onClick: () => splitRow(at)
                  },
                  h(Icon, { name: "chevronRight", size: 12 })
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "cait-minibtn cait-deletebtn",
                    title: t("align.remove"),
                    onClick: () => removeRow(at)
                  },
                  h(Icon, { name: "trash", size: 12 })
                )
              )
            )
          )
        )
      )
    ) : null
  );
}
function LibraryPage({
  t,
  data,
  settings,
  busy,
  notify,
  report,
  seed,
  onApplyState,
  onConfirm,
  onCreateLibrary,
  onRenameLibrary,
  onDeleteLibrary,
  onSetMounts,
  onOpenIo
}) {
  const storage = typeof localStorage !== "undefined" ? localStorage : null;
  const [kind, setKind] = useState(seed?.kind === "glossary" ? "glossary" : "tm");
  const [scopeIds, setScopeIds] = useState([]);
  const [query, setQuery] = useState(seed?.query || "");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [lang, setLang] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(() => readPageSize(storage));
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [working, setWorking] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [draft, setDraft] = useState(null);
  const [renamingId, setRenamingId] = useState("");
  const [renameText, setRenameText] = useState("");
  const [newLibraryName, setNewLibraryName] = useState("");
  const [adding, setAdding] = useState(false);
  const [exportFormat, setExportFormat] = useState("tbx");
  const [exportLibraryId, setExportLibraryId] = useState("");
  const [terms, setTerms] = useState(null);
  const fileRef = useRef(null);
  const importMode = useRef("");
  const libraries = (kind === "tm" ? data?.libraries?.tm : data?.libraries?.glossary) || [];
  const idKey = kind === "tm" ? "tmId" : "glossaryId";
  const labelKey = "name";
  const scopeKey = scopeIds.join(",");
  const defaultWriteId = kind === "tm" ? data?.mounts?.defaultTmId : data?.mounts?.defaultGlossaryId;
  const targetLibraryId = libraries.some((library) => library[idKey] === defaultWriteId) ? defaultWriteId : libraries[0]?.[idKey] || "";
  const exportTargetId = libraries.some((library) => library[idKey] === exportLibraryId) ? exportLibraryId : targetLibraryId;
  const changeWriteLibrary = async (value) => {
    if (!value || value === targetLibraryId) return;
    if (kind === "tm") {
      const tmIds = Array.from(/* @__PURE__ */ new Set([...data?.mounts?.tmIds || [], value]));
      await onSetMounts?.({ tmIds, defaultTmId: value });
    } else {
      const glossaryIds = Array.from(/* @__PURE__ */ new Set([...data?.mounts?.glossaryIds || [], value]));
      await onSetMounts?.({ glossaryIds, defaultGlossaryId: value });
    }
  };
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 250);
    return () => clearTimeout(timer);
  }, [query]);
  useEffect(() => {
    if (!seed) return;
    setKind(seed.kind === "glossary" ? "glossary" : "tm");
    setQuery(seed.query || "");
    setPage(1);
  }, [seed?.nonce]);
  useEffect(() => {
    setScopeIds([]);
    setPage(1);
    setSelectedId("");
    setLang("");
  }, [kind]);
  const loadToken = useRef(0);
  const [loadError, setLoadError] = useState(null);
  const loadRows = async () => {
    const token = loadToken.current += 1;
    setLoading(true);
    setLoadError(null);
    const timer = setTimeout(() => {
      if (loadToken.current !== token) return;
      loadToken.current += 1;
      setLoading(false);
      setLoadError({ code: "TIMEOUT", message: "request timed out" });
    }, 8e3);
    try {
      const params = kind === "tm" ? { tmIds: scopeIds, query: debouncedQuery, page, pageSize } : { glossaryIds: scopeIds, query: debouncedQuery, page, pageSize };
      if (lang) params.sourceLang = lang;
      const result = await rpc(kind === "tm" ? "listTmEntries" : "listGlossaryEntries", params);
      if (loadToken.current !== token) return;
      setRows(result);
      if (result.page !== page) setPage(result.page);
    } catch (error) {
      if (loadToken.current !== token) return;
      report(error);
      setLoadError(error);
    } finally {
      clearTimeout(timer);
      if (loadToken.current === token) setLoading(false);
    }
  };
  useEffect(() => {
    let alive = true;
    const run = async () => {
      if (!alive) return;
      await loadRows();
    };
    run();
    return () => {
      alive = false;
    };
  }, [kind, scopeKey, debouncedQuery, lang, page, pageSize]);
  useEffect(() => {
    const entry2 = (rows?.entries || []).find((item) => item.id === selectedId);
    setDraft(entry2 ? { ...entry2 } : null);
  }, [selectedId, rows]);
  const dirty = draft && rows?.entries?.some(
    (item) => item.id === draft.id && (item.source !== draft.source || item.target !== draft.target || (item.note || "") !== (draft.note || "") || Boolean(item.caseSensitive) !== Boolean(draft.caseSensitive))
  );
  const selectKind = (next) => setKind(next);
  const mineTerms = async () => {
    const active = data?.activeDocument;
    if (!active) {
      notify(t("term.noDoc"), true);
      return;
    }
    setWorking("terms");
    try {
      const mined = await rpc("termCandidates", { documentId: active.id, limit: 60 });
      setTerms(
        mined.candidates.map((candidate) => ({
          ...candidate,
          picked: false,
          target: candidate.evidence[0] || ""
        }))
      );
    } catch (error) {
      report(error);
    } finally {
      setWorking("");
    }
  };
  const toggleTerm = (index) => setTerms(
    (current) => current.map(
      (item, position) => position === index ? { ...item, picked: !item.picked } : item
    )
  );
  const setTermTarget = (index, value) => setTerms(
    (current) => current.map(
      (item, position) => position === index ? { ...item, target: value, picked: true } : item
    )
  );
  const addMinedTerms = async () => {
    const picked = (terms || []).filter((item) => item.picked && item.target.trim());
    if (!picked.length) return;
    setWorking("terms");
    try {
      const result = await rpc("addGlossaryEntries", {
        glossaryId: targetLibraryId || void 0,
        entries: picked.map((item) => ({
          source: item.term,
          target: item.target.trim(),
          sourceLang: settings.sourceLang
        }))
      });
      if (result?.state) onApplyState(result.state);
      notify(t("term.added", { added: result.added }));
      setTerms(null);
      await loadRows();
    } catch (error) {
      report(error);
    } finally {
      setWorking("");
    }
  };
  const toggleScope = (id) => {
    setPage(1);
    setScopeIds(
      (current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };
  const allLanguages = rows?.languages ? [.../* @__PURE__ */ new Set([...rows.languages.source || [], ...rows.languages.target || []])].filter(
    Boolean
  ) : [];
  const changePageSize = (value) => {
    const size = writePageSize(storage, value);
    setPageSize(size);
    setPage(1);
  };
  const saveEntry = async () => {
    if (!draft) return;
    setWorking("save");
    try {
      const result = kind === "tm" ? await rpc("updateTM", {
        id: draft.id,
        source: draft.source,
        target: draft.target,
        note: draft.note
      }) : await rpc("updateGlossary", {
        id: draft.id,
        source: draft.source,
        target: draft.target,
        note: draft.note,
        sourceLang: draft.sourceLang,
        caseSensitive: Boolean(draft.caseSensitive)
      });
      if (result?.state) onApplyState(result.state);
      notify(t("library.entrySaved"));
      setAdding(false);
      setDraft(null);
      setSelectedId("");
      await loadRows();
    } catch (error) {
      report(error);
    } finally {
      setWorking("");
    }
  };
  const addEntry = async () => {
    if (!draft) return;
    setWorking("add");
    try {
      const result = kind === "tm" ? await rpc("addTM", {
        source: draft.source,
        target: draft.target,
        tmId: targetLibraryId,
        sourceLang: draft.sourceLang || settings.sourceLang,
        targetLang: draft.targetLang || settings.targetLang
      }) : await rpc("addGlossary", {
        source: draft.source,
        target: draft.target,
        note: draft.note,
        glossaryId: targetLibraryId,
        sourceLang: draft.sourceLang || "",
        caseSensitive: Boolean(draft.caseSensitive)
      });
      if (result?.state) onApplyState(result.state);
      notify(t("library.entryCreated"));
      setAdding(false);
      setSelectedId("");
      await loadRows();
    } catch (error) {
      report(error);
    } finally {
      setWorking("");
    }
  };
  const deleteEntry = () => {
    if (!draft || adding) return;
    onConfirm({
      title: t("library.deleteEntry"),
      message: kind === "tm" ? t("modal.confirm.deleteTm") : t("library.deleteEntry"),
      confirmLabel: t("library.deleteEntry"),
      action: async () => {
        const result = await rpc(kind === "tm" ? "deleteTM" : "deleteGlossary", { id: draft.id });
        if (result?.state) onApplyState(result.state);
        setSelectedId("");
        notify(t("library.entryDeleted"));
        await loadRows();
      }
    });
  };
  const clearLibrary = () => {
    if (!targetLibraryId) return;
    onConfirm({
      title: t("library.clear"),
      message: t("modal.confirm.clearTm"),
      confirmLabel: t("library.clear"),
      action: async () => {
        const result = kind === "tm" ? await rpc("clearTM", { tmIds: [targetLibraryId], confirm: true }) : await rpc("clearGlossary", { glossaryIds: [targetLibraryId], confirm: true });
        if (result?.state) onApplyState(result.state);
        setSelectedId("");
        await loadRows();
      }
    });
  };
  const maintainTm = async (action) => {
    if (!targetLibraryId) return;
    try {
      const preview = await rpc("tmMaintenancePreview", {
        action,
        tmId: targetLibraryId,
        emptyTarget: true
      });
      const count = action === "dedupe" ? preview.duplicates : preview.matched;
      onConfirm({
        title: t(`tm.maintain.${action}`),
        message: t(`tm.maintain.${action}Hint`, { count }),
        confirmLabel: t(`tm.maintain.${action}`),
        action: async () => {
          const result = await rpc(action === "dedupe" ? "dedupeTmLibrary" : "pruneTmLibrary", {
            tmId: targetLibraryId,
            emptyTarget: true,
            confirm: true
          });
          if (result?.state) onApplyState(result.state);
          await loadRows();
          notify(t("tm.maintain.done", { count }));
        }
      });
    } catch (error) {
      report(error);
    }
  };
  const exportLibrary = async () => {
    if (!exportTargetId) return;
    setWorking("export");
    try {
      const result = kind === "tm" ? await rpc("exportTM", { tmId: exportTargetId, format: "tmx" }) : await rpc("exportGlossary", { glossaryId: exportTargetId, format: exportFormat });
      downloadFile(result.filename, result.content, result.mime);
      notify(t("library.exported"));
    } catch (error) {
      report(error);
    } finally {
      setWorking("");
    }
  };
  const pickImport = (mode) => {
    importMode.current = mode;
    if (fileRef.current) {
      fileRef.current.value = "";
      fileRef.current.click();
    }
  };
  const runImport = async (file) => {
    if (!file || !targetLibraryId) return;
    setWorking("import");
    try {
      const text = await file.text();
      if (importMode.current === "glossary") {
        const result = await rpc("importGlossary", { text, glossaryId: targetLibraryId });
        if (result?.state) onApplyState(result.state);
        notify(`${t("toast.glossaryImported")} · +${result.added} / ~${result.updated}`);
      } else {
        const result = await rpc("importTmx", {
          text,
          importAs: "tm",
          tmId: targetLibraryId,
          sourceLang: kind === "tm" ? void 0 : settings.sourceLang,
          targetLang: settings.targetLang
        });
        if (result?.state) onApplyState(result.state);
        notify(`${t("toast.tmImported")} · +${result.added} / ~${result.updated}`);
      }
      await loadRows();
    } catch (error) {
      report(error);
    } finally {
      setWorking("");
    }
  };
  const submitRename = async (library) => {
    const name = renameText.trim();
    setRenamingId("");
    if (!name || name === library[labelKey]) return;
    await onRenameLibrary({ kind, id: library[idKey], name });
  };
  const submitNewLibrary = async () => {
    const name = newLibraryName.trim();
    if (!name) return;
    const ok = await onCreateLibrary({ kind, name });
    if (ok) setNewLibraryName("");
  };
  const confirmDeleteLibrary = (library) => {
    if (libraries.length <= 1) return;
    onConfirm({
      title: t("library.deleteLibrary"),
      message: t("library.deleteLibraryMessage", { name: library[labelKey] }),
      confirmLabel: t("library.deleteLibrary"),
      action: async () => {
        await onDeleteLibrary({ kind, id: library[idKey], name: library[labelKey] });
        if (scopeIds.includes(library[idKey])) {
          setScopeIds((current) => current.filter((item) => item !== library[idKey]));
        }
      }
    });
  };
  const startAdding = () => {
    setAdding(true);
    setSelectedId("");
    setDraft(
      kind === "tm" ? {
        id: "",
        source: "",
        target: "",
        note: "",
        sourceLang: settings.sourceLang,
        targetLang: settings.targetLang
      } : {
        id: "",
        source: "",
        target: "",
        note: "",
        sourceLang: settings.sourceLang,
        caseSensitive: false
      }
    );
  };
  const closeDetail = () => {
    setAdding(false);
    setDraft(null);
    setSelectedId("");
  };
  useEffect(() => {
    if (!draft) return void 0;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setAdding(false);
      setDraft(null);
      setSelectedId("");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [draft]);
  const bounds = pageBounds(rows?.page || 1, rows?.total || 0, rows?.pageSize || pageSize);
  const contextLabel = (entry2) => entry2.context ? `${entry2.context.prev || "—"} · ${entry2.context.next || "—"}` : "—";
  const columns = kind === "tm" ? [
    t("library.colSource"),
    t("library.colTarget"),
    t("library.colNote"),
    t("library.colContext"),
    t("library.colLang"),
    t("library.colUpdated")
  ] : [
    t("library.colSource"),
    t("library.colTarget"),
    t("library.colNote"),
    t("library.colLang"),
    t("library.colCase"),
    t("library.colUpdated")
  ];
  return h(
    "div",
    { className: "cait-libpage" },
    h(
      "div",
      { className: "cait-libpage-head" },
      h(
        "div",
        { className: "cait-libtabs" },
        h(
          "button",
          {
            className: `cait-libtabs-item${kind === "tm" ? " active" : ""}`,
            onClick: () => selectKind("tm")
          },
          t("library.tmTab"),
          h("span", { className: "cait-libtabs-count" }, data?.libraries?.tm?.length || 0)
        ),
        h(
          "button",
          {
            className: `cait-libtabs-item${kind === "glossary" ? " active" : ""}`,
            onClick: () => selectKind("glossary")
          },
          t("library.glossaryTab"),
          h("span", { className: "cait-libtabs-count" }, data?.libraries?.glossary?.length || 0)
        )
      ),
      h("span", { className: "cait-libhint" }, t("library.noDocHint"))
    ),
    h(
      "div",
      { className: "cait-libpage-body" },
      h(
        "div",
        { className: "cait-liblist" },
        h("div", { className: "cait-liblist-head" }, t("library.title")),
        libraries.map(
          (library) => h(
            "div",
            {
              key: library[idKey],
              className: `cait-librow${scopeIds.includes(library[idKey]) ? " scoped" : ""}`
            },
            h("input", {
              type: "checkbox",
              checked: scopeIds.includes(library[idKey]),
              onChange: () => toggleScope(library[idKey]),
              title: t("library.scope"),
              "aria-label": t("library.scope")
            }),
            renamingId === library[idKey] ? h("input", {
              className: "cait-librename",
              value: renameText,
              autoFocus: true,
              onChange: (event) => setRenameText(event.target.value),
              onKeyDown: (event) => {
                if (event.key === "Enter") submitRename(library);
                if (event.key === "Escape") setRenamingId("");
              },
              onBlur: () => submitRename(library)
            }) : h(
              "button",
              {
                type: "button",
                className: "cait-libname",
                onClick: () => toggleScope(library[idKey]),
                title: library[labelKey]
              },
              h("span", { className: "cait-libname-text" }, library[labelKey]),
              h("span", { className: "cait-libcount" }, library.entryCount),
              library.mounted ? h("span", { className: "cait-libmounted" }, "●") : null
            ),
            h(
              "span",
              { className: "cait-libactions" },
              h(
                "button",
                {
                  type: "button",
                  className: "cait-minibtn",
                  title: t("library.rename"),
                  onClick: () => {
                    setRenamingId(library[idKey]);
                    setRenameText(library[labelKey]);
                  }
                },
                h(Icon, { name: "pencil", size: 12 })
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "cait-deletebtn",
                  title: t("library.deleteLibrary"),
                  disabled: libraries.length <= 1,
                  onClick: () => confirmDeleteLibrary(library)
                },
                h(Icon, { name: "trash", size: 12 })
              )
            )
          )
        ),
        h(
          "div",
          { className: "cait-libnew" },
          h("input", {
            value: newLibraryName,
            placeholder: t("library.newLibrary"),
            onChange: (event) => setNewLibraryName(event.target.value),
            onKeyDown: (event) => {
              if (event.key === "Enter") submitNewLibrary();
            }
          }),
          h(
            "button",
            {
              type: "button",
              className: "cait-minibtn",
              onClick: submitNewLibrary,
              disabled: !newLibraryName.trim()
            },
            h(Icon, { name: "plus", size: 12 })
          )
        )
      ),
      h(
        "div",
        { className: "cait-libmain" },
        h(
          "div",
          { className: "cait-libtoolbar" },
          h(
            "div",
            { className: "cait-libsearch" },
            h(Icon, { name: "search", size: 13 }),
            h("input", {
              value: query,
              onChange: (event) => {
                setQuery(event.target.value);
                setPage(1);
              },
              placeholder: t("library.search"),
              "aria-label": t("library.search")
            })
          ),
          h(
            "select",
            {
              className: "cait-liblang",
              value: lang,
              onChange: (event) => {
                setLang(event.target.value);
                setPage(1);
              },
              title: t("library.language"),
              "aria-label": t("library.language")
            },
            h("option", { value: "" }, t("library.language")),
            allLanguages.map((code) => h("option", { key: code, value: code }, code))
          ),
          h(
            "label",
            {
              className: "cait-libwrite",
              title: t(kind === "tm" ? "libraries.defaultTm" : "libraries.defaultGlossary")
            },
            h(
              "span",
              { className: "cait-libwritelabel" },
              t(kind === "tm" ? "libraries.defaultTm" : "libraries.defaultGlossary")
            ),
            h(
              "select",
              {
                className: "cait-liblang",
                value: targetLibraryId,
                onChange: (event) => changeWriteLibrary(event.target.value),
                disabled: Boolean(busy) || !libraries.length,
                "aria-label": t(
                  kind === "tm" ? "libraries.defaultTm" : "libraries.defaultGlossary"
                )
              },
              libraries.map(
                (library) => h("option", { key: library[idKey], value: library[idKey] }, library[labelKey])
              )
            )
          ),
          kind === "glossary" ? h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              onClick: mineTerms,
              disabled: Boolean(busy) || working === "terms" || !data?.activeDocument,
              title: t("term.extract")
            },
            h(Icon, { name: "sparkles", size: 13 }),
            h("span", { className: "cait-btn-label" }, t("term.extract"))
          ) : null,
          h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              onClick: startAdding,
              disabled: Boolean(busy)
            },
            h(Icon, { name: "plus", size: 13 }),
            h("span", { className: "cait-btn-label" }, t("library.add"))
          ),
          h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              onClick: () => onOpenIo?.("import", kind),
              disabled: Boolean(busy) || !targetLibraryId,
              title: t("library.import")
            },
            h(Icon, { name: "download", size: 13 }),
            h("span", { className: "cait-btn-label" }, t("library.import"))
          ),
          h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              onClick: () => onOpenIo?.("export", kind),
              disabled: Boolean(busy) || working === "export" || !exportTargetId,
              title: t("library.export")
            },
            h(Icon, { name: "upload", size: 13 }),
            h(
              "span",
              { className: "cait-btn-label" },
              t("library.export")
            )
          ),
          kind === "tm" ? h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              onClick: () => maintainTm("dedupe"),
              disabled: Boolean(busy) || !targetLibraryId,
              title: t("tm.maintain.dedupe")
            },
            h(Icon, { name: "database", size: 13 }),
            h("span", { className: "cait-btn-label" }, t("tm.maintain.dedupe"))
          ) : null,
          kind === "tm" ? h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              onClick: () => maintainTm("prune"),
              disabled: Boolean(busy) || !targetLibraryId,
              title: t("tm.maintain.prune")
            },
            h(Icon, { name: "trash", size: 13 }),
            h("span", { className: "cait-btn-label" }, t("tm.maintain.prune"))
          ) : null,
          h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              onClick: clearLibrary,
              disabled: Boolean(busy) || !targetLibraryId,
              title: t("library.clear")
            },
            h(Icon, { name: "trash", size: 13 }),
            h("span", { className: "cait-btn-label" }, t("library.clear"))
          ),
          h("input", {
            ref: fileRef,
            type: "file",
            accept: kind === "tm" ? ".tmx" : ".tbx,.csv,.json",
            style: { display: "none" },
            onChange: (event) => {
              const file = event.target.files && event.target.files[0];
              if (file) runImport(file);
            }
          })
        ),
        h(
          "div",
          { className: "cait-libscope" },
          h(
            "button",
            {
              type: "button",
              className: `cait-filterchip${scopeIds.length === 0 ? " active" : ""}`,
              onClick: () => {
                setScopeIds([]);
                setPage(1);
              }
            },
            t("library.scopeAll")
          ),
          libraries.map(
            (library) => h(
              "button",
              {
                key: library[idKey],
                type: "button",
                className: `cait-filterchip${scopeIds.includes(library[idKey]) ? " active" : ""}`,
                onClick: () => toggleScope(library[idKey])
              },
              library[labelKey]
            )
          )
        ),
        h(
          "div",
          { className: "cait-libtable-wrap" },
          loading && !rows?.entries?.length && !loadError ? h("div", { className: "cait-center" }, h(Spinner), t("common.loading")) : loadError ? h(
            "div",
            { className: "cait-center cait-lib-error" },
            h("p", null, t("library.loadFailed")),
            h("p", { className: "cait-hint" }, String(loadError?.message || loadError?.code || "")),
            h(
              "button",
              { type: "button", className: "cait-btn", onClick: () => void loadRows() },
              h(Icon, { name: "refresh", size: 13 }),
              h("span", null, t("library.retry"))
            )
          ) : rows?.entries?.length ? h(
            "table",
            { className: "cait-libtable" },
            h(
              "thead",
              null,
              h(
                "tr",
                null,
                columns.map((column) => h("th", { key: column }, column))
              )
            ),
            h(
              "tbody",
              null,
              rows.entries.map(
                (entry2) => h(
                  "tr",
                  {
                    key: entry2.id,
                    className: entry2.id === selectedId ? "active" : "",
                    onClick: () => {
                      setAdding(false);
                      setSelectedId(entry2.id);
                    }
                  },
                  h("td", { className: "src", title: entry2.source }, entry2.source),
                  h("td", { className: "tgt", title: entry2.target }, entry2.target),
                  h("td", { className: "note" }, entry2.note || ""),
                  kind === "tm" ? h(
                    "td",
                    { className: "ctx", title: contextLabel(entry2) },
                    contextLabel(entry2)
                  ) : null,
                  h(
                    "td",
                    { className: "lang" },
                    kind === "tm" ? `${entry2.sourceLang} → ${entry2.targetLang}` : entry2.sourceLang || "—"
                  ),
                  kind === "glossary" ? h("td", { className: "case" }, entry2.caseSensitive ? "✓" : "") : null,
                  h("td", { className: "upd" }, String(entry2.updatedAt || "").slice(0, 10))
                )
              )
            )
          ) : h(
            "div",
            { className: "cait-empty-note" },
            query || lang ? t("library.noMatch") : t("library.empty")
          )
        ),
        h(
          "div",
          { className: "cait-rail-page cait-libpage-bar" },
          h(
            "button",
            {
              type: "button",
              className: "cait-pagebtn",
              onClick: () => setPage(Math.max(1, (rows?.page || 1) - 1)),
              disabled: (rows?.page || 1) <= 1,
              title: t("library.prev"),
              "aria-label": t("library.prev")
            },
            h(Icon, { name: "chevronLeft", size: 12 })
          ),
          h(
            "span",
            { className: "cait-pageinfo" },
            t("library.pageInfo", { start: bounds.start, end: bounds.end, total: bounds.total })
          ),
          h(
            "button",
            {
              type: "button",
              className: "cait-pagebtn",
              onClick: () => setPage((rows?.page || 1) + 1),
              disabled: (rows?.page || 1) >= (rows?.totalPages || 1),
              title: t("library.next"),
              "aria-label": t("library.next")
            },
            h(Icon, { name: "chevronRight", size: 12 })
          ),
          h(
            "select",
            {
              className: "cait-pagesize",
              value: String(pageSize),
              onChange: (event) => changePageSize(Number(event.target.value)),
              title: t("library.pageSize"),
              "aria-label": t("library.pageSize")
            },
            PAGE_SIZE_OPTIONS.map(
              (size) => h("option", { key: size, value: String(size) }, String(size))
            )
          )
        )
      ),
      draft ? h(
        Modal,
        { title: t("library.detail"), onClose: closeDetail },
        h(
          "div",
          { className: "cait-libdetail-body" },
          h(
            "div",
            { className: "cait-libform" },
            h("label", null, t("library.colSource")),
            h("textarea", {
              className: "cait-libinput",
              value: draft.source,
              onChange: (event) => setDraft({ ...draft, source: event.target.value })
            }),
            h("label", null, t("library.colTarget")),
            h("textarea", {
              className: "cait-libinput",
              value: draft.target,
              onChange: (event) => setDraft({ ...draft, target: event.target.value })
            }),
            h("label", null, t("library.colNote")),
            h("input", {
              className: "cait-libinput",
              value: draft.note || "",
              onChange: (event) => setDraft({ ...draft, note: event.target.value })
            }),
            h("label", null, t("library.colLang")),
            h("input", {
              className: "cait-libinput",
              value: draft.sourceLang || "",
              disabled: adding,
              onChange: (event) => setDraft({ ...draft, sourceLang: event.target.value })
            }),
            kind === "glossary" ? h(
              "label",
              { className: "cait-libcheck" },
              h("input", {
                type: "checkbox",
                checked: Boolean(draft.caseSensitive),
                onChange: (event) => setDraft({ ...draft, caseSensitive: event.target.checked })
              }),
              h("span", null, t("library.colCase"))
            ) : null,
            kind === "glossary" ? h("p", { className: "cait-libnote" }, t("library.caseSensitiveHint")) : null,
            h(
              "div",
              { className: "cait-libform-actions" },
              h(
                "button",
                {
                  type: "button",
                  className: "cait-btn cait-btn-primary",
                  onClick: adding ? addEntry : saveEntry,
                  disabled: Boolean(busy) || working !== "" || !draft.source.trim() || !draft.target.trim()
                },
                adding ? t("library.add") : t("library.saveAndClose")
              ),
              adding ? h(
                "button",
                {
                  type: "button",
                  className: "cait-btn",
                  onClick: closeDetail
                },
                t("panel.cancel")
              ) : h(
                "button",
                {
                  type: "button",
                  className: "cait-btn",
                  onClick: closeDetail
                },
                t("library.closePanel")
              ),
              adding ? null : h(
                "button",
                {
                  type: "button",
                  className: "cait-btn",
                  onClick: deleteEntry,
                  disabled: Boolean(busy) || working !== ""
                },
                h(Icon, { name: "trash", size: 13 }),
                t("library.deleteEntry")
              )
            ),
            dirty ? h("p", { className: "cait-libnote" }, t("editor.unsaved")) : null
          )
        )
      ) : null
    ),
    terms ? h(
      "div",
      { className: "cait-termpanel" },
      h(
        "div",
        { className: "cait-termpanel-head" },
        h("strong", null, t("term.title")),
        h("span", { className: "cait-mt-hint" }, t("term.hint")),
        h(
          "span",
          { className: "cait-termpanel-actions" },
          h(
            "button",
            {
              type: "button",
              className: "cait-btn cait-btn-primary",
              onClick: addMinedTerms,
              disabled: working === "terms"
            },
            h(Icon, { name: "check", size: 13 }),
            t("term.add")
          ),
          h(
            "button",
            { type: "button", className: "cait-btn", onClick: () => setTerms(null) },
            t("panel.cancel")
          )
        )
      ),
      terms.length ? h(
        "div",
        { className: "cait-termlist" },
        terms.map(
          (candidate, at) => h(
            "div",
            {
              key: `${candidate.term}-${at}`,
              className: `cait-termrow${candidate.picked ? " picked" : ""}`
            },
            h("input", {
              type: "checkbox",
              checked: Boolean(candidate.picked),
              onChange: () => toggleTerm(at)
            }),
            h("span", { className: "cait-termname" }, candidate.term),
            candidate.proper ? h("span", { className: "cait-originchip" }, t("term.proper")) : null,
            h("span", { className: "cait-termcount" }, `×${candidate.count}`),
            candidate.inLibrary ? h("span", { className: "cait-originchip" }, t("term.inLibrary")) : null,
            h("input", {
              className: "cait-libinput cait-termtarget",
              placeholder: t("library.colTarget"),
              value: candidate.target,
              onChange: (event) => setTermTarget(at, event.target.value)
            })
          )
        )
      ) : h("div", { className: "cait-empty-note" }, t("term.empty"))
    ) : null
  );
}

// client/components/workflow.js
function DeliveryModal({ t, busy, checks, onRun, onClose, onJump, labels, onLabels, projectName }) {
  const [include, setInclude] = useState({
    target: true,
    bilingual: true,
    glossary: true,
    qa: true,
    analysis: true,
    notes: false,
    readme: true
  });
  const [client, setClient] = useState(labels?.client ?? "");
  const [batch, setBatch] = useState(labels?.batch ?? "");
  const counts = checks?.counts ?? { high: 0, medium: 0, low: 0 };
  const items = checks?.items ?? [];
  const toggle = (key) => setInclude((current) => ({ ...current, [key]: !current[key] }));
  return h(
    Modal,
    { title: t("deliver.title"), onClose, wide: true },
    h("p", { className: "cait-hint" }, t("deliver.hint")),
    projectName ? h("p", { className: "cait-hint" }, t("deliver.projectHint", { name: projectName })) : null,
    h(
      "div",
      { className: "cait-formrow" },
      h("label", { className: "cait-field" }, h("span", null, t("deliver.client")), h("input", {
        className: "cait-input",
        value: client,
        onChange: (event) => setClient(event.target.value)
      })),
      h("label", { className: "cait-field" }, h("span", null, t("deliver.batch")), h("input", {
        className: "cait-input",
        value: batch,
        onChange: (event) => setBatch(event.target.value)
      }))
    ),
    h(
      "div",
      { className: "cait-chips" },
      h("span", { className: "cait-chip is-danger" }, `${t("deliver.blocking")} ${counts.high}`),
      h("span", { className: "cait-chip is-warn" }, `${t("deliver.review")} ${counts.medium}`),
      h("span", { className: "cait-chip" }, `${t("deliver.notice")} ${counts.low}`),
      h("span", { className: "cait-chip" }, `${t("deliver.unconfirmed")} ${checks?.unconfirmed ?? 0}`)
    ),
    items.length ? h(
      "ul",
      { className: "cait-issues" },
      items.slice(0, 12).map(
        (item) => h(
          "li",
          { key: `${item.index}-${item.code}`, className: `cait-issue is-${item.severity}` },
          h("button", { type: "button", className: "cait-linkbtn", onClick: () => onJump(item.index) }, `#${item.index + 1}`),
          h("span", { className: "cait-issue-code" }, item.code),
          h("span", { className: "cait-issue-msg" }, item.message)
        )
      )
    ) : h("p", { className: "cait-hint" }, t("deliver.clean")),
    h(
      "div",
      { className: "cait-checks" },
      [
        ["target", "deliver.includeTarget"],
        ["bilingual", "deliver.includeBilingual"],
        ["glossary", "deliver.includeGlossary"],
        ["qa", "deliver.includeQa"],
        ["analysis", "deliver.includeAnalysis"],
        ["notes", "deliver.includeNotes"],
        ["readme", "deliver.includeReadme"]
      ].map(
        ([key, label]) => h(
          "label",
          { key, className: "cait-check" },
          h("input", { type: "checkbox", checked: include[key], onChange: () => toggle(key) }),
          h("span", null, t(label))
        )
      )
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn", onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-primary",
          disabled: Boolean(busy),
          onClick: () => onRun({ include, client, batch })
        },
        busy ? h(Spinner, { size: 13 }) : h(Icon, { name: "download", size: 13 }),
        h("span", null, t("deliver.download"))
      )
    )
  );
}
function BatchModal({ t, busy, documentId, selection, advice, onSelect, onRun, onClose }) {
  const filters = ["pending", "unconfirmed", "risk", "duplicate", "new", "fuzzy", "locked", "notes", "sameAsTarget"];
  return h(
    Modal,
    { title: t("batch.title"), onClose, wide: true },
    h("p", { className: "cait-hint" }, t("batch.hint")),
    advice?.message ? h("p", { className: "cait-hint" }, advice.message) : null,
    h(
      "div",
      { className: "cait-chips" },
      filters.map(
        (filter) => h(
          "button",
          {
            key: filter,
            type: "button",
            className: `cait-chip${selection?.filter === filter ? " is-active" : ""}`,
            onClick: () => onSelect(filter)
          },
          t(`batch.filter.${filter}`)
        )
      )
    ),
    h(
      "p",
      { className: "cait-hint" },
      t("batch.selected", { count: selection?.indexes?.length ?? 0 })
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn", onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          disabled: Boolean(busy) || !selection?.indexes?.length,
          onClick: () => onRun({ action: "confirm", documentId, indexes: selection.indexes })
        },
        t("batch.confirm")
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          disabled: Boolean(busy) || !selection?.indexes?.length,
          onClick: () => onRun({ action: "lock", documentId, indexes: selection.indexes })
        },
        t("batch.lock")
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          disabled: Boolean(busy) || !selection?.indexes?.length,
          onClick: () => onRun({ action: "unlock", documentId, indexes: selection.indexes })
        },
        t("batch.unlock")
      ),
      selection?.filter === "sameAsTarget" ? h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          disabled: Boolean(busy) || !selection?.indexes?.length,
          onClick: () => onRun({ action: "copy", documentId, indexes: selection.indexes })
        },
        t("batch.copySource")
      ) : null,
      h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          disabled: Boolean(busy) || !selection?.indexes?.length,
          onClick: () => onRun({ action: "clear", documentId, indexes: selection.indexes })
        },
        t("batch.clear")
      )
    )
  );
}
function QuoteModal({ t, busy, state, quote, postEdit, onSave, onRefresh, onExport, onLabels, onClose }) {
  const [currency, setCurrency] = useState(state?.currency ?? "CNY");
  const [rate, setRate] = useState(String(state?.rate ?? 120));
  const [minimum, setMinimum] = useState(String(state?.minimum ?? 0));
  const [discounts, setDiscounts] = useState(state?.discounts ?? {});
  const [client, setClient] = useState(quote?.client ?? "");
  const [batch, setBatch] = useState(quote?.batch ?? "");
  useEffect(() => {
    if (!state) return;
    setCurrency(state.currency);
    setRate(String(state.rate));
    setMinimum(String(state.minimum));
    setDiscounts(state.discounts ?? {});
  }, [state]);
  const lines = quote?.lines ?? [];
  const setDiscount = (key, value) => setDiscounts((current) => ({ ...current, [key]: Number(value) }));
  return h(
    Modal,
    { title: t("quote.title"), onClose, wide: true },
    h("p", { className: "cait-hint" }, t("quote.hint")),
    h(
      "div",
      { className: "cait-formrow" },
      h("label", { className: "cait-field" }, h("span", null, t("quote.currency")), h("input", {
        className: "cait-input",
        value: currency,
        onChange: (event) => setCurrency(event.target.value)
      })),
      h("label", { className: "cait-field" }, h("span", null, `${t("quote.rate")} (${state?.unitLabel ?? ""})`), h("input", {
        className: "cait-input",
        value: rate,
        onChange: (event) => setRate(event.target.value)
      })),
      h("label", { className: "cait-field" }, h("span", null, t("quote.minimum")), h("input", {
        className: "cait-input",
        value: minimum,
        onChange: (event) => setMinimum(event.target.value)
      }))
    ),
    h(
      "table",
      { className: "cait-table" },
      h(
        "thead",
        null,
        h(
          "tr",
          null,
          h("th", null, t("quote.bucket")),
          h("th", null, t("quote.segments")),
          h("th", null, t("quote.words")),
          h("th", null, t("quote.discount")),
          h("th", null, t("quote.amount"))
        )
      ),
      h(
        "tbody",
        null,
        lines.map(
          (line) => h(
            "tr",
            { key: line.bucket },
            h("td", null, line.label),
            h("td", null, line.segments),
            h("td", null, line.words),
            h(
              "td",
              null,
              h("input", {
                className: "cait-input",
                style: { width: "64px" },
                value: discounts[line.bucket] ?? line.discount,
                onChange: (event) => setDiscount(line.bucket, event.target.value)
              })
            ),
            h("td", null, `${line.amount} ${quote?.currency ?? ""}`)
          )
        )
      )
    ),
    h(
      "p",
      { className: "cait-hint" },
      `${t("quote.subtotal")}：${quote?.subtotal ?? 0} ${quote?.currency ?? ""} · ${t("quote.total")}：${quote?.total ?? 0} ${quote?.currency ?? ""}`
    ),
    postEdit ? h(
      "p",
      { className: "cait-hint" },
      `${t("quote.postEdit")}：${t("quote.postEditValue", {
        entries: postEdit.entries,
        keep: Math.round((postEdit.averageKeep ?? 0) * 100)
      })}`
    ) : null,
    h(
      "div",
      { className: "cait-formrow" },
      h("label", { className: "cait-field" }, h("span", null, t("deliver.client")), h("input", {
        className: "cait-input",
        value: client,
        onChange: (event) => setClient(event.target.value)
      })),
      h("label", { className: "cait-field" }, h("span", null, t("deliver.batch")), h("input", {
        className: "cait-input",
        value: batch,
        onChange: (event) => setBatch(event.target.value)
      }))
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn", onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          disabled: Boolean(busy),
          onClick: () => onLabels({ client, batch })
        },
        t("quote.saveLabels")
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          disabled: Boolean(busy),
          onClick: () => onSave({ currency, rate, minimum, discounts })
        },
        t("quote.save")
      ),
      h(
        "button",
        { type: "button", className: "cait-btn", disabled: Boolean(busy), onClick: () => onRefresh() },
        t("quote.refresh")
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-primary",
          disabled: Boolean(busy),
          onClick: () => onExport("txt")
        },
        h(Icon, { name: "download", size: 13 }),
        h("span", null, t("quote.export"))
      )
    )
  );
}
function LocalMtFields({ t, busy, value, onChange, onTest, result, hasKey }) {
  const field = (label, key, extra) => h(
    "label",
    { className: "cait-field" },
    h("span", null, label),
    h("input", {
      className: "cait-input",
      value: value[key] ?? "",
      onChange: (event) => onChange({ [key]: event.target.value }),
      ...extra || {}
    })
  );
  return h(
    "div",
    null,
    h(
      "div",
      { className: "cait-formrow" },
      field("Base URL", "baseUrl", { placeholder: "http://127.0.0.1:1234/v1" }),
      field("Model", "model", { placeholder: "qwen2.5-14b-instruct" })
    ),
    h(
      "div",
      { className: "cait-formrow" },
      field(t("mtlocal.apiKey"), "apiKey", {
        type: "password",
        placeholder: hasKey ? "••••••" : ""
      }),
      field(t("mtlocal.timeout"), "timeoutMs")
    ),
    hasKey ? h(
      "button",
      {
        type: "button",
        className: "cait-linkbtn is-danger",
        onClick: () => onChange({ apiKey: "", clearKey: true })
      },
      t("mtlocal.clearKey")
    ) : null,
    h(
      "div",
      { className: "cait-row", style: { gap: "9px", alignItems: "center", marginTop: "4px" } },
      h(
        "button",
        { type: "button", className: "cait-btn", disabled: Boolean(busy), onClick: () => onTest() },
        t("mtlocal.test")
      ),
      result ? h(
        "span",
        { className: "cait-hint" },
        result.ok ? t("mtlocal.testOk", { ms: result.latencyMs, model: result.model ?? "" }) : t("mtlocal.testFailed", { message: result.message ?? "" })
      ) : null
    )
  );
}

// client/components/dialogs.js
function ExportModal({ t, busy, onClose, onExport, onImportReview, qa }) {
  const issues = qa?.issueCount || 0;
  const items = [
    ["bilingual-md", t("modal.export.bilingualMd"), t("modal.export.bilingual"), "file"],
    ["bilingual-csv", t("modal.export.bilingualCsv"), t("modal.export.bilingual"), "file"],
    ["tmx", t("modal.export.tmx"), t("modal.export.bilingual"), "database"],
    ["target-txt", t("modal.export.targetTxt"), t("modal.export.target"), "download"],
    ["target-md", t("modal.export.targetMd"), t("modal.export.target"), "download"],
    ["docx", t("modal.export.docx"), t("modal.export.docxGroup"), "file"],
    ["bilingual-docx", t("modal.export.bilingualDocx"), t("modal.export.bilingual"), "file"],
    ["bilingual-xlsx", t("modal.export.bilingualXlsx"), t("modal.export.bilingual"), "file"],
    ["epub", t("modal.export.epub"), t("modal.export.epubGroup"), "file"],
    ["srt", t("modal.export.srt"), t("modal.export.subtitleGroup"), "file"],
    ["vtt", t("modal.export.vtt"), t("modal.export.subtitleGroup"), "file"],
    ["po", t("modal.export.po"), t("modal.export.localizationGroup"), "file"],
    ["apple-strings", t("modal.export.appleStrings"), t("modal.export.localizationGroup"), "file"],
    [
      "apple-stringsdict",
      t("modal.export.appleStringsdict"),
      t("modal.export.localizationGroup"),
      "file"
    ],
    ["android", t("modal.export.android"), t("modal.export.localizationGroup"), "file"],
    ["resx", t("modal.export.resx"), t("modal.export.localizationGroup"), "file"],
    ["arb", t("modal.export.arb"), t("modal.export.localizationGroup"), "file"],
    ["yaml", t("modal.export.yaml"), t("modal.export.localizationGroup"), "file"],
    ["properties", t("modal.export.properties"), t("modal.export.localizationGroup"), "file"],
    ["xliff", t("modal.export.xliff"), t("modal.export.localizationGroup"), "file"],
    ["xliff-review", t("modal.export.xliffReview"), t("modal.export.localizationGroup"), "file"],
    ["xliff2", t("modal.export.xliff2"), t("modal.export.localizationGroup"), "file"],
    ["sdlxliff", t("modal.export.sdlxliff"), t("modal.export.localizationGroup"), "file"],
    ["html", t("modal.export.html"), t("modal.export.webGroup"), "file"],
    ["json-tree", t("modal.export.jsonTree"), t("modal.export.webGroup"), "file"],
    ["rtf", t("modal.export.rtf"), t("modal.export.officeGroup"), "file"],
    ["xlsx", t("modal.export.xlsx"), t("modal.export.officeGroup"), "file"],
    ["pptx", t("modal.export.pptx"), t("modal.export.officeGroup"), "file"],
    ["document-json", t("modal.export.json"), t("modal.export.current"), "save"]
  ];
  return h(
    Modal,
    { title: t("modal.export.title"), onClose, wide: true },
    h("p", { className: "cait-confirm-text" }, t("modal.export.desc")),
    issues ? h(
      "div",
      { className: "cait-qa-banner" },
      h(Icon, { name: "alert", size: 12 }),
      h(
        "span",
        null,
        `${t("qa.exportBanner", { count: issues })} `,
        t("qa.counts", {
          placeholder: qa.counts.PLACEHOLDER_MISSING,
          number: qa.counts.NUMBER_MISMATCH,
          term: qa.counts.TERM_NOT_USED,
          empty: qa.counts.EMPTY_TARGET
        })
      )
    ) : null,
    h(
      "div",
      { className: "cait-export-grid" },
      items.map(
        ([format, label, group, icon]) => h(
          "button",
          {
            key: format,
            className: "cait-export-item",
            onClick: () => onExport(format),
            disabled: Boolean(busy)
          },
          h(Icon, { name: icon, size: 15 }),
          h("span", null, h("strong", null, label), h("small", null, group))
        )
      )
    ),
    onImportReview ? h(
      "div",
      { className: "cait-review-import" },
      h("p", { className: "cait-libnote" }, t("modal.export.reviewImportHint")),
      h(
        "label",
        { className: "cait-btn" },
        h(Icon, { name: "upload", size: 13 }),
        t("modal.export.reviewImport"),
        h("input", {
          type: "file",
          accept: ".xliff,.xlf,application/x-xliff+xml",
          style: { display: "none" },
          disabled: Boolean(busy),
          onChange: (event) => {
            const file = event.target.files?.[0];
            if (file) onImportReview(file);
            event.target.value = "";
          }
        })
      )
    ) : null
  );
}
function SettingsModal({
  t,
  settings,
  mtRoutes,
  mtLocal,
  busy,
  onClose,
  onSave,
  onTestMtLocal,
  onOpenAiConsole
}) {
  const [form, setForm] = useState({
    sourceLang: settings.sourceLang,
    targetLang: settings.targetLang,
    fuzzyThreshold: settings.fuzzyThreshold,
    tmLimit: settings.tmLimit,
    uiLang: settings.uiLang || "auto",
    preprocess: {
      normalizeWhitespace: settings.preprocess?.normalizeWhitespace !== false,
      stripInvisible: settings.preprocess?.stripInvisible !== false,
      collapseBlankLines: settings.preprocess?.collapseBlankLines !== false
    },
    mt: {
      provider: settings.mt.provider,
      model: settings.mt.model,
      temperature: settings.mt.temperature
    },
    startAtHome: settings.startAtHome === true,
    mtMode: mtLocal?.enabled ? "local" : "route",
    mtLocal: {
      baseUrl: mtLocal?.baseUrl ?? "",
      model: mtLocal?.model ?? "",
      apiKey: "",
      timeoutMs: String(mtLocal?.timeoutMs ?? 6e4),
      clearKey: false
    }
  });
  const [mtResult, setMtResult] = useState(null);
  const routes = Array.isArray(mtRoutes?.providers) ? mtRoutes.providers : [];
  const route = routes.find((item) => item.id === form.mt.provider);
  const models = Array.isArray(route?.models) ? route.models : [];
  const routeMissing = form.mt.provider !== "mock" && !route;
  const routeLabel = (item, separator) => {
    const sep = separator || " · ";
    const base = `${item.name} (${item.id})`;
    if (item.hasModels === false) return `${base}${sep}${t("modal.settings.noModels")}`;
    if (item.wrapper) return `${base}${sep}${t("modal.settings.wrapperRoute")}`;
    return base;
  };
  const setMt = (patch) => setForm((current) => ({ ...current, mt: { ...current.mt, ...patch } }));
  const setPre = (patch) => setForm((current) => ({ ...current, preprocess: { ...current.preprocess, ...patch } }));
  const selectProvider = (provider) => {
    const nextRoute = routes.find((item) => item.id === provider);
    setForm((current) => ({
      ...current,
      mt: {
        ...current.mt,
        provider,
        model: provider === "mock" ? "cait-mock" : nextRoute?.models?.[0]?.id || ""
      }
    }));
  };
  const submit = (event) => {
    event.preventDefault();
    const patch = {
      sourceLang: form.sourceLang,
      targetLang: form.targetLang,
      fuzzyThreshold: Number(form.fuzzyThreshold),
      tmLimit: Number(form.tmLimit),
      uiLang: form.uiLang,
      preprocess: {
        normalizeWhitespace: Boolean(form.preprocess.normalizeWhitespace),
        stripInvisible: Boolean(form.preprocess.stripInvisible),
        collapseBlankLines: Boolean(form.preprocess.collapseBlankLines)
      },
      mt: {
        provider: form.mt.provider,
        model: form.mt.model,
        temperature: Number(form.mt.temperature)
      },
      startAtHome: Boolean(form.startAtHome),
      mtLocal: form.mtMode === "local" ? {
        enabled: true,
        baseUrl: String(form.mtLocal.baseUrl ?? "").trim(),
        model: String(form.mtLocal.model ?? "").trim(),
        timeoutMs: Number(form.mtLocal.timeoutMs) || 6e4,
        ...form.mtLocal.clearKey ? { apiKey: "" } : String(form.mtLocal.apiKey ?? "").trim() ? { apiKey: String(form.mtLocal.apiKey).trim() } : {}
      } : { enabled: false }
    };
    onSave(patch);
  };
  return h(
    Modal,
    { title: t("modal.settings.title"), onClose, wide: true },
    h(
      "form",
      { onSubmit: submit },
      h(
        "div",
        { className: "cait-settings-section" },
        h("h4", { className: "cait-settings-title" }, t("modal.settings.ui")),
        h(
          "label",
          { className: "cait-field" },
          h("span", null, t("modal.settings.uiLanguage")),
          h(
            "select",
            {
              className: "cait-input",
              value: form.uiLang,
              onChange: (event) => setForm({ ...form, uiLang: event.target.value })
            },
            UI_LANGS.map(
              ([code, label]) => h("option", { key: code, value: code }, label || t("modal.settings.uiAuto"))
            )
          )
        ),
        h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, withBrand(t, t("modal.settings.uiHint"))),
        h(
          "label",
          { className: "cait-check" },
          h("input", {
            type: "checkbox",
            checked: Boolean(form.startAtHome),
            onChange: (event) => setForm({ ...form, startAtHome: event.target.checked })
          }),
          h("span", null, t("modal.settings.startAtHome"))
        ),
        h("p", { className: "cait-mt-hint" }, t("modal.settings.startAtHomeHint"))
      ),
      h(
        "div",
        { className: "cait-settings-section" },
        h("h4", { className: "cait-settings-title" }, t("modal.settings.languages")),
        h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, t("modal.settings.languagesHint")),
        h(
          "div",
          { className: "cait-grid2" },
          h(
            "label",
            { className: "cait-field" },
            h("span", null, t("modal.new.sourceLang")),
            h(
              "select",
              {
                className: "cait-input",
                value: form.sourceLang,
                onChange: (event) => setForm({ ...form, sourceLang: event.target.value })
              },
              LANGUAGES.map(
                ([code, label]) => h("option", { key: code, value: code }, `${label} (${code})`)
              )
            )
          ),
          h(
            "label",
            { className: "cait-field" },
            h("span", null, t("modal.new.targetLang")),
            h(
              "select",
              {
                className: "cait-input",
                value: form.targetLang,
                onChange: (event) => setForm({ ...form, targetLang: event.target.value })
              },
              LANGUAGES.map(
                ([code, label]) => h("option", { key: code, value: code }, `${label} (${code})`)
              )
            )
          )
        )
      ),
      h(
        "div",
        { className: "cait-settings-section" },
        h("h4", { className: "cait-settings-title" }, t("modal.settings.preprocess")),
        h(
          "p",
          { className: "cait-mt-hint", style: { marginTop: 0 } },
          t("modal.settings.preprocessHint")
        ),
        ["normalizeWhitespace", "stripInvisible", "collapseBlankLines"].map(
          (key) => h(
            "label",
            { key, className: "cait-checkline" },
            h("input", {
              type: "checkbox",
              checked: Boolean(form.preprocess[key]),
              onChange: (event) => setPre({ [key]: event.target.checked })
            }),
            t(`modal.settings.pre.${key}`)
          )
        )
      ),
      h(
        "div",
        { className: "cait-settings-section" },
        h("h4", { className: "cait-settings-title" }, t("modal.settings.tm")),
        h(
          "div",
          { className: "cait-field" },
          h(
            "div",
            { className: "cait-fieldhead" },
            h("span", null, `${t("modal.settings.fuzzy")} · ${fuzzyPercent(form.fuzzyThreshold)}%`),
            // Offered only while the slider is away from the default, so the
            // control never takes space in the usual case.
            fuzzyPercent(form.fuzzyThreshold) === fuzzyPercent(DEFAULT_FUZZY_THRESHOLD) ? null : h(
              "button",
              {
                className: "cait-linkbtn cait-fieldreset",
                type: "button",
                onClick: () => setForm({ ...form, fuzzyThreshold: DEFAULT_FUZZY_THRESHOLD })
              },
              t("modal.settings.resetDefault")
            )
          ),
          h("input", {
            className: "cait-range",
            type: "range",
            min: 0.3,
            max: 1,
            step: 0.05,
            value: form.fuzzyThreshold,
            onChange: (event) => setForm({ ...form, fuzzyThreshold: event.target.value })
          }),
          h("p", { className: "cait-fieldhint" }, t("modal.settings.fuzzyHint"))
        ),
        h(
          "label",
          { className: "cait-field" },
          h("span", null, t("modal.settings.limit")),
          h("input", {
            className: "cait-input",
            type: "number",
            min: 1,
            max: 20,
            value: form.tmLimit,
            onChange: (event) => setForm({ ...form, tmLimit: event.target.value })
          })
        )
      ),
      h(
        "div",
        { className: "cait-settings-section" },
        h("h4", { className: "cait-settings-title" }, t("modal.settings.mt")),
        h(
          "div",
          { className: "cait-segmented", style: { marginBottom: "7px" } },
          h(
            "button",
            {
              type: "button",
              className: form.mtMode === "route" ? "active" : "",
              onClick: () => setForm((current) => ({ ...current, mtMode: "route" }))
            },
            t("modal.settings.mtModeRoute")
          ),
          h(
            "button",
            {
              type: "button",
              className: form.mtMode === "local" ? "active" : "",
              onClick: () => setForm((current) => ({ ...current, mtMode: "local" }))
            },
            t("modal.settings.mtModeLocal")
          )
        ),
        h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, t("modal.settings.mtModeHint")),
        form.mtMode === "local" ? h(
          "div",
          null,
          h(LocalMtFields, {
            t,
            busy: Boolean(busy),
            value: form.mtLocal,
            onChange: (patch) => setForm((current) => ({ ...current, mtLocal: { ...current.mtLocal, ...patch } })),
            onTest: async () => {
              if (!onTestMtLocal) return null;
              const payload = {
                enabled: true,
                baseUrl: String(form.mtLocal.baseUrl ?? "").trim(),
                model: String(form.mtLocal.model ?? "").trim(),
                timeoutMs: Number(form.mtLocal.timeoutMs) || 6e4,
                ...form.mtLocal.clearKey ? { apiKey: "" } : String(form.mtLocal.apiKey ?? "").trim() ? { apiKey: String(form.mtLocal.apiKey).trim() } : {}
              };
              const next = await onTestMtLocal(payload);
              setMtResult(next);
              return next;
            },
            result: mtResult,
            hasKey: Boolean(mtLocal?.hasKey) && !form.mtLocal.clearKey
          })
        ) : h(
          "div",
          null,
          h(
            "label",
            { className: "cait-field" },
            h("span", null, t("modal.settings.provider")),
            h(
              "select",
              {
                className: "cait-input",
                value: form.mt.provider,
                onChange: (event) => selectProvider(event.target.value)
              },
              h("option", { value: "mock" }, t("mt.mock")),
              routes.map(
                (item) => h(
                  "option",
                  { key: item.id, value: item.id, disabled: item.hasModels === false },
                  routeLabel(item)
                )
              ),
              routeMissing ? h("option", { value: form.mt.provider }, t("modal.settings.routeMissing")) : null
            )
          ),
          h(
            "p",
            { className: "cait-mt-hint", style: { marginTop: 0 } },
            withBrand(t, t("modal.settings.routeHint"))
          ),
          routes.length === 0 || mtRoutes?.fallback ? h("p", { className: "cait-mt-hint" }, mtRoutes?.message || t("modal.settings.noRoutes")) : null,
          form.mt.provider === "mock" ? h(
            "p",
            { className: "cait-mt-hint", style: { marginTop: 0, marginBottom: 9 } },
            t("modal.settings.mockHint")
          ) : h(
            "div",
            { className: "cait-settings-sub" },
            h(
              "label",
              { className: "cait-field" },
              h("span", null, t("modal.settings.model")),
              models.length ? h(
                "select",
                {
                  className: "cait-input",
                  value: form.mt.model,
                  onChange: (event) => setMt({ model: event.target.value })
                },
                models.map(
                  (model) => h(
                    "option",
                    { key: model.id, value: model.id },
                    `${model.name} (${model.id})`
                  )
                )
              ) : h("input", {
                className: "cait-input",
                value: form.mt.model,
                readOnly: true,
                placeholder: t("modal.settings.noModels")
              })
            )
          )
        )
      ),
      h(
        "div",
        { className: "cait-settings-section" },
        h("h4", { className: "cait-settings-title" }, t("modal.settings.aiTitle")),
        h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, t("modal.settings.aiHint")),
        h(
          "button",
          {
            type: "button",
            className: "cait-btn",
            disabled: Boolean(busy),
            onClick: () => {
              onClose();
              onOpenAiConsole?.();
            }
          },
          h(Icon, { name: "sliders", size: 13 }),
          t("modal.settings.openConsole")
        )
      ),
      h(
        "div",
        { className: "cait-modal-actions" },
        h(
          "button",
          { type: "button", className: "cait-btn cait-btn-ghost", onClick: onClose },
          t("modal.settings.cancel")
        ),
        h(
          "button",
          { type: "submit", className: "cait-btn cait-btn-primary", disabled: Boolean(busy) },
          busy === "settings" ? h(Spinner) : null,
          t("modal.settings.save")
        )
      )
    )
  );
}
function ConfirmModal({ t, state, busy, onClose, onConfirm, onRemember }) {
  return h(
    Modal,
    { title: state.title || t("modal.confirm.title"), onClose },
    h("p", { className: "cait-confirm-text" }, state.message),
    state.checkbox ? h(
      "label",
      { className: "cait-confirm-check" },
      h("input", {
        type: "checkbox",
        checked: Boolean(state.remember),
        onChange: (event) => onRemember?.(event.currentTarget.checked)
      }),
      h("span", null, state.checkbox)
    ) : null,
    h(
      "div",
      { className: "cait-modal-actions" },
      h(
        "button",
        { className: "cait-btn cait-btn-ghost", onClick: onClose, disabled: Boolean(busy) },
        t("modal.confirm.cancel")
      ),
      h(
        "button",
        {
          className: state.danger === false ? "cait-btn cait-btn-primary" : "cait-btn cait-btn-danger",
          onClick: onConfirm,
          disabled: Boolean(busy)
        },
        busy ? h(Spinner) : null,
        state.confirmLabel || t("modal.confirm.ok")
      )
    )
  );
}
var DOC_BRIEF_KEYS = ["domain", "audience", "tone", "notes", "doNotTranslate", "styleSample"];
function docBriefHasFields(doc) {
  const brief = doc?.brief;
  if (!brief) return false;
  return DOC_BRIEF_KEYS.some((key) => String(brief[key] ?? "").trim());
}
function AiChatModal({ t, doc, ai, busy, mode, segment, index = 0, total = 0, onClose, onSend, onSaveDocPreset, onSaveProjectPreset, onClear }) {
  const [text, setText] = useState("");
  const listRef = useRef(null);
  useEffect(() => {
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [ai.messages, ai.busy]);
  const send = () => {
    const value = text.trim();
    if (!value || ai.busy) return;
    setText("");
    onSend(value);
  };
  const [helpOpen, setHelpOpen] = useState(false);
  if (helpOpen) {
    return h(
      Modal,
      { title: t("ai.helpTitle"), onClose: () => setHelpOpen(false), wide: true },
      h(
        "div",
        { className: "cait-ai-help" },
        h("p", null, t("ai.helpPoint1")),
        h("p", null, t("ai.helpPoint2")),
        h("p", null, t("ai.helpPoint3"))
      ),
      h(
        "div",
        { className: "cait-modal-actions cait-ai-foot-actions", style: { marginTop: 12 } },
        h(
          "button",
          { className: "cait-btn cait-btn-primary", onClick: () => setHelpOpen(false) },
          t("ai.helpBack")
        )
      )
    );
  }
  const hint = t("ai.hint");
  const inboxDoc = doc?.projectId === "project_inbox";
  const bubble = (item, index2) => h(
    "div",
    {
      key: `bubble-${index2}`,
      style: {
        display: "flex",
        gap: 8,
        padding: "6px 9px",
        borderRadius: 8,
        marginBottom: 6,
        background: item.role === "user" ? "rgba(80,120,255,0.12)" : "rgba(128,128,128,0.10)"
      }
    },
    h(
      "span",
      { style: { flex: "0 0 auto", fontSize: 11, opacity: 0.6, paddingTop: 3 } },
      item.role === "user" ? t("ai.you") : t("ai.name")
    ),
    h("div", { style: { whiteSpace: "pre-wrap", lineHeight: 1.55, minWidth: 0 } }, item.content)
  );
  const brief = ai.brief || null;
  const briefRows = brief ? Object.keys(brief).filter((key) => brief[key]).map((key) => `${key}: ${brief[key]}`) : [];
  return h(
    Modal,
    { title: t("ai.title"), onClose, wide: true, tone: "ai" },
    h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, doc ? hint : t("ai.noDocument")),
    segment ? h(
      "div",
      { className: "cait-ai-segctx" },
      h(
        "div",
        { className: "cait-ai-segctx-head" },
        t("ai.segmentContext").replace("{index}", String(index + 1)).replace("{total}", String(total))
      ),
      h("p", { className: "cait-ai-segctx-src" }, segment.source || ""),
      segment.target ? h(
        "p",
        { className: "cait-ai-segctx-target" },
        h("span", { className: "cait-ai-segctx-label" }, t("ai.segmentTarget")),
        segment.target
      ) : null
    ) : null,
    h(
      "div",
      {
        ref: listRef,
        style: { maxHeight: "38vh", overflowY: "auto", padding: "2px", marginBottom: 8 }
      },
      ai.messages.length ? ai.messages.map(bubble) : h("p", { className: "cait-mt-hint" }, t("ai.empty")),
      ai.busy ? h("p", { className: "cait-mt-hint" }, h(Spinner), t("ai.thinking")) : null
    ),
    brief && briefRows.length ? h(
      "div",
      {
        style: {
          border: "1px solid rgba(128,128,128,0.28)",
          borderRadius: 8,
          padding: "8px 10px",
          marginBottom: 8
        }
      },
      h("div", { style: { fontWeight: 600, marginBottom: 4 } }, t("ai.briefPreview")),
      h(
        "div",
        { style: { whiteSpace: "pre-wrap", fontSize: 12, opacity: 0.85, marginBottom: 6 } },
        briefRows.join("\n")
      )
    ) : null,
    ai.error ? h("p", { className: "cait-mt-hint", style: { color: "var(--cait-danger, #d9534f)" } }, ai.error) : null,
    h(
      "div",
      { style: { display: "flex", gap: 8, alignItems: "flex-end" } },
      h("textarea", {
        className: "cait-textarea",
        rows: 2,
        style: { flex: 1, minWidth: 0 },
        value: text,
        placeholder: t("ai.placeholder"),
        onChange: (event) => setText(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            send();
          }
        }
      }),
      h(
        "button",
        { className: "cait-btn cait-btn-primary", onClick: send, disabled: Boolean(ai.busy) || !doc },
        ai.busy ? h(Spinner) : t("ai.send")
      )
    ),
    ai.messages.length && docBriefHasFields(doc) ? h("p", { className: "cait-ai-foot-hint" }, t("ai.docOverrideShort")) : null,
    h(
      "div",
      { className: "cait-ai-foot" },
      ai.messages.length && docBriefHasFields(doc) ? null : null,
      h(
        "div",
        { className: "cait-ai-foot-actions" },
        ai.messages.length ? h(
          "button",
          { className: "cait-btn cait-btn-primary", onClick: onSaveDocPreset, disabled: Boolean(ai.busy) || !doc },
          t("ai.saveDocPreset")
        ) : null,
        ai.messages.length && !inboxDoc ? h(
          "button",
          { className: "cait-btn cait-btn-ghost", onClick: onSaveProjectPreset, disabled: Boolean(ai.busy) || !doc },
          t("ai.saveProjectPreset")
        ) : null,
        h("span", { className: "cait-ai-foot-spacer" }),
        h(
          "button",
          { className: "cait-btn cait-btn-ghost", onClick: () => setHelpOpen(true), title: t("ai.helpTitle") },
          h(Icon, { name: "book", size: 13 }),
          t("ai.help")
        ),
        h("button", { className: "cait-btn cait-btn-ghost", onClick: onClose }, t("ai.close")),
        ai.messages.length ? h("button", { className: "cait-btn cait-btn-ghost", onClick: onClear, disabled: Boolean(ai.busy) }, t("ai.clear")) : null
      )
    )
  );
}
function TermModal({ t, doc, state, busy, initial, onSave, onClose }) {
  const [source, setSource] = useState(initial?.source || "");
  const [target, setTarget] = useState(initial?.target || "");
  const [note, setNote] = useState("");
  const [glossaryId, setGlossaryId] = useState(state?.defaultGlossaryId || "");
  const [remember, setRemember] = useState(false);
  const mounted = state?.mounted || [];
  useEffect(() => {
    const preferred = state?.defaultGlossaryId || "";
    if (preferred) setGlossaryId((current) => current || preferred);
  }, [state?.defaultGlossaryId]);
  const canSave = source.trim().length > 0 && target.trim().length > 0 && !busy;
  return h(
    Modal,
    { title: t("term.defineTitle"), onClose, wide: true },
    h("p", { className: "cait-mt-hint" }, t("term.defineHint")),
    state && state.hintSeen === false ? h("p", { className: "cait-mt-hint" }, t("term.firstHint")) : null,
    h(
      "div",
      { className: "cait-field" },
      h("label", null, t("term.source") + " · " + (doc?.sourceLang || "")),
      h("input", {
        className: "cait-input",
        value: source,
        onChange: (event) => setSource(event.target.value),
        disabled: busy
      })
    ),
    h(
      "div",
      { className: "cait-field" },
      h("label", null, t("term.target") + " · " + (doc?.targetLang || "")),
      h("textarea", {
        className: "cait-textarea",
        value: target,
        onChange: (event) => setTarget(event.target.value),
        rows: 3,
        disabled: busy
      })
    ),
    mounted.length ? h(
      "div",
      { className: "cait-field" },
      h("label", null, t("term.library")),
      h(
        "select",
        {
          className: "cait-input",
          value: glossaryId,
          disabled: mounted.length < 2 || busy,
          onChange: (event) => setGlossaryId(event.target.value)
        },
        mounted.map(
          (item) => h(
            "option",
            { key: item.glossaryId, value: item.glossaryId },
            item.name + " (" + item.entries + ")"
          )
        )
      ),
      h(
        "label",
        { className: "cait-check" },
        h("input", {
          type: "checkbox",
          checked: remember,
          onChange: (event) => setRemember(event.target.checked),
          disabled: busy
        }),
        t("term.remember")
      )
    ) : null,
    h(
      "div",
      { className: "cait-field" },
      h("label", null, t("term.note")),
      h("input", {
        className: "cait-input",
        value: note,
        onChange: (event) => setNote(event.target.value),
        disabled: busy
      })
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h(
        "button",
        { className: "cait-btn cait-btn-ghost", onClick: onClose, disabled: busy },
        t("term.cancel")
      ),
      h(
        "button",
        {
          className: "cait-btn cait-btn-primary",
          disabled: !canSave,
          onClick: () => onSave({
            source: source.trim(),
            target: target.trim(),
            note,
            glossaryId,
            remember
          })
        },
        busy ? h(Spinner) : t("term.save")
      )
    )
  );
}
function LibraryIoModal({
  t,
  busy,
  mode,
  kind,
  libraries,
  initialLibraryId,
  initialFormat,
  formats,
  onCancel,
  onConfirm
}) {
  const isImport = mode === "import";
  const [libraryId, setLibraryId] = useState(initialLibraryId || libraries[0]?.id || "");
  const [format, setFormat] = useState(initialFormat);
  const [file, setFile] = useState(null);
  const fileRef = useRef(null);
  const confirmDisabled = Boolean(busy) || !libraryId || isImport && !file;
  return h(
    Modal,
    { title: t(isImport ? "library.import" : "library.export"), onClose: onCancel },
    h("p", { className: "cait-mt-hint" }, t(isImport ? "library.ioHintImport" : "library.ioHintExport")),
    h(
      "label",
      { className: "cait-field" },
      h("span", null, t(isImport ? "library.ioLibrary" : "library.ioSource")),
      h(
        "select",
        {
          className: "cait-input",
          value: libraryId,
          onChange: (event) => setLibraryId(event.target.value),
          disabled: Boolean(busy)
        },
        libraries.map((library) => h("option", { key: library.id, value: library.id }, library.name))
      )
    ),
    isImport ? h(
      "div",
      { className: "cait-field" },
      h("span", null, t("library.ioFile")),
      h("input", {
        ref: fileRef,
        type: "file",
        accept: kind === "tm" ? ".tmx" : ".tbx,.csv,.tsv,.txt,.json",
        style: { display: "none" },
        onChange: (event) => {
          setFile(event.target.files?.[0] || null);
          event.target.value = "";
        }
      }),
      h(
        "div",
        { className: "cait-formrow" },
        h(
          "button",
          { className: "cait-btn", onClick: () => fileRef.current?.click(), disabled: Boolean(busy) },
          h(Icon, { name: "folder", size: 12 }),
          t("library.ioChooseFile")
        ),
        h("span", { className: "cait-hint" }, file ? file.name : t("library.ioNoFile"))
      )
    ) : h(
      "label",
      { className: "cait-field" },
      h("span", null, t("library.ioFormat")),
      h(
        "select",
        {
          className: "cait-input",
          value: format,
          onChange: (event) => setFormat(event.target.value),
          disabled: Boolean(busy)
        },
        formats.map((item) => h("option", { key: item, value: item }, item.toUpperCase()))
      )
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { className: "cait-btn", onClick: onCancel, disabled: Boolean(busy) }, t("panel.cancel")),
      h(
        "button",
        {
          className: "cait-btn cait-btn-primary",
          onClick: () => onConfirm(isImport ? { libraryId, file } : { libraryId, format }),
          disabled: confirmDisabled
        },
        busy ? h(Spinner) : t(isImport ? "library.import" : "library.export")
      )
    )
  );
}
function splitPresetText(text) {
  return String(text || "").split(/[\r\n]+|[。；;！？!?]+|\.\s+/g).map((part) => part.replace(/\s+/g, " ").trim()).filter(Boolean);
}
function diffPresetText(before, after) {
  const plain = (value) => String(value || "").replace(/\s+/g, " ").trim();
  const left = splitPresetText(before);
  const right = splitPresetText(after);
  const lower = (list) => new Set(list.map((item) => item.toLowerCase()));
  const rightSet = lower(right);
  const leftSet = lower(left);
  return {
    same: plain(before) === plain(after),
    onlyBefore: left.filter((item) => !rightSet.has(item.toLowerCase())),
    onlyAfter: right.filter((item) => !leftSet.has(item.toLowerCase()))
  };
}
function PresetDiffPanel({ t, groups, onClose }) {
  const single = groups.length === 1;
  const title = single ? `${t("preset.diffTitle")} · ${t(`brief.${groups[0].key}`)}` : t("preset.diffAllTitle");
  const body = groups.map((group) => {
    const diff = diffPresetText(group.before, group.after);
    const list = [
      ...diff.onlyBefore.map(
        (text, index) => h(
          "div",
          { className: "cait-preset-diff-item is-before", key: `before-${index}` },
          h("span", { className: "cait-preset-diff-tag" }, t("preset.diffOnlyExisting")),
          h("span", { className: "cait-preset-diff-text" }, text)
        )
      ),
      ...diff.onlyAfter.map(
        (text, index) => h(
          "div",
          { className: "cait-preset-diff-item is-after", key: `after-${index}` },
          h("span", { className: "cait-preset-diff-tag" }, t("preset.diffOnlyIncoming")),
          h("span", { className: "cait-preset-diff-text" }, text)
        )
      )
    ];
    return h(
      "div",
      { className: "cait-preset-diff-group", key: group.key },
      h("div", { className: "cait-preset-diff-group-title" }, t(`brief.${group.key}`)),
      group.full ? h(
        "div",
        { className: "cait-preset-diff-grid" },
        h(
          "div",
          { className: "cait-preset-diff-pane-wrap" },
          h("div", { className: "cait-preset-diff-pane-title" }, t("preset.diffExisting")),
          h("div", { className: "cait-preset-diff-pane" }, group.before || t("preset.fieldEmpty"))
        ),
        h(
          "div",
          { className: "cait-preset-diff-pane-wrap" },
          h("div", { className: "cait-preset-diff-pane-title" }, t("preset.diffIncoming")),
          h("div", { className: "cait-preset-diff-pane" }, group.after || t("preset.fieldEmpty"))
        )
      ) : null,
      diff.same ? h("span", { className: "cait-preset-diff-same" }, t("preset.diffSame")) : h("div", { className: "cait-preset-diff-list" }, list)
    );
  });
  return h(
    "div",
    {
      className: "cait-overlay is-nested",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose();
      }
    },
    h(
      "div",
      {
        className: "cait-modal cait-modal-wide cait-preset-diff-modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": title
      },
      h(
        "div",
        { className: "cait-modal-head" },
        h("h3", null, title),
        h(
          "button",
          { className: "cait-iconbtn", onClick: onClose, "aria-label": t("preset.diffClose") },
          h(Icon, { name: "close", size: 14 })
        )
      ),
      h("div", { className: "cait-modal-body" }, body),
      h(
        "div",
        { className: "cait-modal-actions" },
        h("button", { type: "button", className: "cait-btn", onClick: onClose }, t("preset.diffClose"))
      )
    )
  );
}
function PresetModal({
  t,
  busy,
  brief,
  loading = false,
  meta = null,
  scope = "doc",
  onClose,
  onSave,
  learn,
  onLearn,
  onImportPreset,
  onExportPreset
}) {
  const initial = brief || {};
  const [form, setForm] = useState({
    domain: initial.domain || "",
    audience: initial.audience || "",
    tone: initial.tone || "",
    notes: initial.notes || "",
    doNotTranslate: initial.doNotTranslate || "",
    styleSample: initial.styleSample || ""
  });
  const [choices, setChoices] = useState({});
  const [learnMode, setLearnMode] = useState("bilingual");
  const [mergeMode, setMergeMode] = useState("fill");
  const [picked, setPicked] = useState({ source: [], target: [], single: [] });
  const [learnSources, setLearnSources] = useState(
    Array.isArray(initial.learnSources) ? initial.learnSources : []
  );
  const [imported, setImported] = useState(null);
  const [importError, setImportError] = useState("");
  const [learnHelp, setLearnHelp] = useState(false);
  const [learnOpen, setLearnOpen] = useState(false);
  const [fieldsOpen, setFieldsOpen] = useState(false);
  const [fieldOpen, setFieldOpen] = useState({});
  const [clearStep, setClearStep] = useState(0);
  const learned = learn?.fields || null;
  const sourceFields = learned || imported?.fields || null;
  const sourceKeys = sourceFields ? Object.keys(sourceFields) : [];
  const learnedFields = sourceKeys;
  useEffect(() => {
    if (!sourceFields) return;
    const replaceAll = mergeMode === "all";
    setChoices((prev) => {
      const next = { ...prev };
      for (const key of sourceKeys) {
        const before = String(initial[key] || "").trim();
        next[key] = next[key] || (replaceAll ? "replace" : before ? "keep" : "replace");
      }
      return next;
    });
    setForm((prev) => {
      const next = { ...prev };
      for (const key of sourceKeys) {
        if (replaceAll) next[key] = sourceFields[key];
        else if (!String(prev[key] || "").trim()) next[key] = sourceFields[key];
      }
      return next;
    });
  }, [learned, imported, mergeMode]);
  useEffect(() => {
    const entry2 = learn?.entry;
    if (!entry2) return;
    setLearnSources((prev) => {
      if (prev.some((item) => item.at === entry2.at && item.round === entry2.round)) return prev;
      return [...prev, entry2].slice(-12);
    });
  }, [learn?.entry]);
  const applyChoice = (key, mode) => {
    const value = sourceFields?.[key];
    if (!value) return;
    const before = String(initial[key] || "").trim();
    const merged = mode === "merge" && before ? `${before}

${value}` : value;
    setChoices((prev) => ({ ...prev, [key]: mode }));
    setForm((prev) => ({ ...prev, [key]: mode === "keep" ? before : merged }));
  };
  const conflictRows = sourceKeys.filter((key) => {
    const before = String(initial[key] || "").trim();
    if (!before) return false;
    return !diffPresetText(before, sourceFields?.[key]).same;
  });
  const [diffKey, setDiffKey] = useState("");
  const diffGroups = !diffKey ? null : diffKey === "all" ? conflictRows.map((key) => ({
    key,
    before: String(initial[key] || ""),
    after: String(sourceFields?.[key] || "")
  })) : [
    {
      key: diffKey,
      before: String(initial[diffKey] || ""),
      after: String(sourceFields?.[diffKey] || ""),
      full: true
    }
  ];
  const MAX_PER_SIDE = 3;
  const canLearn = learnMode === "pair" ? picked.source.length > 0 && picked.target.length > 0 : picked.single.length > 0;
  const addFiles = (slot, list) => {
    const merged = [...picked[slot], ...Array.from(list || [])].slice(0, MAX_PER_SIDE);
    setPicked((prev) => ({ ...prev, [slot]: merged }));
  };
  const removeFile = (slot, index) => setPicked((prev) => ({ ...prev, [slot]: prev[slot].filter((_, at) => at !== index) }));
  const pickerInput = (slot, labelKey) => h(
    "label",
    { className: "cait-btn cait-btn-ghost cait-learn-btn" },
    h(Icon, { name: "upload", size: 13 }),
    t(labelKey),
    h("input", {
      type: "file",
      multiple: true,
      accept: ".docx,.xlsx,.txt,.md,.csv",
      style: { display: "none" },
      disabled: Boolean(busy) || Boolean(learn?.busy),
      onChange: (event) => {
        const files = Array.from(event.target.files || []);
        event.target.value = "";
        if (files.length) addFiles(slot, files);
      }
    })
  );
  const fileList = (slot, labelKey) => h(
    "div",
    { className: "cait-learn-side" },
    h("span", { className: "cait-learn-side-label" }, t(labelKey)),
    picked[slot].length ? h(
      "div",
      { className: "cait-learn-files" },
      picked[slot].map(
        (file, index) => h(
          "span",
          { className: "cait-learn-file", key: `${file.name}-${index}`, title: file.name },
          h("span", { className: "cait-learn-file-name" }, file.name),
          h(
            "button",
            {
              className: "cait-learn-file-x",
              title: t("preset.removeFile"),
              onClick: () => removeFile(slot, index),
              disabled: Boolean(busy) || Boolean(learn?.busy)
            },
            "×"
          )
        )
      )
    ) : h("span", { className: "cait-mt-hint" }, t("preset.noFile")),
    pickerInput(slot, "preset.pickFile"),
    h(
      "span",
      { className: "cait-mt-hint" },
      t("preset.sideCount", { n: picked[slot].length, max: MAX_PER_SIDE })
    )
  );
  const startLearn = () => {
    if (!canLearn) return;
    const entries = learnMode === "pair" ? [
      ...picked.source.map((file) => ({ file, role: "source" })),
      ...picked.target.map((file) => ({ file, role: "target" }))
    ] : picked.single.map((file) => ({ file, role: "single" }));
    setPicked({ source: [], target: [], single: [] });
    onLearn(entries, learnMode);
  };
  const pickPresetFile = (event) => {
    const file = event.target.files?.[0] || null;
    event.target.value = "";
    if (!file || !onImportPreset) return;
    setImportError("");
    setImported(null);
    Promise.resolve(onImportPreset(file)).then((result) => {
      if (!result) {
        setImportError(t("preset.importFailed"));
        return;
      }
      setImported(result);
    });
  };
  const fieldInput = (key, placeholder, rows = 2) => h("textarea", {
    className: "cait-textarea",
    rows,
    value: form[key],
    placeholder: t(placeholder),
    onChange: (event) => setForm({ ...form, [key]: event.target.value })
  });
  const field = (key, label, placeholder, rows) => h("label", { className: "cait-field" }, h("span", null, t(label)), fieldInput(key, placeholder, rows));
  const fieldCard = (key, label, placeholder, rows) => {
    const open = fieldOpen[key] === true;
    const raw = String(form[key] || "").replace(/\s+/g, " ").trim();
    const summary = !raw ? t("preset.fieldEmpty") : raw.length > 30 ? `${raw.slice(0, 30)}…` : raw;
    return h(
      "div",
      { className: "cait-field-card" },
      h(
        "button",
        {
          type: "button",
          className: "cait-field-head",
          "aria-expanded": open,
          onClick: () => setFieldOpen((state) => ({ ...state, [key]: !open }))
        },
        h("span", { className: `cait-caret${open ? " is-open" : ""}` }, "▸"),
        h("span", { className: "cait-field-title" }, t(label)),
        h("span", { className: "cait-field-summary" }, summary)
      ),
      open ? h("div", { className: "cait-field-body" }, fieldInput(key, placeholder, rows)) : null
    );
  };
  const stamp = meta?.updatedAt ? String(meta.updatedAt).replace("T", " ").slice(0, 16) : "";
  const stampSource = meta?.source === "ai" ? t("preset.source.ai") : t("preset.source.manual");
  if (loading) {
    return h(
      Modal,
      {
        title: t("preset.title"),
        onClose,
        wide: true
      },
      h(
        "div",
        { className: "cait-preset-loading" },
        h(Spinner),
        h("span", { className: "cait-mt-hint" }, t("preset.loading"))
      )
    );
  }
  return h(
    Fragment,
    null,
    h(
      Modal,
      {
        title: t("preset.title"),
        onClose,
        wide: true
      },
      h("span", { className: "cait-preset-scope" }, t(scope === "project" ? "preset.projectTitle" : "preset.docTitle")),
      h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, t(scope === "project" ? "preset.projectHint" : "preset.docHint")),
      stamp ? h("span", { className: "cait-preset-meta" }, t("preset.meta", { source: stampSource, time: stamp })) : null,
      h(
        "div",
        { className: `cait-preset-learn${learnOpen ? "" : " is-collapsed"}` },
        h(
          "div",
          { className: "cait-learn-title" },
          h(Icon, { name: "sparkles", size: 12 }),
          h(
            "button",
            {
              type: "button",
              className: "cait-learn-toggle",
              onClick: () => setLearnOpen((open) => !open),
              "aria-expanded": learnOpen
            },
            h("span", { className: `cait-caret${learnOpen ? " is-open" : ""}` }, "▸"),
            t("preset.learnTitle")
          ),
          h(
            "button",
            {
              className: "cait-btn cait-btn-ghost cait-learn-help-btn",
              onClick: () => setLearnHelp((open) => !open),
              title: t("preset.helpTitle")
            },
            h(Icon, { name: "book", size: 12 }),
            t("preset.help")
          )
        ),
        learnHelp ? h(
          "div",
          { className: "cait-learn-help" },
          h("strong", null, t("preset.helpTitle")),
          h("p", null, t("preset.helpWhat")),
          h("p", null, t("preset.helpModes")),
          h("p", null, t("preset.helpRepeat")),
          h("p", null, t("preset.helpPriority")),
          h("p", null, t("preset.helpQuota")),
          h("p", null, t("preset.helpRecords")),
          h(
            "button",
            { className: "cait-btn cait-btn-ghost", onClick: () => setLearnHelp(false) },
            t("preset.helpClose")
          )
        ) : null,
        h(
          "div",
          { className: "cait-learn-modes" },
          [
            ["pair", "preset.mode.pair"],
            ["bilingual", "preset.mode.bilingual"],
            ["target", "preset.mode.target"]
          ].map(
            ([id, key]) => h(
              "button",
              {
                key: id,
                className: `cait-chipbtn${learnMode === id ? " is-active" : ""}`,
                onClick: () => setLearnMode(id),
                disabled: Boolean(busy) || Boolean(learn?.busy)
              },
              t(key)
            )
          )
        ),
        h(
          "div",
          { className: "cait-learn-lists" },
          learnMode === "pair" ? [fileList("source", "preset.side.source"), fileList("target", "preset.side.target")] : fileList("single", "preset.side.single")
        ),
        h(
          "div",
          { className: "cait-learn-actions" },
          h(
            "button",
            {
              className: "cait-btn cait-btn-primary cait-learn-go",
              onClick: startLearn,
              disabled: Boolean(busy) || Boolean(learn?.busy) || !canLearn
            },
            learn?.busy ? h(Spinner) : null,
            learn?.busy ? t("preset.learning") : t("preset.startLearn")
          )
        ),
        h(
          "div",
          { className: "cait-learn-merge" },
          h("span", { className: "cait-learn-side-label" }, t("preset.merge.title")),
          ["fill", "all", "confirm"].map(
            (id) => h(
              "button",
              {
                key: id,
                className: `cait-chipbtn${mergeMode === id ? " is-active" : ""}`,
                onClick: () => setMergeMode(id),
                disabled: Boolean(busy) || Boolean(learn?.busy)
              },
              t(`preset.merge.${id}`)
            )
          )
        ),
        h("span", { className: "cait-mt-hint cait-learn-hint" }, t("preset.learnSummary")),
        learn?.quota ? h(
          "span",
          { className: "cait-mt-hint" },
          t("preset.quota", { files: learn.quota.files, maxFiles: learn.quota.maxFiles, chars: Math.round(learn.quota.chars / 1e3), maxChars: Math.round(learn.quota.maxChars / 1e4) })
        ) : h("span", { className: "cait-mt-hint" }, t("preset.quotaHint")),
        learn?.error ? h("span", { className: "cait-mt-error" }, learn.error) : null,
        learn?.sources?.length ? h("span", { className: "cait-mt-hint" }, t("preset.learnedFrom", { names: learn.sources.join("、") })) : null,
        learnSources.length ? h(
          "span",
          { className: "cait-mt-hint" },
          t("preset.learnSourcesCount", { n: learnSources.length })
        ) : null
      ),
      imported ? h(
        "div",
        { className: "cait-preset-imported" },
        h(
          "span",
          { className: "cait-mt-hint" },
          t("preset.importedFrom", { name: imported.sourceName || imported.fileName || "" })
        ),
        imported.warnings?.length ? h("span", { className: "cait-mt-hint is-warn" }, t("preset.importWarnings", { text: imported.warnings.join("；") })) : null
      ) : null,
      importError ? h("span", { className: "cait-mt-error" }, importError) : null,
      conflictRows.length ? h(
        "div",
        { className: "cait-preset-conflicts" },
        h(
          "div",
          { className: "cait-preset-conflict-head" },
          h("p", { className: "cait-mt-hint" }, t("preset.conflictHint")),
          h(
            "button",
            {
              type: "button",
              className: "cait-btn cait-btn-ghost cait-preset-diff-all",
              onClick: () => setDiffKey("all")
            },
            t("preset.diffAll")
          )
        ),
        conflictRows.map(
          (key) => h(
            "div",
            { className: "cait-conflict-row", key },
            h("span", { className: "cait-conflict-label" }, t(`brief.${key}`)),
            ["keep", "replace", "merge"].map(
              (mode) => h(
                "button",
                {
                  className: `cait-chipbtn${(choices[key] || "keep") === mode ? " is-active" : ""}`,
                  key: mode,
                  onClick: () => applyChoice(key, mode)
                },
                t(`preset.conflict.${mode}`)
              )
            ),
            h(
              "button",
              {
                type: "button",
                className: "cait-chipbtn cait-preset-diff-btn",
                onClick: () => setDiffKey(key)
              },
              t("preset.diff")
            )
          )
        )
      ) : null,
      h(
        "button",
        {
          type: "button",
          className: "cait-preset-fold",
          onClick: () => setFieldsOpen((open) => !open),
          "aria-expanded": fieldsOpen
        },
        h("span", { className: `cait-caret${fieldsOpen ? " is-open" : ""}` }, "▸"),
        h("span", { className: "cait-preset-fold-title" }, t("preset.fieldsTitle")),
        h("span", { className: "cait-preset-fold-meta" }, t("preset.fieldsCount"))
      ),
      h(
        "div",
        { className: "cait-briefform", style: fieldsOpen ? void 0 : { display: "none" } },
        fieldCard("domain", "brief.domain", "brief.placeholder.domain", 2),
        fieldCard("audience", "brief.audience", "brief.placeholder.audience", 2),
        fieldCard("tone", "brief.tone", "brief.placeholder.tone", 2),
        fieldCard("notes", "brief.notes", "brief.placeholder.notes", 3),
        fieldCard("doNotTranslate", "brief.doNotTranslate", "brief.placeholder.doNotTranslate", 3),
        fieldCard("styleSample", "brief.styleSample", "brief.placeholder.styleSample", 4),
        h(
          "div",
          { className: "cait-preset-clear" },
          clearStep === 0 ? h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: () => setClearStep(1), disabled: Boolean(busy) }, t("preset.clear")) : h("span", { className: "cait-clear-warn" }, t("preset.clearWarn")),
          clearStep === 1 ? h(
            "button",
            {
              type: "button",
              className: "cait-btn cait-btn-danger",
              onClick: () => {
                setForm({ domain: "", audience: "", tone: "", notes: "", doNotTranslate: "", styleSample: "" });
                setChoices({});
                setClearStep(0);
              }
            },
            t("preset.clearConfirm")
          ) : null,
          clearStep === 1 ? h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: () => setClearStep(0) }, t("panel.cancel")) : null
        )
      ),
      h(
        "div",
        { className: "cait-modal-actions" },
        h(
          "div",
          { className: "cait-preset-filegroup" },
          h(
            "label",
            { className: "cait-btn cait-btn-ghost", title: t("preset.importHint") },
            h(Icon, { name: "upload", size: 13 }),
            t("preset.import"),
            h("input", {
              type: "file",
              accept: ".docx,.xlsx",
              style: { display: "none" },
              disabled: Boolean(busy),
              onChange: pickPresetFile
            })
          ),
          h(
            "button",
            {
              className: "cait-btn cait-btn-ghost",
              onClick: () => onExportPreset?.(form),
              disabled: Boolean(busy),
              title: t("preset.exportHint")
            },
            h(Icon, { name: "download", size: 13 }),
            t("preset.export")
          )
        ),
        h(
          "button",
          { className: "cait-btn cait-btn-ghost", onClick: onClose, disabled: Boolean(busy) },
          t("modal.confirm.cancel")
        ),
        h(
          "button",
          {
            className: "cait-btn cait-btn-primary",
            onClick: () => onSave({ ...form, learnSources: learnSources.length ? learnSources : void 0 }),
            disabled: Boolean(busy)
          },
          busy ? h(Spinner) : null,
          t(scope === "project" ? "preset.saveProject" : "preset.saveDoc")
        )
      )
    ),
    diffGroups ? h(PresetDiffPanel, { t, groups: diffGroups, onClose: () => setDiffKey("") }) : null
  );
}
function DuplicateGroupsModal({ t, groups, onClose }) {
  const list = Array.isArray(groups) ? groups : [];
  return h(
    Modal,
    { title: t("duplicateCheck.title"), onClose },
    h("p", { className: "cait-hint" }, t("duplicateCheck.hint")),
    list.length ? h(
      "div",
      { className: "cait-dupes" },
      ...list.map(
        (group, index) => h(
          "div",
          { className: "cait-dupes-group", key: "group-" + index },
          h("div", { className: "cait-dupes-name" }, group.name || "—"),
          ...group.documents.map(
            (doc) => h(
              "div",
              { className: "cait-dupes-row", key: doc.id },
              h("span", null, doc.name),
              h("span", { className: "cait-hint" }, doc.projectName || t("projects.noProject")),
              h("span", { className: "cait-hint" }, `${doc.sourceLang} → ${doc.targetLang}`)
            )
          )
        )
      )
    ) : h("p", { className: "cait-hint" }, t("duplicateCheck.empty")),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn", onClick: onClose }, t("duplicateCheck.close"))
    )
  );
}
function ImportDuplicateModal({ t, name, projectName, busy, onClose, onConfirm }) {
  return h(
    Modal,
    { title: t("modal.confirm.title"), onClose: busy ? void 0 : onClose },
    h("p", { className: "cait-hint" }, t("modal.import.duplicate", { name: name || "" })),
    h("p", { className: "cait-hint" }, t("modal.import.duplicateDetail", {
      name: name || "",
      project: projectName || t("projects.noProject")
    })),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn", disabled: Boolean(busy), onClick: onClose }, t("panel.cancel")),
      h("button", { type: "button", className: "cait-btn cait-btn-primary", disabled: Boolean(busy), onClick: onConfirm }, t("modal.import.stillImport"))
    )
  );
}
function LanguagePairModal({ t, doc, busy, onClose, onSave }) {
  const [sourceLang, setSourceLang] = useState(doc?.sourceLang || "");
  const [targetLang, setTargetLang] = useState(doc?.targetLang || "");
  return h(
    Modal,
    { title: t("modal.languagePairTitle"), onClose: busy ? void 0 : onClose },
    h("p", { className: "cait-hint" }, t("modal.languagePairHint")),
    h(
      "div",
      { className: "cait-formgrid" },
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("modal.new.sourceLang")),
        h(LanguageField, { t, value: sourceLang, disabled: busy, onChange: setSourceLang })
      ),
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("modal.new.targetLang")),
        h(LanguageField, { t, value: targetLang, disabled: busy, onChange: setTargetLang })
      )
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn", disabled: busy, onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-primary",
          disabled: busy,
          onClick: () => onSave({ sourceLang, targetLang })
        },
        t("modal.languagePairSave")
      )
    )
  );
}
function LanguageMismatchModal({ t, vars = null, onClose }) {
  const detail = vars ? t("modal.languageMismatchDetail", {
    document: vars.document || "",
    source: vars.source || "",
    target: vars.target || "",
    project: vars.project || ""
  }) : "";
  return h(
    Modal,
    { title: t("modal.confirm.title"), onClose },
    h("p", { className: "cait-hint" }, t("modal.languageMismatch")),
    detail ? h("p", { className: "cait-hint" }, detail) : null,
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn cait-btn-primary", onClick: onClose }, t("modal.gotIt"))
    )
  );
}
function RenameDocModal({ t, doc, busy, onClose, onSave }) {
  const [name, setName] = useState(doc?.name || "");
  const [error, setError] = useState("");
  const submit = () => {
    const next = name.trim().replace(/[\r\n\t]+/g, " ");
    if (!next) {
      setError(t("projects.renameDocEmpty"));
      return;
    }
    onSave(next);
  };
  return h(
    Modal,
    { title: t("projects.renameDocTitle"), onClose: busy ? void 0 : onClose },
    h("p", { className: "cait-hint" }, t("projects.renameDocHint")),
    h("input", {
      className: "cait-input",
      value: name,
      autoFocus: true,
      disabled: Boolean(busy),
      onChange: (event) => {
        setName(event.target.value);
        setError("");
      },
      onKeyDown: (event) => {
        if (event.key === "Enter") submit();
      }
    }),
    error ? h("p", { className: "cait-error" }, error) : null,
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn", disabled: Boolean(busy), onClick: onClose }, t("panel.cancel")),
      h("button", { type: "button", className: "cait-btn cait-btn-primary", disabled: Boolean(busy), onClick: submit }, t("projects.renameDocSave"))
    )
  );
}
function PrefillConfirmModal({ t, doc, pending, route, busy, onClose, onConfirm }) {
  const model = [route?.provider, route?.model].filter(Boolean).join(" / ");
  return h(
    Modal,
    { title: t("ai.prefillTitle"), onClose: busy ? void 0 : onClose },
    h("p", { className: "cait-hint" }, t("ai.prefillBody")),
    h(
      "div",
      { className: "cait-prefill-facts" },
      h("div", null, h("span", { className: "cait-prefill-k" }, t("ai.prefillRoute")), h("span", { className: "cait-prefill-v" }, model || t("ai.prefillFollows"))),
      h("div", null, h("span", { className: "cait-prefill-k" }, t("ai.prefillCount")), h("span", { className: "cait-prefill-v" }, String(pending ?? 0)))
    ),
    h("p", { className: "cait-hint" }, t("ai.prefillScope")),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn", disabled: Boolean(busy), onClick: onClose }, t("panel.cancel")),
      h("button", { type: "button", className: "cait-btn cait-btn-primary", disabled: Boolean(busy), onClick: onConfirm }, busy ? h(Spinner) : t("ai.prefillGo"))
    )
  );
}
function BriefModal(props) {
  return h(PresetModal, { ...props, scope: "doc" });
}
function MemoryBackfillModal({ t, busy, onClose, onConfirm, allowGlobal = false, globalTmName = "" }) {
  return h(
    Modal,
    { title: t("projects.backfillTitle"), onClose },
    h(
      "div",
      { className: "cait-backfill" },
      h("p", null, t("projects.backfillRisk")),
      allowGlobal ? h("p", { className: "cait-backfill-warn" }, t("projects.backfillGlobalWarn").replace("{name}", globalTmName || "")) : null,
      h(
        "div",
        { className: "cait-modal-actions" },
        h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: onClose }, t("projects.backfillCancel")),
        h(
          "button",
          { type: "button", className: "cait-btn cait-btn-primary", disabled: busy, onClick: onConfirm },
          busy ? h(Spinner, { size: 13 }) : null,
          t("projects.backfillConfirm")
        )
      )
    )
  );
}
function PresetConflictModal({ t, conflicts, busy, onClose, onChoose }) {
  const rows = Array.isArray(conflicts) ? conflicts : [];
  const [confirming, setConfirming] = useState(false);
  const fields = rows.map((row) => t(`brief.${row.field}`)).join(t("preset.overwriteJoin"));
  return h(
    Modal,
    { title: t("preset.conflictTitle"), onClose, wide: true },
    h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, t("preset.conflictBody")),
    h(
      "div",
      { className: "cait-conflict-diff" },
      rows.map(
        (row) => h(
          "div",
          { className: "cait-conflict-diffrow", key: row.field },
          h("span", { className: "cait-conflict-field" }, t(`brief.${row.field}`)),
          h("span", { className: "cait-conflict-before", title: row.current }, row.current),
          h("span", { className: "cait-conflict-arrow" }, "→"),
          h("span", { className: "cait-conflict-after", title: row.proposed }, row.proposed)
        )
      )
    ),
    confirming ? h("p", { className: "cait-conflict-warn" }, t("preset.overwriteWarn").replace("{fields}", fields)) : null,
    h(
      "div",
      { className: "cait-modal-actions" },
      confirming ? [
        h(
          "button",
          { key: "back", className: "cait-btn cait-btn-ghost", onClick: () => setConfirming(false), disabled: Boolean(busy) },
          t("preset.overwriteBack")
        ),
        h(
          "button",
          { key: "fill", className: "cait-btn cait-btn-ghost", onClick: () => onChoose("fill"), disabled: Boolean(busy) },
          t("preset.conflictFill")
        ),
        h(
          "button",
          { key: "overwrite", className: "cait-btn cait-btn-danger", onClick: () => onChoose("all"), disabled: Boolean(busy) },
          busy ? h(Spinner) : null,
          t("preset.overwriteConfirm")
        )
      ] : [
        h("button", { key: "cancel", className: "cait-btn cait-btn-ghost", onClick: onClose, disabled: Boolean(busy) }, t("modal.confirm.cancel")),
        h(
          "button",
          { key: "replace", className: "cait-btn cait-btn-ghost", onClick: () => setConfirming(true), disabled: Boolean(busy) },
          t("preset.conflictAll")
        ),
        h(
          "button",
          { key: "fill", className: "cait-btn cait-btn-primary", onClick: () => onChoose("fill"), disabled: Boolean(busy) },
          busy ? h(Spinner) : null,
          t("preset.conflictFill")
        )
      ]
    )
  );
}
function NoteModal({ t, index, segment, notes, busy, onAdd, onUpdate, onDelete, onClose }) {
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editingText, setEditingText] = useState("");
  const list = Array.isArray(notes) ? notes : [];
  const submit = () => {
    const value = text.trim();
    if (!value || busy) return;
    onAdd(value);
    setText("");
  };
  return h(
    Modal,
    { title: `${t("notes.title")} · #${index + 1}`, onClose, wide: true },
    h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, t("notes.hint")),
    h("div", { className: "cait-notelist" }, segment?.source || ""),
    list.length ? h(
      "div",
      { className: "cait-notelist" },
      list.map(
        (note) => h(
          "div",
          { className: "cait-noteitem", key: note.id },
          h(
            "div",
            { className: "cait-notehead" },
            h(
              "span",
              { className: "cait-noteauthor" },
              note.author === "agent" ? "Agent" : t("notes.user")
            ),
            h(
              "span",
              { className: "cait-notetime" },
              String(note.createdAt || "").replace("T", " ").slice(0, 16)
            )
          ),
          editingId === note.id ? h(
            "div",
            null,
            h("textarea", {
              className: "cait-input cait-textarea",
              value: editingText,
              rows: 3,
              onChange: (event) => setEditingText(event.target.value)
            }),
            h(
              "div",
              { className: "cait-noteactions" },
              h(
                "button",
                { className: "cait-btn cait-btn-ghost", onClick: () => setEditingId("") },
                t("notes.cancel")
              ),
              h(
                "button",
                {
                  className: "cait-btn cait-btn-primary",
                  disabled: Boolean(busy) || !editingText.trim(),
                  onClick: () => {
                    onUpdate(note.id, editingText);
                    setEditingId("");
                  }
                },
                t("notes.save")
              )
            )
          ) : h(
            "div",
            null,
            h("div", { className: "cait-notetext" }, note.text),
            h(
              "div",
              { className: "cait-noteactions" },
              h(
                "button",
                {
                  className: "cait-minibtn",
                  onClick: () => {
                    setEditingId(note.id);
                    setEditingText(note.text);
                  }
                },
                t("notes.edit")
              ),
              h(
                "button",
                { className: "cait-minibtn cait-danger", onClick: () => onDelete(note.id) },
                t("notes.delete")
              )
            )
          )
        )
      )
    ) : h("p", { className: "cait-mt-hint" }, t("notes.empty")),
    h(
      "div",
      { className: "cait-noteadd" },
      h("textarea", {
        className: "cait-input cait-textarea",
        value: text,
        rows: 3,
        placeholder: t("notes.placeholder"),
        onChange: (event) => setText(event.target.value)
      }),
      h(
        "div",
        { className: "cait-noteactions" },
        h(
          "button",
          {
            className: "cait-btn cait-btn-primary",
            disabled: Boolean(busy) || !text.trim(),
            onClick: submit
          },
          busy ? h(Spinner) : null,
          t("notes.add")
        )
      )
    )
  );
}
function ReplaceModal({ t, busy, preview, undoCount, onPreview, onApply, onUndo, onClose }) {
  const queryRef = useRef(null);
  const [form, setForm] = useState({
    query: "",
    replacement: "",
    scope: "target",
    matchCase: false,
    regex: false
  });
  useEffect(() => {
    if (queryRef.current) queryRef.current.focus();
  }, []);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  return h(
    Modal,
    { title: t("replace.title"), onClose, wide: true },
    h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, t("replace.hint")),
    h(
      "div",
      { className: "cait-replaceform" },
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("replace.query")),
        h("input", {
          ref: queryRef,
          className: "cait-input",
          value: form.query,
          placeholder: t("replace.queryPlaceholder"),
          onChange: (event) => set("query", event.target.value)
        })
      ),
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("replace.replacement")),
        h("input", {
          className: "cait-input",
          value: form.replacement,
          placeholder: t("replace.replacementPlaceholder"),
          onChange: (event) => set("replacement", event.target.value)
        })
      ),
      h(
        "div",
        { className: "cait-replaceoptions" },
        h(
          "label",
          { className: "cait-field" },
          h("span", null, t("replace.scope")),
          h(
            "select",
            {
              className: "cait-input",
              value: form.scope,
              onChange: (event) => set("scope", event.target.value)
            },
            h("option", { value: "target" }, t("replace.scope.target")),
            h("option", { value: "source" }, t("replace.scope.source")),
            h("option", { value: "both" }, t("replace.scope.both"))
          )
        ),
        h(
          "label",
          { className: "cait-check" },
          h("input", {
            type: "checkbox",
            checked: form.matchCase,
            onChange: (event) => set("matchCase", event.target.checked)
          }),
          t("replace.matchCase")
        ),
        h(
          "label",
          { className: "cait-check" },
          h("input", {
            type: "checkbox",
            checked: form.regex,
            onChange: (event) => set("regex", event.target.checked)
          }),
          t("replace.regex")
        )
      )
    ),
    preview ? h(
      "div",
      { className: "cait-replaceresults" },
      h(
        "div",
        { className: "cait-replacecounts" },
        t("replace.results", {
          count: preview.total,
          segments: preview.matchedSegments || 0
        })
      ),
      preview.truncated ? h("p", { className: "cait-mt-hint" }, t("replace.truncated")) : null,
      preview.matches?.length ? h(
        "div",
        { className: "cait-replacelist" },
        preview.matches.slice(0, 50).map(
          (match, index) => h(
            "div",
            {
              className: "cait-replaceitem",
              key: `${match.uid}-${match.field}-${index}`
            },
            h(
              "div",
              { className: "cait-replacehead" },
              h("span", null, `#${match.index + 1}`),
              h(
                "span",
                { className: "cait-replacefield" },
                t(`replace.field.${match.field}`)
              ),
              h("span", { className: "cait-replacecount" }, `×${match.count}`)
            ),
            h("div", { className: "cait-replacebefore" }, match.before),
            h("div", { className: "cait-replaceafter" }, match.after)
          )
        )
      ) : h("p", { className: "cait-mt-hint" }, t("replace.noResults"))
    ) : null,
    h(
      "div",
      { className: "cait-modal-actions" },
      h(
        "button",
        { className: "cait-btn cait-btn-ghost", onClick: onClose, disabled: Boolean(busy) },
        t("modal.confirm.cancel")
      ),
      undoCount ? h(
        "button",
        { className: "cait-btn", onClick: onUndo, disabled: Boolean(busy) },
        t("replace.undo")
      ) : null,
      h(
        "button",
        {
          className: "cait-btn",
          onClick: () => onPreview(form),
          disabled: Boolean(busy) || !form.query
        },
        t("replace.preview")
      ),
      h(
        "button",
        {
          className: "cait-btn cait-btn-primary",
          onClick: () => onApply(form),
          disabled: Boolean(busy) || !form.query || !preview?.total
        },
        busy ? h(Spinner) : null,
        t("replace.apply")
      )
    )
  );
}
function CommandPalette({ t, items, onClose, onRun }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, []);
  const needle = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (!needle) return true;
    return `${item.title} ${item.hint || ""}`.toLowerCase().includes(needle);
  });
  useEffect(() => {
    setActive(0);
  }, [query]);
  const choose = (item) => {
    if (item) onRun(item);
  };
  return h(
    Modal,
    { title: t("palette.title"), onClose, wide: true },
    h("input", {
      ref: inputRef,
      className: "cait-input cait-palette-input",
      value: query,
      placeholder: t("palette.placeholder"),
      onChange: (event) => setQuery(event.target.value),
      onKeyDown: (event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          setActive((value) => Math.min(value + 1, Math.max(0, filtered.length - 1)));
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          setActive((value) => Math.max(value - 1, 0));
        } else if (event.key === "Enter") {
          event.preventDefault();
          choose(filtered[active]);
        }
      }
    }),
    h(
      "div",
      { className: "cait-palette-list" },
      filtered.length ? filtered.map(
        (item, index) => h(
          "button",
          {
            type: "button",
            key: item.id,
            className: `cait-palette-item${index === active ? " active" : ""}`,
            onMouseEnter: () => setActive(index),
            onClick: () => choose(item)
          },
          h("span", { className: "cait-palette-label" }, item.title),
          item.hint ? h("span", { className: "cait-palette-hint" }, item.hint) : null
        )
      ) : h("p", { className: "cait-mt-hint" }, t("palette.empty"))
    ),
    h("p", { className: "cait-palette-foot" }, t("palette.footer"))
  );
}
function ResourceModal({ t, doc, libraries, mounts, busy, onClose, onSave }) {
  const resources = doc.resources || {};
  const [inheritTm, setInheritTm] = useState(resources.inheritsTm !== false);
  const [inheritGlossary, setInheritGlossary] = useState(resources.inheritsGlossary !== false);
  const [tmIds, setTmIds] = useState(
    () => new Set(resources.tmIds ?? resources.effectiveTmIds ?? [])
  );
  const [glossaryIds, setGlossaryIds] = useState(
    () => new Set(resources.glossaryIds ?? resources.effectiveGlossaryIds ?? [])
  );
  const [defaultWriteTmId, setDefaultWriteTmId] = useState(resources.defaultWriteTmId || "");
  const allTm = libraries?.tm || [];
  const allGlossary = libraries?.glossary || [];
  const selectedTm = inheritTm ? mounts?.tmIds || [] : Array.from(tmIds);
  const selectedGlossary = inheritGlossary ? mounts?.glossaryIds || [] : Array.from(glossaryIds);
  const tmChoices = allTm.filter((library) => selectedTm.includes(library.tmId));
  const checkedTmIds = new Set(selectedTm);
  const checkedGlossaryIds = new Set(selectedGlossary);
  const defaultTm = tmChoices.some((library) => library.tmId === defaultWriteTmId) ? defaultWriteTmId : "";
  const toggleId = (setter, id) => {
    setter((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const librarySection = (label, all, idKey, checkedIds, inherit, setInherit, toggle, inheritLabel) => h(
    "div",
    { className: "cait-resource-section" },
    h(
      "div",
      { className: "cait-resource-head" },
      h("strong", null, t(label)),
      h(
        "label",
        { className: "cait-checkline" },
        h("input", {
          type: "checkbox",
          checked: inherit,
          onChange: (event) => setInherit(event.target.checked)
        }),
        t(inheritLabel)
      )
    ),
    h(
      "div",
      { className: "cait-resource-list" },
      all.length === 0 ? h("p", { className: "cait-meta" }, t("resources.empty")) : all.map(
        (library) => h(
          "label",
          { key: library[idKey], className: "cait-resource-row" },
          h("input", {
            type: "checkbox",
            checked: checkedIds.has(library[idKey]),
            disabled: inherit,
            onChange: () => toggle(library[idKey])
          }),
          h("span", { className: "cait-resource-name" }, library.name),
          h("span", { className: "cait-meta" }, library[idKey])
        )
      )
    )
  );
  return h(
    Modal,
    { title: t("resources.title"), onClose, wide: true },
    h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, t("resources.hint")),
    h(
      "div",
      { className: "cait-briefform" },
      librarySection(
        "resources.tm",
        allTm,
        "tmId",
        checkedTmIds,
        inheritTm,
        setInheritTm,
        (id) => toggleId(setTmIds, id),
        "resources.inheritTm"
      ),
      librarySection(
        "resources.glossary",
        allGlossary,
        "glossaryId",
        checkedGlossaryIds,
        inheritGlossary,
        setInheritGlossary,
        (id) => toggleId(setGlossaryIds, id),
        "resources.inheritGlossary"
      ),
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("resources.defaultWrite")),
        h(
          "select",
          {
            className: "cait-input",
            value: defaultTm,
            onChange: (event) => setDefaultWriteTmId(event.target.value)
          },
          h(
            "option",
            { value: "" },
            t(inheritTm ? "resources.followDefault" : "resources.firstBound")
          ),
          tmChoices.map(
            (library) => h("option", { key: library.tmId, value: library.tmId }, library.name)
          )
        )
      )
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h(
        "button",
        { className: "cait-btn cait-btn-ghost", onClick: onClose, disabled: Boolean(busy) },
        t("modal.confirm.cancel")
      ),
      h(
        "button",
        {
          className: "cait-btn cait-btn-primary",
          disabled: Boolean(busy),
          onClick: () => onSave({
            tmIds: inheritTm ? null : Array.from(tmIds),
            glossaryIds: inheritGlossary ? null : Array.from(glossaryIds),
            defaultWriteTmId: defaultTm || null
          })
        },
        busy ? h(Spinner) : null,
        t("resources.save")
      )
    )
  );
}
function AnalysisModal({ t, analysis, busy, onClose }) {
  const download = (format) => {
    if (!analysis) return;
    const pairs = [
      ["segments", analysis.segments],
      ["words", analysis.words],
      ["characters", analysis.characters],
      ["duplicates.groups", analysis.duplicates.groups],
      ["duplicates.segments", analysis.duplicates.segments],
      ["translated", analysis.translated],
      ["confirmed", analysis.confirmed],
      ["ice", analysis.buckets.ice],
      ["exact", analysis.buckets.exact],
      ["fuzzy85", analysis.buckets.fuzzy85],
      ["fuzzy70", analysis.buckets.fuzzy70],
      ["new", analysis.buckets.new],
      ["matched.segments", analysis.matched.segments],
      ["matched.percent", analysis.matched.percent],
      ["leverage.percent", analysis.leverage.percent],
      ["generatedAt", analysis.generatedAt]
    ];
    const content = format === "json" ? JSON.stringify(analysis, null, 2) : ["metric,value", ...pairs.map(([key, value]) => `${key},${value}`)].join("\n");
    const type = format === "json" ? "application/json" : "text/csv";
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${analysis.name || "document"}-analysis.${format}`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const rows = analysis ? [
    ["analysis.segments", analysis.segments],
    ["analysis.words", analysis.words],
    ["analysis.characters", analysis.characters],
    ["analysis.duplicates", `${analysis.duplicates.segments} / ${analysis.duplicates.groups}`],
    ["analysis.translated", analysis.translated],
    ["analysis.confirmed", analysis.confirmed]
  ] : [];
  const buckets = analysis ? [
    ["analysis.ice", analysis.buckets.ice],
    ["analysis.exact", analysis.buckets.exact],
    ["analysis.fuzzy85", analysis.buckets.fuzzy85],
    ["analysis.fuzzy70", analysis.buckets.fuzzy70],
    ["analysis.new", analysis.buckets.new]
  ] : [];
  return h(
    Modal,
    { title: t("analysis.title"), onClose, wide: true },
    h("p", { className: "cait-mt-hint", style: { marginTop: 0 } }, t("analysis.hint")),
    busy || !analysis ? h("div", { className: "cait-empty" }, h(Spinner)) : h(
      "div",
      { className: "cait-analysis" },
      h(
        "div",
        { className: "cait-analysis-grid" },
        rows.map(
          ([label, value]) => h(
            "div",
            { key: label, className: "cait-analysis-stat" },
            h("span", null, t(label)),
            h("strong", null, String(value))
          )
        )
      ),
      h(
        "div",
        { className: "cait-analysis-grid" },
        buckets.map(
          ([label, value]) => h(
            "div",
            { key: label, className: "cait-analysis-stat" },
            h("span", null, t(label)),
            h("strong", null, String(value))
          )
        )
      ),
      h(
        "div",
        { className: "cait-analysis-total" },
        h("span", null, `${t("analysis.matchRate")} ${analysis.matched.percent}%`),
        h("span", null, `${t("analysis.leverage")} ${analysis.leverage.percent}%`)
      )
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h(
        "button",
        { className: "cait-btn cait-btn-ghost", onClick: onClose, disabled: Boolean(busy) },
        t("analysis.close")
      ),
      h(
        "button",
        {
          className: "cait-btn cait-btn-ghost",
          onClick: () => download("csv"),
          disabled: Boolean(busy) || !analysis
        },
        t("analysis.exportCsv")
      ),
      h(
        "button",
        {
          className: "cait-btn cait-btn-primary",
          onClick: () => download("json"),
          disabled: Boolean(busy) || !analysis
        },
        t("analysis.exportJson")
      )
    )
  );
}

// client/lang.js
var LANGUAGE_ALIASES = {
  eng: "en",
  zho: "zh-CN",
  chi: "zh-CN",
  cmn: "zh-CN",
  zh: "zh-CN",
  "zh-hans": "zh-CN",
  "zh-hant": "zh-TW",
  jpn: "ja",
  kor: "ko",
  deu: "de",
  ger: "de",
  fra: "fr",
  fre: "fr",
  spa: "es",
  por: "pt",
  rus: "ru",
  ara: "ar",
  ita: "it",
  nld: "nl",
  dut: "nl",
  pol: "pl",
  tur: "tr",
  vie: "vi",
  tha: "th",
  ind: "id",
  hin: "hi"
};
function normalizeLanguage(value, fallback = "") {
  const raw = String(value ?? "").trim();
  if (!raw) return fallback;
  const key = raw.toLowerCase().replace(/_/g, "-");
  let canonical = "";
  try {
    canonical = Intl.getCanonicalLocales(key)[0] || "";
  } catch {
    canonical = "";
  }
  const lower = canonical.toLowerCase();
  if (LANGUAGE_ALIASES[key]) return LANGUAGE_ALIASES[key];
  if (canonical && LANGUAGE_ALIASES[lower]) return LANGUAGE_ALIASES[lower];
  const [base, ...rest] = key.split("-");
  if (!rest.length && LANGUAGE_ALIASES[base]) return LANGUAGE_ALIASES[base];
  return canonical || fallback || raw;
}
function zhScript(code) {
  const tag = String(code ?? "").toLowerCase();
  if (/hant|-tw|-hk|-mo/.test(tag)) return "hant";
  return "hans";
}
function sameLanguageFamily(a, b) {
  const left = normalizeLanguage(a, "").toLowerCase();
  const right = normalizeLanguage(b, "").toLowerCase();
  if (!left || !right) return false;
  if (left.split("-")[0] !== right.split("-")[0]) return false;
  if (left.split("-")[0] === "zh") return zhScript(left) === zhScript(right);
  return true;
}

// client/components/projects.js
var FINALIZE_BY_FORMAT = {
  docx: { target: "docx", bilingual: "bilingual-docx" },
  xlsx: { target: "xlsx", bilingual: "bilingual-xlsx" },
  pptx: { target: "pptx" },
  csv: { target: "csv" },
  srt: { target: "srt" },
  vtt: { target: "vtt" },
  po: { target: "po" },
  html: { target: "html" },
  md: { target: "md" },
  txt: { target: "txt" },
  json: { target: "json-tree" },
  xliff: { target: "xliff" },
  rtf: { target: "docx" }
};
function finalizeFormats(format) {
  const entry2 = FINALIZE_BY_FORMAT[String(format || "").toLowerCase()] ?? FINALIZE_BY_FORMAT.docx;
  return entry2;
}
var REPORT_FORMATS = [
  ["html", "projects.reportHtml"],
  ["csv", "projects.reportCsv"]
];
var DOC_EXPORT_FORMATS2 = [
  ["docx", "modal.export.docx"],
  ["bilingual-docx", "modal.export.bilingualDocx"],
  ["bilingual-xlsx", "modal.export.bilingualXlsx"],
  ["tmx", "modal.export.tmx"],
  ["xliff", "modal.export.xliff"],
  ["bilingual-csv", "modal.export.bilingualCsv"]
];
function reportItems(t, onPickReport, target) {
  return [
    {
      key: "html",
      label: t("projects.reportHtml"),
      icon: "file",
      onClick: () => onPickReport({ ...target, format: "html" })
    },
    {
      key: "csv",
      label: t("projects.reportCsv"),
      icon: "download",
      onClick: () => onPickReport({ ...target, format: "csv" })
    }
  ];
}
var INCLUDE_KEYS = [
  ["target", "deliver.includeTarget"],
  ["bilingual", "deliver.includeBilingual"],
  ["glossary", "deliver.includeGlossary"],
  ["qa", "deliver.includeQa"],
  ["analysis", "deliver.includeAnalysis"],
  ["notes", "deliver.includeNotes"],
  ["readme", "deliver.includeReadme"]
];
var STATUS_FILTERS = ["", "untranslated", "incomplete", "translated", "done"];
var STATUS_LABEL = {
  done: "projects.statusDone",
  translated: "projects.statusTranslated",
  incomplete: "projects.statusIncomplete",
  untranslated: "projects.statusUntranslated"
};
function librarySelectValue(ids) {
  if (ids === null || ids === void 0) return "";
  if (!ids.length) return "__none__";
  return ids[0];
}
function librarySelectIds(value) {
  if (value === "") return null;
  if (value === "__none__") return [];
  return [value];
}
function moveMenuItems(t, projects, doc, onMove) {
  const list = (projects ?? []).slice();
  if (!list.some((project) => project.inbox)) {
    list.unshift({ id: "", name: t("projects.inboxTag"), inbox: true });
  }
  const currentId = doc.projectId === "project_inbox" ? "" : doc.projectId || "";
  return list.filter((project) => (project.inbox ? "" : project.id) !== currentId).map((project) => ({
    key: project.id || "inbox",
    label: project.name,
    icon: "folder",
    onClick: () => onMove(doc.id, project.id)
  }));
}
function rowMoreItems(t, projects, doc, options) {
  const moves = moveMenuItems(t, projects, doc, options.onMove);
  const exports = DOC_EXPORT_FORMATS2.map(([format, key]) => ({
    key: "export-" + format,
    label: t(key),
    icon: "download",
    disabled: Boolean(options.busy),
    onClick: () => options.onExportDoc(doc.id, format)
  }));
  return [
    moves.length ? {
      key: "move",
      label: t("projects.moveToProject"),
      icon: "folder",
      disabled: Boolean(options.busy),
      children: moves
    } : null,
    {
      key: "report",
      label: t("projects.docReport"),
      icon: "file",
      disabled: Boolean(options.busy),
      onClick: () => options.onPickReport({ kind: "doc", documentId: doc.id, name: doc.name })
    },
    exports.length ? {
      key: "export",
      label: t("projects.colExport"),
      icon: "download",
      disabled: Boolean(options.busy),
      children: exports
    } : null,
    { key: "sep-main", kind: "sep" },
    {
      key: "delete",
      label: t("projects.deleteDoc"),
      icon: "trash",
      danger: true,
      disabled: Boolean(options.busy),
      onClick: () => options.onDeleteDoc(doc)
    }
  ].filter(Boolean);
}
function formatStamp(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const pad = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function statusChip(t, doc) {
  const code = doc.status?.code ?? doc.status ?? "";
  const label = doc.status?.label ?? doc.statusLabel ?? t(STATUS_LABEL[code] ?? "projects.statusUntranslated");
  return h("span", { className: `cait-proj-status is-${code}` }, label);
}
function ProjectCreateModal({ t, busy, settings, onClose, onCreate }) {
  const [name, setName] = useState("");
  const [sourceLang, setSourceLang] = useState(settings?.sourceLang || "en");
  const [targetLang, setTargetLang] = useState(settings?.targetLang || "zh-CN");
  const same = sourceLang === targetLang;
  return h(
    Modal,
    { title: t("projects.createTitle"), onClose },
    h(
      "label",
      { className: "cait-field" },
      h("span", null, t("projects.nameLabel")),
      h("input", {
        className: "cait-input",
        placeholder: t("projects.newPlaceholder"),
        value: name,
        autoFocus: true,
        onChange: (event) => setName(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Enter" && name.trim() && !same) {
            onCreate({ name: name.trim(), sourceLang, targetLang });
          }
        }
      })
    ),
    h(
      "div",
      { className: "cait-formrow cait-langrow" },
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("modal.new.sourceLang")),
        h(LanguageField, { t, value: sourceLang, onChange: setSourceLang, disabled: busy })
      ),
      h(SwapLanguages, {
        t,
        disabled: busy,
        onSwap: () => {
          setSourceLang(targetLang);
          setTargetLang(sourceLang);
        }
      }),
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("modal.new.targetLang")),
        h(LanguageField, { t, value: targetLang, onChange: setTargetLang, disabled: busy })
      )
    ),
    same ? h("p", { className: "cait-hint is-warn" }, t("lang.samePair")) : null,
    h("p", { className: "cait-hint" }, t("projects.langLockedHint")),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn", onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-primary",
          disabled: busy || !name.trim() || same,
          onClick: () => onCreate({ name: name.trim(), sourceLang, targetLang })
        },
        busy ? h(Spinner, { size: 13 }) : h(Icon, { name: "plus", size: 13 }),
        h("span", null, t("projects.create"))
      )
    )
  );
}
function ProjectList({ t, busy, state, settings, projects: projectsProp, onSelect, onCreate }) {
  const projects = projectsProp ?? state?.list?.projects ?? [];
  const active = state?.project?.id ?? "";
  const [creating, setCreating] = useState(false);
  return h(
    "div",
    { className: "cait-proj-list" },
    h(
      "div",
      { className: "cait-proj-new" },
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-proj-newbtn",
          disabled: Boolean(busy),
          onClick: () => setCreating(true)
        },
        h(Icon, { name: "plus", size: 13 }),
        h("span", null, t("projects.create"))
      )
    ),
    creating ? h(ProjectCreateModal, {
      t,
      busy: Boolean(busy),
      settings: settings ?? {},
      onClose: () => setCreating(false),
      onCreate: async (payload) => {
        const created = await onCreate(payload);
        if (created) setCreating(false);
      }
    }) : null,
    projects.length ? h(
      "ul",
      { className: "cait-proj-items" },
      projects.map(
        (project) => h(
          "li",
          { key: project.id },
          h(
            "button",
            {
              type: "button",
              className: `cait-proj-item${project.id === active ? " is-active" : ""}${project.overdue ? " is-overdue" : ""}`,
              onClick: () => onSelect(project.id)
            },
            h(
              "span",
              { className: "cait-proj-item-title" },
              h("span", { className: "cait-proj-item-name" }, project.name),
              project.inbox && project.name !== t("projects.inboxTag") ? h("span", { className: "cait-proj-tag" }, t("projects.inboxTag")) : null
            ),
            h(
              "span",
              { className: "cait-proj-item-meta" },
              `${project.documents} ${t("projects.docsUnit")} · ${project.percent ?? 0}%` + (project.running ? ` · ${t("projects.running")}` : "") + (project.overdue ? ` · ${t("projects.overdueShort")}` : "")
            )
          )
        )
      )
    ) : h("p", { className: "cait-hint" }, t("projects.empty"))
  );
}
var SECTIONS_KEY = "cait.project.sections";
function readSections() {
  try {
    const raw = window.localStorage.getItem(SECTIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}
function Menu({ t, label, icon, items, disabled, align = "right", compact = false }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const [sub, setSub] = useState(null);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return void 0;
    const onDoc = (event) => {
      if (!box.current || box.current.contains(event.target)) return;
      setOpen(false);
      setSub(null);
    };
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      if (sub) {
        setSub(null);
        return;
      }
      setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, sub]);
  const closeAll = () => {
    setOpen(false);
    setSub(null);
  };
  const openSub = (item, anchor) => {
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const width = 196;
    const estimate = item.children.reduce(
      (total, child) => total + (child.kind === "sep" ? 9 : 30),
      16
    );
    const height = Math.min(estimate, Math.max(120, window.innerHeight - 16));
    const left = rect.right + width + 8 > window.innerWidth ? Math.max(8, rect.left - width - 4) : rect.right + 4;
    const top = Math.min(Math.max(8, rect.top + 2), Math.max(8, window.innerHeight - height - 8));
    setSub({ key: item.key, items: item.children, left, top, height });
  };
  const renderItem = (item, inSub) => {
    if (item.kind === "group") {
      return h("div", { key: item.key, className: "cait-menu-group" }, item.label);
    }
    if (item.kind === "sep") {
      return h("div", { key: item.key, className: "cait-menu-sep", role: "separator" });
    }
    if (!inSub && Array.isArray(item.children) && item.children.length) {
      const active = sub?.key === item.key;
      return h(
        "button",
        {
          key: item.key,
          type: "button",
          role: "menuitem",
          "aria-haspopup": "menu",
          className: `cait-menu-item has-sub${active ? " is-open" : ""}`,
          disabled: Boolean(item.disabled),
          onMouseEnter: (event) => openSub(item, event.currentTarget),
          onFocus: (event) => openSub(item, event.currentTarget),
          onClick: (event) => {
            event.preventDefault();
            if (active) setSub(null);
            else openSub(item, event.currentTarget);
          }
        },
        item.icon ? h(Icon, { name: item.icon, size: 12 }) : null,
        h("span", null, item.label),
        h(Icon, { name: "chevronRight", size: 11 })
      );
    }
    return h(
      "button",
      {
        key: item.key,
        type: "button",
        role: "menuitem",
        className: `cait-menu-item${item.danger ? " is-danger" : ""}`,
        disabled: Boolean(item.disabled),
        // 1.2.56：鼠标移到普通条目上要收起上一项的子菜单，否则两个浮层会同时开着。
        onMouseEnter: inSub ? void 0 : () => setSub(null),
        onClick: () => {
          if (!item.keep) closeAll();
          item.onClick();
        }
      },
      item.icon ? h(Icon, { name: item.icon, size: 12 }) : null,
      h("span", null, item.label)
    );
  };
  return h(
    "span",
    { className: `cait-menu is-${align}${compact ? " is-compact" : ""}`, ref: box },
    h(
      "button",
      {
        type: "button",
        className: compact ? "cait-btn is-mini cait-menu-trigger" : "cait-btn cait-menu-trigger",
        disabled: Boolean(disabled),
        "aria-haspopup": "menu",
        "aria-expanded": open ? "true" : "false",
        "aria-label": compact ? label || t("projects.rowMore") : void 0,
        title: compact ? label || t("projects.rowMore") : void 0,
        onClick: () => {
          if (!open && box.current) {
            const rect = box.current.getBoundingClientRect();
            const width = 184;
            const left = align === "right" ? Math.max(8, rect.right - width) : Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
            const estimate = items.reduce(
              (total, item) => total + (item.kind === "group" ? 24 : item.kind === "sep" ? 9 : 30),
              16
            );
            const belowSpace = window.innerHeight - rect.bottom - 12;
            const aboveSpace = rect.top - 12;
            const flip = estimate > belowSpace && aboveSpace > belowSpace;
            const top = flip ? Math.max(8, rect.top - Math.min(estimate, aboveSpace) - 4) : rect.bottom + 4;
            const maxHeight = Math.max(120, flip ? aboveSpace : belowSpace);
            setPos({ top, left, maxHeight });
          }
          setOpen((value) => !value);
          setSub(null);
        }
      },
      compact ? h("span", { className: "cait-menu-dots" }, "⋯") : [
        icon ? h(Icon, { name: icon, size: 13, key: "icon" }) : null,
        h("span", { key: "label" }, label),
        h("span", { className: "cait-menu-caret", key: "caret" }, "▾")
      ]
    ),
    open ? h(
      "div",
      {
        className: "cait-menu-pop",
        role: "menu",
        onMouseLeave: () => setSub(null),
        style: pos ? {
          position: "fixed",
          top: `${pos.top}px`,
          left: `${pos.left}px`,
          right: "auto",
          maxHeight: `${pos.maxHeight}px`,
          overflowY: "auto"
        } : void 0
      },
      items.map((item) => renderItem(item, false)),
      sub ? h(
        "div",
        {
          className: "cait-menu-pop cait-menu-sub",
          role: "menu",
          style: {
            position: "fixed",
            top: `${sub.top}px`,
            left: `${sub.left}px`,
            width: "196px",
            maxHeight: `${sub.height}px`,
            overflowY: "auto",
            zIndex: 81
          }
        },
        sub.items.map((item) => renderItem(item, true))
      ) : null
    ) : null
  );
}
function Panel({ title, count, actions, open = true, onToggle, hint, children }) {
  const collapsible = typeof onToggle === "function";
  const head = [
    collapsible ? h("span", { className: "cait-panel-caret", key: "caret" }, open ? "▾" : "▸") : null,
    h("span", { className: "cait-panel-title", key: "title" }, title),
    count !== void 0 && count !== null ? h("span", { className: "cait-panel-count", key: "count" }, String(count)) : null
  ];
  return h(
    "section",
    { className: `cait-panel${open ? " is-open" : ""}` },
    h(
      "div",
      { className: "cait-panel-head" },
      collapsible ? h(
        "button",
        {
          type: "button",
          className: "cait-panel-toggle",
          "aria-expanded": open ? "true" : "false",
          onClick: onToggle
        },
        head
      ) : h("div", { className: "cait-panel-toggle is-static" }, head),
      actions ? h("div", { className: "cait-panel-actions" }, actions) : null
    ),
    open ? h(
      "div",
      { className: "cait-panel-body" },
      hint ? h("p", { className: "cait-hint" }, hint) : null,
      children
    ) : null
  );
}
function briefText(t, brief) {
  if (!brief) return "";
  return ["domain", "audience", "tone", "notes", "doNotTranslate", "styleSample"].filter((field) => String(brief[field] || "").trim()).map((field) => `${t(`brief.${field}`)}：${String(brief[field]).trim().slice(0, 60)}`).join(" · ");
}
function ProjectDetail({
  t,
  busy,
  saving,
  dirty,
  state,
  documents,
  libraries,
  includePrefs,
  draft,
  epoch,
  docId,
  onDraft,
  onInclude,
  onSave,
  onToggleDoc,
  onDelete,
  onStart,
  onStop,
  onAddTime,
  onDeleteTime,
  onExport,
  onExportDoc,
  onOpenDoc,
  onNewDoc,
  onImportDoc,
  onReorderDoc,
  projects,
  onMoveDoc,
  onDocReport,
  onPickReport,
  onFinalizeDoc,
  onOpenQuote,
  onOpenQuoteSettings,
  onRefreshAnalysis,
  onEditPreset,
  onOpenAiConsole,
  onRenameDoc,
  onDeleteDoc,
  onBatchMove,
  onBatchExport,
  onBatchReport,
  onBatchDelete
}) {
  const project = state?.project ?? null;
  const analysis = state?.analysis ?? null;
  const stale = Boolean(state?.analysisStale);
  const projectId = project?.id ?? "";
  const [fields, setFields] = useState({ name: "", client: "", batch: "", dueAt: "", note: "" });
  const [brief, setBrief] = useState({});
  const [tmValue, setTmValue] = useState("");
  const [glossaryValue, setGlossaryValue] = useState("");
  const [defaultTm, setDefaultTm] = useState("");
  const [include, setInclude] = useState({
    target: true,
    bilingual: true,
    glossary: true,
    qa: true,
    analysis: true,
    notes: false,
    readme: true,
    ...includePrefs ?? {}
  });
  const [minutes, setMinutes] = useState("30");
  const [timeNote, setTimeNote] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [docQuery, setDocQuery] = useState("");
  const [picked, setPicked] = useState(() => /* @__PURE__ */ new Set());
  const [batchPick, setBatchPick] = useState(null);
  useEffect(() => {
    setPicked(/* @__PURE__ */ new Set());
  }, [docQuery, projectId]);
  const [openSections, setOpenSections] = useState(() => readSections());
  useEffect(() => {
    if (!project || !projectId) return;
    const restored = draft && draft.fields ? draft : null;
    setFields(
      restored ? { ...restored.fields } : {
        name: project.name ?? "",
        client: project.client ?? "",
        batch: project.batch ?? "",
        dueAt: project.dueAt ?? "",
        note: project.note ?? ""
      }
    );
    setBrief(restored ? { ...restored.brief ?? {} } : project.brief ? { ...project.brief } : {});
    setTmValue(restored?.tmValue ?? librarySelectValue(project.tmIds));
    setGlossaryValue(restored?.glossaryValue ?? librarySelectValue(project.glossaryIds));
    setDefaultTm(restored?.defaultTm ?? project.defaultWriteTmId ?? "");
    setMinutes(restored?.minutes ?? "30");
    setTimeNote(restored?.timeNote ?? "");
    setConfirmDelete(false);
  }, [projectId, epoch]);
  if (!project) {
    return h("div", { className: "cait-proj-detail" }, h("p", { className: "cait-hint" }, t("projects.pick")));
  }
  const tmLibraries = libraries?.tm ?? [];
  const glossaryLibraries = libraries?.glossary ?? [];
  const effectiveTm = project.resources?.effectiveTmIds ?? [];
  const inbox = Boolean(project.inbox);
  const rows = Array.isArray(project.documentRows) ? project.documentRows : [];
  const quoteTotal = analysis?.quote?.total;
  const currency = analysis?.quote?.currency ?? "";
  const pushDraft = (next, markDirty = true) => {
    onDraft(
      {
        fields: next.fields,
        brief: next.brief,
        tmValue: next.tmValue,
        glossaryValue: next.glossaryValue,
        defaultTm: next.defaultTm,
        minutes: next.minutes,
        timeNote: next.timeNote,
        settings: {
          name: next.fields.name,
          client: next.fields.client,
          batch: next.fields.batch,
          dueAt: next.fields.dueAt,
          note: next.fields.note,
          tmIds: librarySelectIds(next.tmValue),
          glossaryIds: librarySelectIds(next.glossaryValue),
          defaultWriteTmId: next.defaultTm || null
        }
      },
      markDirty
    );
  };
  const base = () => ({ fields, brief, tmValue, glossaryValue, defaultTm, minutes, timeNote });
  const setField = (key, value) => {
    const nextFields = { ...fields, [key]: value };
    setFields(nextFields);
    pushDraft({ ...base(), fields: nextFields });
  };
  const setBriefField = (key, value) => {
    const next = { ...brief, [key]: value };
    setBrief(next);
    pushDraft({ ...base(), brief: next });
  };
  const chooseTm = (value) => {
    setTmValue(value);
    pushDraft({ ...base(), tmValue: value });
  };
  const chooseGlossary = (value) => {
    setGlossaryValue(value);
    pushDraft({ ...base(), glossaryValue: value });
  };
  const chooseDefaultTm = (value) => {
    setDefaultTm(value);
    pushDraft({ ...base(), defaultTm: value });
  };
  const editMinutes = (value) => {
    setMinutes(value);
    pushDraft({ ...base(), minutes: value }, false);
  };
  const editTimeNote = (value) => {
    setTimeNote(value);
    pushDraft({ ...base(), timeNote: value }, false);
  };
  const toggleInclude = (key) => {
    const next = { ...include, [key]: !include[key] };
    setInclude(next);
    onInclude(next);
  };
  const toggleSection = (key) => setOpenSections((prev) => {
    const next = { ...prev, [key]: !prev[key] };
    try {
      window.localStorage.setItem(SECTIONS_KEY, JSON.stringify(next));
    } catch {
    }
    return next;
  });
  const sectionOpen = (key) => Boolean(openSections[key]);
  const meta = [
    [t("projects.languagePair"), `${project.sourceLang || "—"} → ${project.targetLang || "—"}`],
    [t("projects.client"), fields.client || "—"],
    [t("projects.batch"), fields.batch || "—"],
    [t("projects.dueAt"), fields.dueAt || "—"],
    [t("projects.documents"), String(project.documents ?? 0)],
    [t("projects.segments"), String(project.segments ?? 0)],
    [t("projects.percent"), `${project.percent ?? 0}%`],
    [t("projects.minutes"), String(project.minutes ?? 0)]
  ];
  if (quoteTotal !== void 0) {
    meta.push([t("projects.quote"), `${currency} ${Number(quoteTotal).toFixed(2)}`]);
  }
  const docActions = !inbox ? [
    h(
      "button",
      {
        key: "new",
        type: "button",
        className: "cait-btn cait-btn-primary",
        disabled: Boolean(busy),
        onClick: () => onNewDoc(projectId)
      },
      h(Icon, { name: "plus", size: 13 }),
      h("span", null, t("projects.newDoc"))
    ),
    h(
      "button",
      {
        key: "import",
        type: "button",
        className: "cait-btn",
        disabled: Boolean(busy),
        onClick: () => onImportDoc(projectId)
      },
      h(Icon, { name: "upload", size: 13 }),
      h("span", null, t("projects.importDoc"))
    )
  ] : null;
  const nameCounts = duplicatedNames(rows);
  const docQueryText = docQuery.trim().toLowerCase();
  const docRows = rows.map((doc, orderIndex) => ({ doc, orderIndex })).filter(({ doc }) => !docQueryText || String(doc.name || "").toLowerCase().includes(docQueryText));
  const pickedDocs = rows.filter((doc) => picked.has(doc.id));
  const pickedIds = pickedDocs.map((doc) => doc.id);
  const togglePick = (id, on) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  };
  const allVisiblePicked = docRows.length > 0 && docRows.every(({ doc }) => picked.has(doc.id));
  const batchBar = pickedIds.length ? h(
    "div",
    { className: "cait-batchbar" },
    h("span", { className: "cait-batchcount" }, t("projects.batchCount", { count: pickedIds.length })),
    h(
      "button",
      {
        type: "button",
        className: "cait-btn is-mini",
        disabled: Boolean(busy),
        onClick: () => onBatchMove({ documentIds: pickedIds })
      },
      h(Icon, { name: "folder", size: 12 }),
      h("span", null, t("projects.batchMove"))
    ),
    h(
      "button",
      {
        type: "button",
        className: "cait-btn is-mini",
        disabled: Boolean(busy),
        onClick: () => onBatchExport({
          items: pickedDocs.map((doc) => {
            const entry2 = finalizeFormats(doc.format || "docx");
            return {
              documentId: doc.id,
              formats: [entry2.target, entry2.bilingual].filter(Boolean)
            };
          })
        })
      },
      h(Icon, { name: "check", size: 12 }),
      h("span", null, t("projects.batchFinalize"))
    ),
    h(
      "button",
      {
        type: "button",
        className: "cait-btn is-mini",
        disabled: Boolean(busy),
        onClick: () => setBatchPick({ kind: "report", ids: pickedIds })
      },
      h(Icon, { name: "file", size: 12 }),
      h("span", null, t("projects.batchReport"))
    ),
    h(
      "button",
      {
        type: "button",
        className: "cait-btn is-mini",
        disabled: Boolean(busy),
        onClick: () => setBatchPick({ kind: "export", ids: pickedIds })
      },
      h(Icon, { name: "download", size: 12 }),
      h("span", null, t("projects.batchExport"))
    ),
    h(
      "button",
      {
        type: "button",
        className: "cait-btn is-mini is-danger",
        disabled: Boolean(busy),
        onClick: () => setBatchPick({ kind: "delete", ids: pickedIds })
      },
      h(Icon, { name: "trash", size: 12 }),
      h("span", null, t("projects.batchDelete"))
    ),
    h(
      "button",
      { type: "button", className: "cait-minibtn", onClick: () => setPicked(/* @__PURE__ */ new Set()) },
      t("projects.batchClear")
    )
  ) : null;
  const docBatchModals = batchPick ? batchPick.kind === "delete" ? h(BatchDeleteModal, {
    t,
    count: batchPick.ids.length,
    busy: Boolean(busy),
    onClose: () => setBatchPick(null),
    onConfirm: () => {
      onBatchDelete(batchPick.ids, projectId);
      setBatchPick(null);
    }
  }) : h(BatchFormatModal, {
    t,
    title: batchPick.kind === "report" ? t("projects.batchReport") : t("projects.batchExport"),
    options: batchPick.kind === "report" ? REPORT_FORMATS : DOC_EXPORT_FORMATS2,
    busy: Boolean(busy),
    onClose: () => setBatchPick(null),
    onConfirm: (format) => {
      if (batchPick.kind === "report") onBatchReport(batchPick.ids, format);
      else onBatchExport({ documentIds: batchPick.ids, formats: [format] });
      setBatchPick(null);
    }
  }) : null;
  const docToolbar = h(
    "div",
    { className: "cait-proj-search" },
    h(Icon, { name: "search", size: 13 }),
    h("input", {
      className: "cait-search-input",
      placeholder: t("projects.searchDocs"),
      value: docQuery,
      onChange: (event) => setDocQuery(event.target.value)
    }),
    docQueryText ? h("span", { className: "cait-hint" }, t("projects.searchCount", { matched: docRows.length, total: rows.length })) : null,
    docQueryText ? h(
      "button",
      {
        type: "button",
        className: "cait-search-clear",
        "aria-label": t("projects.searchClear"),
        title: t("projects.searchClear"),
        onClick: () => setDocQuery("")
      },
      h(Icon, { name: "close", size: 11 })
    ) : null
  );
  const docTable = h(
    "div",
    null,
    docToolbar,
    pickedIds.length ? batchBar : null,
    h(
      "div",
      { className: "cait-proj-tablewrap" },
      h(
        "table",
        { className: "cait-table cait-proj-table" },
        h(
          "colgroup",
          null,
          h("col", { style: { width: "3%" } }),
          h("col", { style: { width: "4%" } }),
          h("col", { style: { width: "19%" } }),
          h("col", { style: { width: "7%" } }),
          h("col", { style: { width: "11%" } }),
          h("col", { style: { width: "6%" } }),
          h("col", { style: { width: "6%" } }),
          h("col", { style: { width: "10%" } }),
          h("col", { style: { width: "34%" } })
        ),
        h(
          "thead",
          null,
          h(
            "tr",
            null,
            h(
              "th",
              { className: "cait-proj-pick" },
              h("input", {
                type: "checkbox",
                checked: allVisiblePicked,
                "aria-label": t("projects.batchCount", { count: docRows.length }),
                onChange: (event) => {
                  setPicked(() => {
                    const next = /* @__PURE__ */ new Set();
                    if (event.target.checked) for (const { doc } of docRows) next.add(doc.id);
                    return next;
                  });
                }
              })
            ),
            h("th", { className: "cait-proj-seq" }, "#"),
            h("th", null, t("projects.colDocument")),
            h("th", null, t("projects.colStatus")),
            h("th", null, t("projects.colProgress")),
            h("th", null, t("projects.colSegments")),
            h("th", null, t("projects.colWords")),
            h("th", null, t("projects.colUpdated")),
            h("th", null, t("projects.colActions"))
          )
        ),
        h(
          "tbody",
          null,
          docRows.length ? docRows.map(
            ({ doc, orderIndex }) => h(
              "tr",
              {
                key: doc.id,
                className: `cait-proj-row${doc.id === docId ? " is-current" : ""}`,
                title: t("projects.openDoc"),
                onClick: () => onOpenDoc(doc.id)
              },
              h(
                "td",
                { className: "cait-proj-pick", onClick: (event) => event.stopPropagation() },
                h("input", {
                  type: "checkbox",
                  checked: picked.has(doc.id),
                  "aria-label": doc.name,
                  onChange: (event) => togglePick(doc.id, event.target.checked)
                })
              ),
              h("td", { className: "cait-proj-seq" }, orderIndex + 1),
              h(
                "td",
                { className: "cait-proj-namecell" },
                h(
                  "button",
                  {
                    type: "button",
                    className: "cait-linkbtn cait-proj-docname",
                    title: doc.name,
                    onClick: (event) => {
                      event.stopPropagation();
                      onOpenDoc(doc.id);
                    }
                  },
                  stripDocExtension(doc.name)
                ),
                formatTagOf(doc) ? h("span", { className: "cait-format-tag", title: doc.name }, formatTagOf(doc)) : null,
                (nameCounts.get(String(doc.name || "").trim()) || 0) > 1 ? h("span", {
                  className: "cait-name-dot",
                  title: t("projects.duplicateName")
                }) : null
              ),
              h("td", null, statusChip(t, doc)),
              h(
                "td",
                null,
                h(
                  "div",
                  { className: "cait-proj-progress" },
                  h(
                    "div",
                    { className: "cait-proj-bar", title: `${doc.percent}%` },
                    h("span", { style: { width: `${doc.percent}%` } })
                  ),
                  h("span", { className: "cait-proj-percent" }, `${doc.percent}%`)
                )
              ),
              h("td", null, doc.segments),
              h("td", null, doc.words),
              h("td", { className: "cait-proj-updated" }, formatStamp(doc.updatedAt)),
              h(
                "td",
                null,
                h(
                  "div",
                  { className: "cait-proj-rowactions", onClick: (event) => event.stopPropagation() },
                  h(
                    "button",
                    {
                      type: "button",
                      className: "cait-btn is-mini is-icon",
                      title: t("projects.renameDoc"),
                      "aria-label": t("projects.renameDoc"),
                      disabled: Boolean(busy),
                      onClick: () => onRenameDoc(doc)
                    },
                    h(Icon, { name: "pencil", size: 13 })
                  ),
                  h(Menu, {
                    t,
                    label: t("projects.sort"),
                    icon: "swap",
                    disabled: Boolean(busy),
                    items: [
                      {
                        key: "up",
                        label: t("projects.moveUp"),
                        icon: "arrowUp",
                        disabled: Boolean(busy) || orderIndex === 0,
                        onClick: () => onReorderDoc(doc.id, "up")
                      },
                      {
                        key: "down",
                        label: t("projects.moveDown"),
                        icon: "arrowDown",
                        disabled: Boolean(busy) || orderIndex === rows.length - 1,
                        onClick: () => onReorderDoc(doc.id, "down")
                      },
                      // 1.2.56：只想挪到两头的场景给两个直达项，不用一格一格点。
                      {
                        key: "top",
                        label: t("projects.moveTop"),
                        icon: "arrowUp",
                        disabled: Boolean(busy) || orderIndex === 0,
                        onClick: () => onReorderDoc(doc.id, "top")
                      },
                      {
                        key: "bottom",
                        label: t("projects.moveBottom"),
                        icon: "arrowDown",
                        disabled: Boolean(busy) || orderIndex === rows.length - 1,
                        onClick: () => onReorderDoc(doc.id, "bottom")
                      }
                    ]
                  }),
                  h(
                    "button",
                    {
                      type: "button",
                      className: "cait-btn is-mini",
                      title: t("projects.finalize"),
                      disabled: Boolean(busy),
                      onClick: () => onFinalizeDoc(doc, project)
                    },
                    h(Icon, { name: "check", size: 12 }),
                    h("span", null, t("projects.finalize"))
                  ),
                  h(Menu, {
                    t,
                    label: t("projects.rowMore"),
                    icon: "chevronDown",
                    compact: true,
                    disabled: Boolean(busy),
                    items: rowMoreItems(t, projects, doc, {
                      busy,
                      onMove: onMoveDoc,
                      onPickReport,
                      onExportDoc,
                      onDeleteDoc: (target) => onDeleteDoc(target, project)
                    })
                  })
                )
              )
            )
          ) : h(
            "tr",
            null,
            h("td", { colSpan: 9 }, h("span", { className: "cait-hint" }, docQueryText ? t("projects.searchEmpty") : t("projects.noDocs")))
          )
        )
      )
    )
  );
  const candidates = (documents ?? []).filter((item) => item.projectId !== projectId);
  const addMore = candidates.length ? h(
    "details",
    { className: "cait-proj-addmore" },
    h(
      "summary",
      null,
      h(Icon, { name: "plus", size: 13 }),
      t("projects.addDocs")
    ),
    h(
      "ul",
      { className: "cait-check-list" },
      candidates.map(
        (item) => h(
          "li",
          { key: item.id },
          h(
            "label",
            { className: "cait-check" },
            h("input", {
              type: "checkbox",
              checked: false,
              onChange: (event) => onToggleDoc(item.id, event.target.checked)
            }),
            h("span", null, `${item.name}${item.id === docId ? ` · ${t("projects.current")}` : ""}`)
          ),
          item.projectId && item.projectId !== projectId ? h("span", { className: "cait-hint" }, `→ ${item.projectName ?? ""}`) : null
        )
      )
    )
  ) : null;
  return h(
    "div",
    { className: "cait-proj-detail" },
    h(
      "header",
      { className: "cait-proj-hero" },
      h(
        "div",
        { className: "cait-proj-hero-main" },
        h(
          "h2",
          { className: "cait-proj-title" },
          inbox ? t("projects.inboxTitle") : project.name
        ),
        inbox ? null : h(
          "div",
          { className: "cait-proj-meta" },
          meta.map(
            ([label, value]) => h("span", { key: label }, h("b", null, label), value)
          )
        ),
        inbox ? h(
          "div",
          { className: "cait-inbox-intro" },
          h("p", null, t("projects.inboxIntro")),
          h("p", { className: "cait-inbox-can" }, t("projects.inboxCan")),
          h("p", { className: "cait-inbox-cannot" }, t("projects.inboxCannot"))
        ) : h("p", { className: "cait-hint" }, t("projects.detailHint")),
        project.overdue ? h("p", { className: "cait-hint is-danger" }, t("projects.overdue", { dueAt: project.dueAt })) : null,
        analysis ? h(
          "p",
          { className: "cait-hint" },
          `${t("projects.analysis")}：${t("projects.analysisValue", {
            matched: Math.round(analysis.totals?.matchedPercent ?? 0),
            fresh: analysis.totals?.buckets?.new ?? 0
          })}`
        ) : null,
        dirty ? h("span", { className: "cait-proj-dirty" }, t("projects.unsavedHint")) : null
      ),
      inbox ? null : h(
        "div",
        { className: "cait-proj-hero-actions" },
        h(
          "button",
          {
            type: "button",
            className: "cait-btn cait-btn-primary",
            disabled: Boolean(busy) || !dirty,
            onClick: () => onSave()
          },
          saving ? h(Spinner, { size: 13 }) : h(Icon, { name: "save", size: 13 }),
          h("span", null, t("projects.saveSettings"))
        ),
        h(
          "button",
          {
            type: "button",
            className: "cait-btn",
            title: t("projects.export"),
            disabled: Boolean(busy),
            onClick: () => onExport(include)
          },
          h(Icon, { name: "download", size: 13 }),
          h("span", null, t("projects.export"))
        ),
        h(Menu, {
          t,
          label: t("projects.report"),
          icon: "file",
          disabled: Boolean(busy),
          items: reportItems(t, onPickReport, { kind: "project", projectId, name: project.name })
        }),
        h(
          "button",
          {
            type: "button",
            className: "cait-btn",
            title: t("projects.refreshAnalysis"),
            disabled: Boolean(busy),
            onClick: () => onRefreshAnalysis()
          },
          h(Icon, { name: "chart", size: 13 }),
          h("span", null, t("projects.refreshAnalysis"))
        ),
        inbox ? null : confirmDelete ? h(
          "span",
          { className: "cait-confirm" },
          h(
            "button",
            {
              type: "button",
              className: "cait-btn is-danger",
              title: t("projects.deleteConfirm"),
              disabled: Boolean(busy),
              onClick: () => onDelete()
            },
            h(Icon, { name: "trash", size: 13 }),
            h("span", null, t("projects.deleteConfirm"))
          ),
          h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              title: t("panel.cancel"),
              disabled: Boolean(busy),
              onClick: () => setConfirmDelete(false)
            },
            h("span", null, t("panel.cancel"))
          )
        ) : h(
          "button",
          {
            type: "button",
            className: "cait-btn is-danger",
            title: t("projects.delete"),
            disabled: Boolean(busy),
            onClick: () => setConfirmDelete(true)
          },
          h(Icon, { name: "trash", size: 13 }),
          h("span", null, t("projects.delete"))
        )
      )
    ),
    h(
      Panel,
      {
        title: t("projects.docs"),
        count: rows.length,
        actions: docActions,
        hint: inbox ? void 0 : t("projects.docsHint")
      },
      docTable,
      docBatchModals,
      addMore
    ),
    ...inbox ? [] : [
      h(
        Panel,
        {
          title: t("projects.settings"),
          open: sectionOpen("settings"),
          onToggle: () => toggleSection("settings")
        },
        h(
          "div",
          { className: "cait-formrow" },
          h(
            "label",
            { className: "cait-field" },
            h("span", null, t("projects.fieldName")),
            h("input", {
              className: "cait-input",
              value: fields.name,
              onChange: (event) => setField("name", event.target.value)
            })
          ),
          h(
            "label",
            { className: "cait-field" },
            h("span", null, t("projects.client")),
            h("input", {
              className: "cait-input",
              value: fields.client,
              onChange: (event) => setField("client", event.target.value)
            })
          ),
          h(
            "label",
            { className: "cait-field" },
            h("span", null, t("projects.batch")),
            h("input", {
              className: "cait-input",
              value: fields.batch,
              onChange: (event) => setField("batch", event.target.value),
              placeholder: t("projects.batchHint")
            })
          ),
          h(
            "label",
            { className: "cait-field" },
            h("span", null, t("projects.dueAt")),
            h("input", {
              className: "cait-input",
              type: "date",
              value: fields.dueAt,
              onChange: (event) => setField("dueAt", event.target.value)
            })
          )
        ),
        h(
          "label",
          { className: "cait-field" },
          h("span", null, t("projects.note")),
          h("textarea", {
            className: "cait-input",
            rows: 2,
            value: fields.note,
            onChange: (event) => setField("note", event.target.value)
          })
        )
      ),
      h(
        Panel,
        {
          title: t("projects.brief"),
          open: sectionOpen("brief"),
          onToggle: () => toggleSection("brief"),
          hint: t("projects.briefHint")
        },
        h(
          "div",
          { className: "cait-preset-summary" },
          h(
            "p",
            { className: "cait-preset-line" },
            briefText(t, brief) || t("preset.empty")
          ),
          brief?.updatedAt ? h(
            "span",
            { className: "cait-preset-meta" },
            t("preset.meta", {
              source: brief.source === "ai" ? t("preset.source.ai") : t("preset.source.manual"),
              time: String(brief.updatedAt).replace("T", " ").slice(0, 16)
            })
          ) : null,
          h(
            "button",
            { className: "cait-btn cait-btn-ghost", onClick: () => onEditPreset(project.id) },
            h(Icon, { name: "pencil", size: 13 }),
            t("preset.edit")
          )
        )
      ),
      h(
        Panel,
        {
          title: t("ai.consoleShort"),
          count: project.aiOverrides || void 0,
          open: sectionOpen("ai"),
          onToggle: () => toggleSection("ai"),
          hint: t("ai.panelHint"),
          actions: h(
            "button",
            { className: "cait-btn cait-btn-ghost", onClick: () => onOpenAiConsole(project.id) },
            t("ai.openConsole")
          )
        },
        h(
          "p",
          { className: "cait-hint" },
          project.aiOverrides ? t("ai.panelOverrides", { count: project.aiOverrides }) : t("ai.panelFollow")
        )
      ),
      h(
        Panel,
        {
          title: t("projects.resources"),
          open: sectionOpen("resources"),
          onToggle: () => toggleSection("resources")
        },
        h(
          "div",
          { className: "cait-formrow" },
          h(
            "label",
            { className: "cait-field" },
            h("span", null, t("projects.tm")),
            h(
              "select",
              { className: "cait-input", value: tmValue, onChange: (event) => chooseTm(event.target.value) },
              h("option", { value: "" }, t("projects.inherit")),
              tmLibraries.map((lib) => h("option", { key: lib.tmId, value: lib.tmId }, lib.name)),
              h("option", { value: "__none__" }, t("projects.none"))
            )
          ),
          h(
            "label",
            { className: "cait-field" },
            h("span", null, t("projects.glossary")),
            h(
              "select",
              {
                className: "cait-input",
                value: glossaryValue,
                onChange: (event) => chooseGlossary(event.target.value)
              },
              h("option", { value: "" }, t("projects.inherit")),
              glossaryLibraries.map(
                (lib) => h("option", { key: lib.glossaryId, value: lib.glossaryId }, lib.name)
              ),
              h("option", { value: "__none__" }, t("projects.none"))
            )
          ),
          h(
            "label",
            { className: "cait-field" },
            h("span", null, t("projects.defaultTm")),
            h(
              "select",
              {
                className: "cait-input",
                value: effectiveTm.includes(defaultTm) ? defaultTm : "",
                onChange: (event) => chooseDefaultTm(event.target.value)
              },
              h("option", { value: "" }, t("projects.auto")),
              effectiveTm.map((id) => {
                const lib = tmLibraries.find((item) => item.tmId === id);
                return h("option", { key: id, value: id }, lib?.name ?? id);
              })
            )
          )
        )
      ),
      h(
        Panel,
        {
          title: t("projects.quotePanel"),
          open: sectionOpen("quote"),
          onToggle: () => toggleSection("quote"),
          hint: t("projects.quoteHint")
        },
        h(
          "div",
          { className: "cait-quote-summary" },
          h("span", null, `${t("projects.quoteTotal")} ${quoteTotal ?? "—"} ${currency}`.trim()),
          h(
            "button",
            { type: "button", className: "cait-btn", onClick: () => onOpenQuote(project, true) },
            t("projects.quoteWhole")
          ),
          h(
            "button",
            { type: "button", className: "cait-btn", onClick: () => onOpenQuote(project) },
            t("projects.quoteByDoc")
          ),
          h(
            "button",
            { type: "button", className: "cait-btn cait-btn-ghost", onClick: () => onOpenQuoteSettings() },
            t("projects.quoteSettings")
          )
        )
      ),
      h(
        Panel,
        {
          title: t("projects.deliveryTime"),
          open: sectionOpen("delivery"),
          onToggle: () => toggleSection("delivery")
        },
        h(
          "div",
          { className: "cait-checks" },
          INCLUDE_KEYS.map(
            ([key, label]) => h(
              "label",
              { key, className: "cait-check" },
              h("input", {
                type: "checkbox",
                checked: include[key],
                onChange: () => toggleInclude(key)
              }),
              h("span", null, t(label))
            )
          )
        ),
        h("h5", { className: "cait-panel-sub" }, t("projects.time")),
        h(
          "div",
          { className: "cait-chips cait-proj-timer" },
          h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              disabled: Boolean(busy) || project.running,
              onClick: () => onStart()
            },
            h(Icon, { name: "play", size: 12 }),
            h("span", null, t("projects.start"))
          ),
          h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              disabled: Boolean(busy) || !project.running,
              onClick: () => onStop()
            },
            h(Icon, { name: "check", size: 12 }),
            h("span", null, t("projects.stop"))
          ),
          h("span", { className: "cait-hint" }, project.running ? t("projects.running") : "")
        ),
        h(
          "div",
          { className: "cait-formrow" },
          h("input", {
            className: "cait-input",
            style: { width: "80px" },
            value: minutes,
            onChange: (event) => editMinutes(event.target.value)
          }),
          h("input", {
            className: "cait-input",
            placeholder: t("projects.timeNote"),
            value: timeNote,
            onChange: (event) => editTimeNote(event.target.value)
          }),
          h(
            "button",
            {
              type: "button",
              className: "cait-btn",
              disabled: Boolean(busy),
              onClick: async () => {
                const ok = await onAddTime(Number(minutes), timeNote);
                if (ok) {
                  setTimeNote("");
                  pushDraft({ ...base(), timeNote: "" }, false);
                }
              }
            },
            t("projects.addTime")
          )
        ),
        (project.time?.entries ?? []).length ? h(
          "ul",
          { className: "cait-time-list" },
          project.time.entries.map(
            (entry2) => h(
              "li",
              { key: entry2.id },
              h(
                "span",
                null,
                `${entry2.at.slice(0, 10)} · ${entry2.minutes} ${t("projects.minutesUnit")}${entry2.note ? ` · ${entry2.note}` : ""}`
              ),
              h(
                "button",
                { type: "button", className: "cait-linkbtn", title: t("projects.deleteTime"), onClick: () => onDeleteTime(entry2.id) },
                h(Icon, { name: "trash", size: 12 })
              )
            )
          )
        ) : null
      )
    ]
  );
}
function formatTagOf(doc) {
  const format = String(doc?.format || "").trim().toLowerCase();
  if (!format) return "";
  if (format === "json-tree") return "JSON";
  return format.toUpperCase();
}
function duplicatedNames(items) {
  const counts = /* @__PURE__ */ new Map();
  for (const item of items || []) {
    const name = String(item?.name || "").trim();
    if (!name) continue;
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  return counts;
}
function stripDocExtension(name) {
  return String(name || "").replace(
    /\.(docx|xlsx|pptx|doc|xls|ppt|epub|html|htm|mhtml|json|xml|txt|md|csv|tmx|srt|vtt|po|rtf|xliff|xlf)$/i,
    ""
  );
}
function AllDocuments({
  t,
  busy,
  documents,
  projects,
  docId,
  onOpenDoc,
  onPickReport,
  onExportDoc,
  onMove,
  onOpenProject,
  onRenameDoc,
  onDeleteDoc,
  onCheckDuplicates,
  onBatchMove,
  onBatchExport,
  onBatchReport,
  onBatchDelete
}) {
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const nameCounts = duplicatedNames(documents ?? []);
  const rows = (documents ?? []).filter((doc) => {
    const code = doc.status?.code ?? "";
    if (filter && code !== filter) return false;
    if (!query.trim()) return true;
    const text = `${doc.name} ${doc.projectName ?? ""}`.toLowerCase();
    return text.includes(query.trim().toLowerCase());
  });
  const [picked, setPicked] = useState(() => /* @__PURE__ */ new Set());
  const [batchPick, setBatchPick] = useState(null);
  useEffect(() => {
    setPicked(/* @__PURE__ */ new Set());
  }, [filter, query]);
  const pickedIds = rows.filter((doc) => picked.has(doc.id)).map((doc) => doc.id);
  const togglePick = (id, on) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  };
  const allVisiblePicked = rows.length > 0 && rows.every((doc) => picked.has(doc.id));
  const batchBar = pickedIds.length ? h(
    "div",
    { className: "cait-batchbar" },
    h("span", { className: "cait-batchcount" }, t("projects.batchCount", { count: pickedIds.length })),
    h(
      "button",
      {
        type: "button",
        className: "cait-btn is-mini",
        disabled: Boolean(busy),
        onClick: () => onBatchMove({ documentIds: pickedIds })
      },
      h(Icon, { name: "folder", size: 12 }),
      h("span", null, t("projects.batchMove"))
    ),
    h(
      "button",
      {
        type: "button",
        className: "cait-btn is-mini",
        disabled: Boolean(busy),
        onClick: () => setBatchPick({ kind: "report" })
      },
      h(Icon, { name: "file", size: 12 }),
      h("span", null, t("projects.batchReport"))
    ),
    h(
      "button",
      {
        type: "button",
        className: "cait-btn is-mini",
        disabled: Boolean(busy),
        onClick: () => setBatchPick({ kind: "export" })
      },
      h(Icon, { name: "download", size: 12 }),
      h("span", null, t("projects.batchExport"))
    ),
    h(
      "button",
      {
        type: "button",
        className: "cait-btn is-mini is-danger",
        disabled: Boolean(busy),
        onClick: () => setBatchPick({ kind: "delete" })
      },
      h(Icon, { name: "trash", size: 12 }),
      h("span", null, t("projects.batchDelete"))
    ),
    h(
      "button",
      { type: "button", className: "cait-minibtn", onClick: () => setPicked(/* @__PURE__ */ new Set()) },
      t("projects.batchClear")
    )
  ) : null;
  const batchModals = batchPick ? batchPick.kind === "delete" ? h(BatchDeleteModal, {
    t,
    count: pickedIds.length,
    busy: Boolean(busy),
    onClose: () => setBatchPick(null),
    onConfirm: () => {
      onBatchDelete(pickedIds, "");
      setBatchPick(null);
    }
  }) : h(BatchFormatModal, {
    t,
    title: batchPick.kind === "report" ? t("projects.batchReport") : t("projects.batchExport"),
    options: batchPick.kind === "report" ? REPORT_FORMATS : DOC_EXPORT_FORMATS2,
    busy: Boolean(busy),
    onClose: () => setBatchPick(null),
    onConfirm: (format) => {
      if (batchPick.kind === "report") onBatchReport(pickedIds, format);
      else onBatchExport({ documentIds: pickedIds, formats: [format] });
      setBatchPick(null);
    }
  }) : null;
  return h(
    "div",
    { className: "cait-proj-alldocs" },
    h(
      "div",
      { className: "cait-proj-toolbar" },
      h(
        "div",
        { className: "cait-chips" },
        STATUS_FILTERS.map(
          (code) => h(
            "button",
            {
              key: code || "all",
              type: "button",
              className: `cait-chip${filter === code ? " is-active" : ""}`,
              onClick: () => setFilter(code)
            },
            code ? t(STATUS_LABEL[code]) : t("projects.statusAll")
          )
        )
      ),
      h(
        "div",
        { className: "cait-proj-search" },
        h(Icon, { name: "search", size: 13 }),
        h("input", {
          className: "cait-search-input",
          placeholder: t("projects.search"),
          value: query,
          onChange: (event) => setQuery(event.target.value)
        }),
        query ? h(
          "button",
          {
            type: "button",
            className: "cait-search-clear",
            "aria-label": t("projects.searchClear"),
            title: t("projects.searchClear"),
            onClick: () => setQuery("")
          },
          h(Icon, { name: "close", size: 11 })
        ) : null
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-ghost",
          onClick: onCheckDuplicates
        },
        t("projects.checkDuplicates")
      )
    ),
    batchBar,
    h(
      "div",
      { className: "cait-proj-tablewrap" },
      h(
        "table",
        { className: "cait-table cait-proj-table" },
        h(
          "colgroup",
          null,
          h("col", { style: { width: "3%" } }),
          h("col", { style: { width: "4%" } }),
          h("col", { style: { width: "17%" } }),
          h("col", { style: { width: "9%" } }),
          h("col", { style: { width: "8%" } }),
          h("col", { style: { width: "7%" } }),
          h("col", { style: { width: "6%" } }),
          h("col", { style: { width: "6%" } }),
          h("col", { style: { width: "10%" } }),
          h("col", { style: { width: "30%" } })
        ),
        h(
          "thead",
          null,
          h(
            "tr",
            null,
            h(
              "th",
              { className: "cait-proj-pick" },
              h("input", {
                type: "checkbox",
                checked: allVisiblePicked,
                "aria-label": t("projects.batchCount", { count: rows.length }),
                onChange: (event) => {
                  setPicked(() => {
                    const next = /* @__PURE__ */ new Set();
                    if (event.target.checked) for (const doc of rows) next.add(doc.id);
                    return next;
                  });
                }
              })
            ),
            h("th", { className: "cait-proj-seq" }, "#"),
            h("th", null, t("projects.colDocument")),
            h("th", null, t("projects.colProject")),
            h("th", null, t("projects.colStatus")),
            h("th", null, t("projects.colProgress")),
            h("th", null, t("projects.colSegments")),
            h("th", null, t("projects.colWords")),
            h("th", null, t("projects.colUpdated")),
            h("th", null, t("projects.colActions"))
          )
        ),
        h(
          "tbody",
          null,
          rows.length ? rows.map(
            (doc, orderIndex) => h(
              "tr",
              {
                key: doc.id,
                className: `cait-proj-row${doc.id === docId ? " is-current" : ""}`,
                title: t("projects.openDoc"),
                onClick: () => onOpenDoc(doc.id)
              },
              h(
                "td",
                { className: "cait-proj-pick", onClick: (event) => event.stopPropagation() },
                h("input", {
                  type: "checkbox",
                  checked: picked.has(doc.id),
                  "aria-label": doc.name,
                  onChange: (event) => togglePick(doc.id, event.target.checked)
                })
              ),
              h("td", { className: "cait-proj-seq" }, orderIndex + 1),
              h(
                "td",
                { className: "cait-proj-namecell" },
                h(
                  "button",
                  {
                    type: "button",
                    className: "cait-linkbtn cait-proj-docname",
                    title: doc.name,
                    onClick: (event) => {
                      event.stopPropagation();
                      onOpenDoc(doc.id);
                    }
                  },
                  stripDocExtension(doc.name)
                ),
                formatTagOf(doc) ? h("span", { className: "cait-format-tag", title: doc.name }, formatTagOf(doc)) : null,
                (nameCounts.get(String(doc.name || "").trim()) || 0) > 1 ? h("span", {
                  className: "cait-name-dot",
                  title: t("projects.duplicateName")
                }) : null
              ),
              h(
                "td",
                null,
                h(
                  "button",
                  {
                    type: "button",
                    className: "cait-linkbtn",
                    title: doc.projectName || t("projects.inboxTag"),
                    onClick: (event) => {
                      event.stopPropagation();
                      onOpenProject(doc.projectId);
                    }
                  },
                  doc.projectName || t("projects.inboxTag")
                )
              ),
              h("td", null, statusChip(t, doc)),
              h("td", null, `${doc.progress?.percent ?? 0}%`),
              h("td", null, doc.progress?.total ?? 0),
              h("td", null, doc.words ?? 0),
              h("td", { className: "cait-proj-updated" }, formatStamp(doc.updatedAt)),
              h(
                "td",
                null,
                h(
                  "span",
                  {
                    className: "cait-proj-rowactions",
                    onClick: (event) => event.stopPropagation()
                  },
                  h(
                    "button",
                    {
                      type: "button",
                      className: "cait-btn is-mini is-icon",
                      title: t("projects.renameDoc"),
                      "aria-label": t("projects.renameDoc"),
                      disabled: Boolean(busy),
                      onClick: () => onRenameDoc(doc)
                    },
                    h(Icon, { name: "pencil", size: 13 })
                  ),
                  h(Menu, {
                    t,
                    label: t("projects.rowMore"),
                    icon: "chevronDown",
                    compact: true,
                    disabled: Boolean(busy),
                    items: rowMoreItems(t, projects, doc, {
                      busy,
                      onMove,
                      onPickReport,
                      onExportDoc,
                      onDeleteDoc: (target) => onDeleteDoc(target, null)
                    })
                  })
                )
              )
            )
          ) : h(
            "tr",
            null,
            h("td", { colSpan: 10 }, h("span", { className: "cait-hint" }, t("projects.noMatch")))
          )
        )
      )
    ),
    batchModals
  );
}
function ProjectsPage({
  t,
  busy,
  saving,
  dirty,
  state,
  settings,
  documents,
  libraries,
  projects,
  includePrefs,
  draft,
  epoch,
  docId,
  tab,
  onTab,
  onSelect,
  onCreate,
  onDraft,
  onInclude,
  onSave,
  onToggleDoc,
  onDelete,
  onStart,
  onStop,
  onAddTime,
  onDeleteTime,
  onExport,
  onOpenDoc,
  onNewDoc,
  onImportDoc,
  onReport,
  onDocReport,
  onExportDoc,
  onFinalizeDoc,
  onQuoteDocuments,
  onDownloadQuote,
  onOpenQuoteSettings,
  onDeleteDocument,
  onCheckDuplicates,
  onMoveDoc,
  onReorderDoc,
  onRefreshAnalysis,
  onEditPreset,
  onOpenAiConsole,
  onRenameDoc,
  onDeleteDoc,
  onBatchMove,
  onBatchExport,
  onBatchReport,
  onBatchDelete
}) {
  const list = state?.list?.projects ?? projects ?? [];
  const documentsCount = (documents ?? []).length;
  const [reportPick, setReportPick] = useState(null);
  const chooseReport = (pick, format) => {
    setReportPick(null);
    const chosen = format || pick.format || "html";
    if (pick.kind === "project") onReport(pick.projectId, chosen);
    else onDocReport(pick.documentId, chosen);
  };
  const pickReport = (pick) => pick.format ? chooseReport(pick) : setReportPick(pick);
  const [finalizePick, setFinalizePick] = useState(null);
  const [quotePick, setQuotePick] = useState(null);
  const [deletePick, setDeletePick] = useState(null);
  return h(
    "div",
    { className: "cait-projpage" },
    h(
      "div",
      { className: "cait-proj-head" },
      h(
        "div",
        { className: "cait-libtabs" },
        h(
          "button",
          {
            type: "button",
            className: `cait-libtabs-item${tab === "projects" ? " active" : ""}`,
            onClick: () => onTab("projects")
          },
          t("projects.tabProjects"),
          h("span", { className: "cait-libtabs-count" }, list.length)
        ),
        h(
          "button",
          {
            type: "button",
            className: `cait-libtabs-item${tab === "docs" ? " active" : ""}`,
            onClick: () => onTab("docs")
          },
          t("projects.tabDocs"),
          h("span", { className: "cait-libtabs-count" }, documentsCount)
        )
      ),
      h("span", { className: "cait-libhint" }, t("projects.hint"))
    ),
    tab === "docs" ? h(AllDocuments, {
      t,
      busy,
      documents,
      projects: list,
      docId,
      onOpenDoc,
      onPickReport: pickReport,
      onExportDoc,
      onOpenProject: onSelect,
      onMove: onMoveDoc,
      onRenameDoc,
      onDeleteDoc: (doc) => setDeletePick({ doc, project: null }),
      onCheckDuplicates,
      onBatchMove,
      onBatchExport,
      onBatchReport,
      onBatchDelete
    }) : h(
      "div",
      { className: "cait-proj-body" },
      h(ProjectList, {
        t,
        busy,
        state,
        settings,
        projects: list,
        onSelect,
        onCreate
      }),
      h(ProjectDetail, {
        t,
        busy,
        saving,
        dirty,
        state,
        documents,
        libraries,
        includePrefs,
        draft,
        epoch,
        docId,
        onDraft,
        onInclude,
        onSave,
        onToggleDoc,
        onDelete,
        onStart,
        onStop,
        onAddTime,
        onDeleteTime,
        onExport,
        onExportDoc,
        onOpenDoc,
        onRenameDoc,
        onNewDoc,
        onImportDoc,
        onReorderDoc,
        projects: list,
        onMoveDoc,
        onDocReport,
        onPickReport: pickReport,
        onFinalizeDoc: (doc, projectRef) => setFinalizePick({ doc, project: projectRef }),
        onDeleteDoc: (doc, projectRef) => setDeletePick({ doc, project: projectRef }),
        onBatchMove,
        onBatchExport,
        onBatchReport,
        onBatchDelete,
        onOpenQuote: (projectRef, whole = false) => setQuotePick({ project: projectRef, whole }),
        onOpenQuoteSettings,
        onRefreshAnalysis,
        onEditPreset,
        onOpenAiConsole
      })
    ),
    reportPick ? h(ReportPick, { t, busy, pick: reportPick, onPick: chooseReport, onClose: () => setReportPick(null) }) : null,
    quotePick ? h(QuoteModal2, {
      t,
      busy,
      whole: Boolean(quotePick.whole),
      projectName: quotePick.project?.name ?? "",
      documents: (documents || []).filter(
        (doc) => String(doc.projectId || doc.project || "") === String(quotePick.project?.id ?? "")
      ),
      onClose: () => setQuotePick(null),
      onQuote: onQuoteDocuments,
      onDownload: onDownloadQuote
    }) : null,
    deletePick ? h(DocDeleteModal, {
      t,
      busy,
      doc: deletePick.doc,
      project: deletePick.project,
      onClose: () => setDeletePick(null),
      onChoose: (mode) => {
        onDeleteDocument(deletePick.doc, mode, deletePick.project?.id || "");
        setDeletePick(null);
      }
    }) : null,
    finalizePick ? h(FinalizeModal, {
      t,
      busy,
      doc: finalizePick.doc,
      project: finalizePick.project,
      onClose: () => setFinalizePick(null),
      onSubmit: (payload) => {
        onFinalizeDoc({ documentId: finalizePick.doc.id, ...payload });
        setFinalizePick(null);
      }
    }) : null
  );
}
function QuoteModal2({ t, busy, documents, onClose, onQuote, onDownload, projectName = "", whole = false }) {
  const list = Array.isArray(documents) ? documents : [];
  const [picked, setPicked] = useState(
    () => whole ? list.map((doc) => doc.id).filter(Boolean) : []
  );
  const [result, setResult] = useState(null);
  const toggle = (id) => setPicked((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  const calcWith = async (ids) => {
    if (!ids.length) return;
    const data = await onQuote(ids);
    if (data) setResult(data);
  };
  const calc = () => calcWith(picked);
  const csv = () => {
    if (!result) return;
    const quoted = (value) => {
      const text = String(value ?? "");
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const rows = [[t("projects.colDocument"), t("projects.quoteWords"), t("projects.quoteChars"), t("projects.quoteTotal")]];
    result.documents.forEach(
      (row) => rows.push([row.title || row.documentId, row.totalWords, row.totalCharacters, row.subtotal])
    );
    rows.push([t("projects.quoteTotal"), result.totalWords, result.totalCharacters, result.total]);
    const pickedNames = picked.map((id) => list.find((doc) => doc.id === id)?.name).filter(Boolean);
    const base = picked.length === list.length && projectName ? projectName : pickedNames.length > 1 ? `${pickedNames[0]}等${pickedNames.length}篇` : pickedNames[0] || projectName || "quote";
    const safe = String(base).replace(/[\\/:*?"<>|]/g, "_");
    onDownload(
      `${safe}-报价单.csv`,
      `\uFEFF${rows.map((row) => row.map(quoted).join(",")).join("\r\n")}`,
      "text/csv"
    );
  };
  return h(
    Modal,
    { title: t("projects.quotePanel"), onClose, wide: true },
    h("p", { className: "cait-mt-hint" }, t("projects.quoteHint")),
    h("p", { className: "cait-mt-hint" }, t("projects.quoteSelect")),
    h(
      "div",
      { className: "cait-quote-pick" },
      list.map(
        (doc) => h(
          "label",
          { key: doc.id, className: "cait-quote-pickrow" },
          h("input", { type: "checkbox", checked: picked.includes(doc.id), onChange: () => toggle(doc.id) }),
          h("span", { className: "cait-quote-pickname" }, doc.name),
          h("span", { className: "cait-quote-pickwords" }, `${doc.totalWords ?? doc.words ?? ""}`)
        )
      )
    ),
    result ? h(
      "div",
      { className: "cait-quote-result" },
      h("div", { className: "cait-quote-head" }, t("projects.quoteResult")),
      h(
        "div",
        { className: "cait-quote-rows" },
        result.documents.map(
          (row) => h(
            "div",
            { key: row.documentId, className: "cait-quote-row" },
            h("span", { className: "cait-quote-rowname" }, row.title || row.documentId),
            h("span", { className: "cait-quote-rowcount" }, `${t("projects.quoteWords")} ${row.totalWords} · ${t("projects.quoteChars")} ${row.totalCharacters}`),
            h("span", { className: "cait-quote-rowsub" }, `${row.subtotal} ${result.currency ?? ""}`)
          )
        )
      ),
      h("div", { className: "cait-quote-total" }, `${t("projects.quoteTotal")} ${result.total} ${result.currency ?? ""}`),
      h(
        "div",
        { className: "cait-modal-actions" },
        h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: csv }, `${t("nav.export")} CSV`)
      )
    ) : null,
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-ghost",
          disabled: busy || !list.length,
          onClick: () => {
            const ids = list.map((doc) => doc.id).filter(Boolean);
            setPicked(ids);
            calcWith(ids);
          }
        },
        t("projects.quoteWhole")
      ),
      h(
        "button",
        { type: "button", className: "cait-btn cait-btn-primary", disabled: busy || !picked.length, onClick: calc },
        t("projects.quoteCalc")
      )
    )
  );
}
function QuoteSettingsModal({ t, busy, state, onClose, onSave }) {
  const [currency, setCurrency] = useState(String(state?.currency ?? "CNY"));
  const [unit, setUnit] = useState(String(state?.unit ?? "per1000words"));
  const [rate, setRate] = useState(String(state?.rate ?? 0));
  const [minimum, setMinimum] = useState(String(state?.minimum ?? 0));
  const [discounts, setDiscounts] = useState(() => ({ ...state?.discounts ?? {} }));
  useEffect(() => {
    setCurrency(String(state?.currency ?? "CNY"));
    setUnit(String(state?.unit ?? "per1000words"));
    setRate(String(state?.rate ?? 0));
    setMinimum(String(state?.minimum ?? 0));
    setDiscounts({ ...state?.discounts ?? {} });
  }, [state]);
  const buckets = state?.buckets ?? {};
  const unitOptions = [
    ["per1000words", t("quote.unitWords")],
    ["per1000chars", t("quote.unitChars")],
    ["perword", t("quote.unitPerWord")]
  ];
  const setDiscount = (key, value) => setDiscounts((current) => ({ ...current, [key]: Number(value) || 0 }));
  return h(
    Modal,
    { title: t("projects.quoteSettings"), onClose, wide: true },
    h("p", { className: "cait-mt-hint" }, t("projects.quoteSettingsHint")),
    h(
      "div",
      { className: "cait-formgrid" },
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("quote.currency")),
        h("input", {
          className: "cait-input",
          value: currency,
          onChange: (event) => setCurrency(event.target.value)
        })
      ),
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("quote.unit")),
        h(
          "select",
          { className: "cait-input", value: unit, onChange: (event) => setUnit(event.target.value) },
          unitOptions.map(([value, label]) => h("option", { key: value, value }, label))
        )
      ),
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("quote.rate")),
        h("input", {
          className: "cait-input",
          type: "number",
          min: "0",
          step: "0.01",
          value: rate,
          onChange: (event) => setRate(event.target.value)
        })
      ),
      h(
        "label",
        { className: "cait-field" },
        h("span", null, t("quote.minimum")),
        h("input", {
          className: "cait-input",
          type: "number",
          min: "0",
          step: "0.01",
          value: minimum,
          onChange: (event) => setMinimum(event.target.value)
        })
      )
    ),
    h(
      "div",
      { className: "cait-formgrid" },
      Object.keys(buckets).map(
        (key) => h(
          "label",
          { key, className: "cait-field" },
          h("span", null, `${buckets[key]} · ${t("quote.discount")}`),
          h("input", {
            className: "cait-input",
            type: "number",
            min: "0",
            max: "2",
            step: "0.05",
            value: String(discounts[key] ?? ""),
            onChange: (event) => setDiscount(key, event.target.value)
          })
        )
      )
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-primary",
          disabled: Boolean(busy),
          onClick: () => onSave({
            currency: currency.trim() || "CNY",
            unit,
            rate: Number(rate) || 0,
            minimum: Number(minimum) || 0,
            discounts
          })
        },
        t("quote.save")
      )
    )
  );
}
function FinalizeModal({ t, busy, doc, project, onClose, onSubmit }) {
  const format = String(doc?.format || "docx").toLowerCase();
  const entry2 = finalizeFormats(format);
  const canBilingual = Boolean(entry2.bilingual);
  const [bilingual, setBilingual] = useState(false);
  const [client, setClient] = useState(String(doc?.client || project?.client || ""));
  const [batch, setBatch] = useState(String(doc?.batch || project?.batch || ""));
  return h(
    Modal,
    {
      title: `${t("projects.finalize")} · ${doc?.name ?? ""}`,
      onClose
    },
    h("p", { className: "cait-mt-hint" }, t("projects.finalizeHint")),
    h(
      "div",
      { className: "cait-formgrid" },
      h("label", { className: "cait-field" }, h("span", null, t("projects.format")), h("div", { className: "cait-input cait-input-static" }, entry2.target)),
      h("label", { className: "cait-field" }, h("span", null, t("projects.client")), h("input", { className: "cait-input", value: client, onChange: (event) => setClient(event.target.value) })),
      h("label", { className: "cait-field" }, h("span", null, t("projects.batch")), h("input", { className: "cait-input", value: batch, onChange: (event) => setBatch(event.target.value) }))
    ),
    h(
      "label",
      { className: "cait-field cait-field-check" },
      h("input", {
        type: "checkbox",
        checked: bilingual,
        disabled: !canBilingual,
        onChange: (event) => setBilingual(event.target.checked)
      }),
      h("span", null, canBilingual ? t("projects.finalizeBilingual") : t("projects.finalizeBilingualOff"))
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-primary",
          disabled: Boolean(busy),
          onClick: () => onSubmit({
            format: entry2.target,
            bilingualFormat: bilingual && canBilingual ? entry2.bilingual : "",
            client,
            batch
          })
        },
        t("projects.finalizeExport")
      )
    )
  );
}
function BatchFormatModal({ t, title, options, busy, onClose, onConfirm }) {
  const [format, setFormat] = useState(options?.[0]?.[0] ?? "");
  return h(
    Modal,
    { title, onClose },
    h("p", { className: "cait-hint" }, t("projects.batchFormatHint")),
    h(
      "div",
      { className: "cait-report-pick" },
      (options ?? []).map(
        ([value, key]) => h(
          "label",
          { key: value, className: "cait-check" },
          h("input", {
            type: "radio",
            name: "batch-format",
            value,
            checked: format === value,
            onChange: () => setFormat(value)
          }),
          h("span", null, t(key))
        )
      )
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-primary",
          disabled: Boolean(busy) || !format,
          onClick: () => onConfirm(format)
        },
        title
      )
    )
  );
}
function BatchDeleteModal({ t, count, busy, onClose, onConfirm }) {
  return h(
    Modal,
    { title: t("projects.batchDeleteTitle"), onClose },
    h("p", { className: "cait-mt-hint" }, t("projects.batchDeleteHint", { count })),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        { type: "button", className: "cait-btn cait-btn-danger", disabled: Boolean(busy), onClick: onConfirm },
        t("projects.deletePermanent")
      )
    )
  );
}
function DocDeleteModal({ t, busy, doc, project, onClose, onChoose }) {
  return h(
    Modal,
    { title: `${t("projects.deleteDoc")} · ${doc?.name ?? ""}`, onClose },
    h("p", { className: "cait-mt-hint" }, t("projects.deleteDocHint")),
    h(
      "div",
      { className: "cait-modal-actions" },
      h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: onClose }, t("panel.cancel")),
      // 未分类是伪项目，对它说「移到未分类」没有意义（1.2.52）。
      project && !project.inbox ? h(
        "button",
        { type: "button", className: "cait-btn", disabled: Boolean(busy), onClick: () => onChoose("inbox") },
        t("projects.moveToInbox")
      ) : null,
      h(
        "button",
        { type: "button", className: "cait-btn cait-btn-danger", disabled: Boolean(busy), onClick: () => onChoose("permanent") },
        t("projects.deletePermanent")
      )
    )
  );
}
function ReportPick({ t, busy, pick, onPick, onClose }) {
  if (!pick) return null;
  const name = pick.name ?? "";
  return h(
    Modal,
    { title: t("projects.reportTitle"), onClose },
    h(
      "p",
      { className: "cait-hint" },
      pick.kind === "project" ? t("projects.reportHintProject", { name }) : t("projects.reportHintDoc", { name })
    ),
    h(
      "div",
      { className: "cait-report-pick" },
      h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          disabled: Boolean(busy),
          onClick: () => onPick(pick, "html")
        },
        h(Icon, { name: "file", size: 13 }),
        h("span", null, t("projects.reportHtml"))
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          disabled: Boolean(busy),
          onClick: () => onPick(pick, "csv")
        },
        h(Icon, { name: "download", size: 13 }),
        h("span", null, t("projects.reportCsv"))
      )
    )
  );
}
function ProjectPicker({ t, busy, pick, onPick, onClose, onDeleteCreated = null }) {
  const [projectId, setProjectId] = useState("");
  const [newName, setNewName] = useState("");
  const [cancelAsk, setCancelAsk] = useState(false);
  const documentId = pick?.documentId ?? "";
  const documentIds = pick?.documentIds ?? [];
  useEffect(() => {
    setProjectId("");
    setNewName("");
  }, [documentId, documentIds.join(",")]);
  if (!pick) return null;
  const projects = pick.projects ?? [];
  const many = documentIds.length > 1;
  const created = Array.isArray(pick.created) ? pick.created.filter(Boolean) : [];
  const wanted = Array.isArray(pick.languages) ? pick.languages.filter(Boolean) : [];
  const allows = (project) => !wanted.length || !project.sourceLang || !project.targetLang || wanted.every((pair) => {
    const [source, target] = String(pair).split(">");
    return sameLanguageFamily(source, project.sourceLang) && normalizeLanguage(target) === normalizeLanguage(project.targetLang);
  });
  const dialog = h(
    Modal,
    { title: t("projects.assignTitle"), onClose },
    h(
      "p",
      { className: "cait-hint" },
      pick.inbox === false ? t("projects.moveGateHint") : many ? t("projects.pickMany", { count: documentIds.length }) : t("projects.assignHint", { name: pick.name ?? "" })
    ),
    h(
      "ul",
      { className: "cait-proj-picklist" },
      pick.inbox === false ? null : h(
        "li",
        null,
        h(
          "label",
          { className: "cait-check" },
          h("input", {
            type: "radio",
            name: "project-pick",
            checked: projectId === "",
            onChange: () => setProjectId("")
          }),
          h("span", null, t("projects.assignInbox"))
        )
      ),
      projects.filter((project) => !project.inbox).map(
        (project) => h(
          "li",
          { key: project.id },
          h(
            "label",
            { className: allows(project) ? "cait-check" : "cait-check is-disabled" },
            h("input", {
              type: "radio",
              name: "project-pick",
              checked: projectId === project.id,
              disabled: !allows(project),
              onChange: () => setProjectId(project.id)
            }),
            h(
              "span",
              null,
              project.name + " · " + project.documents + " " + t("projects.docsUnit"),
              project.sourceLang && project.targetLang ? h("em", { className: "cait-pick-pair" }, " · " + project.sourceLang + " → " + project.targetLang) : null,
              allows(project) ? null : h("em", { className: "cait-pick-pair is-warn" }, " · " + t("projects.langMismatchPick"))
            )
          )
        )
      )
    ),
    h(
      "label",
      { className: "cait-field" },
      h("span", null, t("projects.assignNew")),
      h("input", {
        className: "cait-input",
        placeholder: t("projects.newPlaceholder"),
        value: newName,
        onChange: (event) => setNewName(event.target.value)
      })
    ),
    h(
      "div",
      { className: "cait-modal-actions" },
      h(
        "button",
        { type: "button", className: "cait-btn", onClick: created.length ? () => setCancelAsk(true) : onClose },
        t("panel.cancel")
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-primary",
          disabled: Boolean(busy),
          onClick: () => onPick({ projectId, newName })
        },
        busy ? h(Spinner, { size: 13 }) : h(Icon, { name: "check", size: 13 }),
        h("span", null, t("projects.assign"))
      )
    )
  );
  return h(
    Fragment,
    null,
    dialog,
    cancelAsk ? h(
      "div",
      {
        className: "cait-overlay is-nested",
        onMouseDown: (event) => {
          if (event.target === event.currentTarget) setCancelAsk(false);
        }
      },
      h(
        "div",
        { className: "cait-modal" },
        h("div", { className: "cait-modal-head" }, h("h3", null, t("projects.leaveTitle"))),
        h(
          "div",
          { className: "cait-modal-body" },
          h("p", { className: "cait-hint" }, t("projects.leaveHint", { count: created.length })),
          h(
            "div",
            { className: "cait-modal-actions is-wrap" },
            h(
              "button",
              { type: "button", className: "cait-btn", onClick: () => setCancelAsk(false) },
              t("projects.leaveBack")
            ),
            h("button", { type: "button", className: "cait-btn", onClick: onClose }, t("projects.leaveInbox")),
            h(
              "button",
              {
                type: "button",
                className: "cait-btn is-danger",
                disabled: Boolean(busy),
                onClick: () => {
                  onDeleteCreated?.(created);
                  onClose();
                }
              },
              t("projects.leaveDelete", { count: created.length })
            )
          )
        )
      )
    ) : null
  );
}
function ProjectUnsaved({ t, onChoose }) {
  return h(
    Modal,
    { title: t("projects.unsavedTitle"), onClose: () => onChoose("cancel") },
    h("p", { className: "cait-hint" }, t("projects.unsavedBody")),
    h(
      "div",
      { className: "cait-modal-actions" },
      h(
        "button",
        { type: "button", className: "cait-btn", onClick: () => onChoose("cancel") },
        t("panel.cancel")
      ),
      h(
        "button",
        { type: "button", className: "cait-btn is-danger", onClick: () => onChoose("discard") },
        t("projects.unsavedDiscard")
      ),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-primary",
          onClick: () => onChoose("save")
        },
        h(Icon, { name: "save", size: 13 }),
        h("span", null, t("projects.unsavedSave"))
      )
    )
  );
}

// client/components/ai-console.js
var TASKS = [
  ["translate", "ai.task.translate"],
  ["review", "ai.task.review"],
  ["chat", "ai.task.chat"]
];
var FEATURES = [
  ["suggestion", "ai.feature.suggestion"],
  ["revise", "ai.feature.revise"],
  ["review", "ai.feature.review"],
  ["chat", "ai.feature.chat"]
];
var CONTEXTS = [
  ["revise", "ai.task.revise"],
  ["review", "ai.task.review"],
  ["chat", "ai.task.chat"]
];
var PROVIDER_FALLBACK = [{ id: "", name: "" }];
function clone(value) {
  return JSON.parse(JSON.stringify(value ?? null));
}
function providersOf(mtRoutes) {
  const list = Array.isArray(mtRoutes?.providers) ? mtRoutes.providers : [];
  return list.length ? list : PROVIDER_FALLBACK;
}
function modelsOf(mtRoutes, providerId) {
  const route = providersOf(mtRoutes).find((item) => item.id === providerId);
  return Array.isArray(route?.models) ? route.models : [];
}
function initialDraft(scope, data, settings) {
  if (scope === "project") {
    const effective = clone(data?.effective) || {};
    return {
      routes: clone(effective.routes) || {},
      features: clone(effective.features) || {},
      contexts: clone(effective.contexts) || {},
      injection: clone(effective.injection) || {}
    };
  }
  return {
    routes: {
      translate: {
        provider: settings?.mt?.provider ?? "",
        model: settings?.mt?.model ?? "",
        temperature: settings?.mt?.temperature ?? 0.2
      },
      review: {
        provider: settings?.review?.provider ?? "",
        model: settings?.review?.model ?? "",
        temperature: settings?.review?.temperature ?? 0
      },
      chat: {
        provider: settings?.chat?.provider ?? "",
        model: settings?.chat?.model ?? "",
        temperature: settings?.chat?.temperature ?? 0.3
      }
    },
    features: clone(settings?.features) || {},
    contexts: clone(settings?.ai?.contexts) || clone(data?.global?.contexts) || {},
    injection: clone(settings?.ai?.injection) || clone(data?.global?.injection) || {}
  };
}
function draftFromGlobal(data) {
  const global = clone(data?.global) || {};
  return {
    routes: clone(global.routes) || {},
    features: clone(global.features) || {},
    contexts: clone(global.contexts) || {},
    injection: clone(global.injection) || {}
  };
}
function sparseFromDraft(draft, global) {
  const sparse = {};
  const routes = {};
  for (const [task] of TASKS) {
    const base = global?.routes?.[task] ?? {};
    const value2 = draft.routes?.[task] ?? {};
    const entry2 = {};
    if (value2.provider !== base.provider && value2.provider !== void 0) entry2.provider = value2.provider;
    if (value2.model !== base.model && value2.model !== void 0) entry2.model = value2.model;
    if (Number(value2.temperature) !== Number(base.temperature) && value2.temperature !== void 0) {
      entry2.temperature = Number(value2.temperature);
    }
    if (Object.keys(entry2).length) routes[task] = entry2;
  }
  if (Object.keys(routes).length) sparse.routes = routes;
  const features = {};
  for (const [key] of FEATURES) {
    const base = global?.features?.[key] !== false;
    const value2 = draft.features?.[key] !== false;
    if (value2 !== base) features[key] = value2;
  }
  if (Object.keys(features).length) sparse.features = features;
  const contexts = {};
  for (const [task] of CONTEXTS) {
    const base = global?.contexts?.[task] ?? {};
    const value2 = draft.contexts?.[task] ?? {};
    const entry2 = {};
    if (Number(value2.before) !== Number(base.before)) entry2.before = Number(value2.before) || 0;
    if (Number(value2.after) !== Number(base.after)) entry2.after = Number(value2.after) || 0;
    if (Object.keys(entry2).length) contexts[task] = entry2;
  }
  if (Object.keys(contexts).length) sparse.contexts = contexts;
  const injection = {};
  const gInj = global?.injection ?? {};
  const value = draft.injection ?? {};
  for (const key of ["glossary", "brief", "styleSample"]) {
    const base = gInj[key] !== false;
    if (value[key] !== false !== base) injection[key] = value[key] !== false;
  }
  if (Number(value.glossaryMax) !== Number(gInj.glossaryMax ?? 12)) {
    injection.glossaryMax = Math.max(0, Math.min(12, Number(value.glossaryMax) || 0));
  }
  if (Object.keys(injection).length) sparse.injection = injection;
  return sparse;
}
function clampPair(before, after) {
  const nextAfter = Math.max(0, Math.min(8, Number(after) || 0));
  const nextBefore = Math.max(0, Math.min(8, Math.min(8 - nextAfter, Number(before) || 0)));
  return { before: nextBefore, after: nextAfter };
}
function Section({ title, hint, children }) {
  return h(
    "section",
    { className: "cait-ai-section" },
    h("div", { className: "cait-ai-section-head" }, h("strong", null, title), hint ? h("span", null, hint) : null),
    children
  );
}
function RouteRow({ t, task, draft, setDraft, mtRoutes, scope, locked = false, chip = "" }) {
  const route = draft.routes?.[task] ?? {};
  const providers = providersOf(mtRoutes);
  const models = modelsOf(mtRoutes, route.provider);
  const setRoute = (patch) => setDraft((current) => ({
    ...current,
    routes: { ...current.routes, [task]: { ...current.routes?.[task] || {}, ...patch } }
  }));
  return h(
    "div",
    { className: `cait-ai-row${locked ? " is-locked" : ""}` },
    h("span", { className: "cait-ai-label" }, t(`ai.task.${task}`)),
    h(
      "select",
      {
        className: "cait-input",
        value: route.provider ?? "",
        disabled: locked,
        onChange: (event) => {
          const provider = event.currentTarget.value;
          const next = modelsOf(mtRoutes, provider);
          setRoute({ provider, model: next[0]?.id ?? "" });
        }
      },
      scope === "project" ? h("option", { value: "" }, t("ai.followGlobal")) : null,
      providers.filter((item) => item.id).map((item) => h("option", { key: item.id, value: item.id }, item.name || item.id))
    ),
    h(
      "select",
      {
        className: "cait-input",
        value: route.model ?? "",
        disabled: locked,
        onChange: (event) => setRoute({ model: event.currentTarget.value })
      },
      models.length ? models.map((item) => h("option", { key: item.id, value: item.id }, item.id)) : h("option", { value: route.model ?? "" }, route.model || t("ai.modelPlaceholder"))
    ),
    h("input", {
      className: "cait-input cait-ai-temp",
      type: "number",
      min: 0,
      max: 2,
      step: 0.1,
      value: route.temperature ?? 0.2,
      disabled: locked,
      onChange: (event) => setRoute({ temperature: Number(event.currentTarget.value) || 0 })
    }),
    locked && chip ? h("span", { className: "cait-ai-chip" }, chip) : null
  );
}
function AiConsoleModal({
  t,
  scope,
  data,
  settings,
  mtRoutes,
  busy,
  preview,
  onClose,
  onScope,
  onSave,
  onPreview
}) {
  const [draft, setDraft] = useState(() => initialDraft(scope, data, settings));
  const [task, setTask] = useState("revise");
  const setFeature = (key, value) => setDraft((current) => ({ ...current, features: { ...current.features, [key]: value } }));
  const setWindow = (key, patch) => setDraft((current) => {
    const merged = { ...current.contexts?.[key] || {}, ...patch };
    return {
      ...current,
      contexts: { ...current.contexts, [key]: clampPair(merged.before, merged.after) }
    };
  });
  const setInjection = (patch) => setDraft((current) => ({ ...current, injection: { ...current.injection, ...patch } }));
  const body = !data ? h("div", { className: "cait-ai-loading" }, h(Spinner, null), t("ai.loading")) : h(
    "div",
    { className: "cait-ai-console" },
    h(
      "div",
      { className: "cait-ai-tabs" },
      h(
        "button",
        {
          type: "button",
          className: `cait-chipbtn${scope === "project" ? " is-active" : ""}`,
          onClick: () => onScope("project")
        },
        t("ai.scopeProject", { name: data.projectName || t("ai.noProject") })
      ),
      h(
        "button",
        {
          type: "button",
          className: `cait-chipbtn${scope === "global" ? " is-active" : ""}`,
          onClick: () => onScope("global")
        },
        t("ai.scopeGlobal")
      )
    ),
    scope === "project" ? h("p", { className: "cait-ai-banner" }, t("ai.banner")) : h("p", { className: "cait-ai-banner" }, t("ai.globalBanner")),
    h(
      Section,
      { title: t("ai.sectionRoutes"), hint: t("ai.routesHint") },
      h("p", { className: "cait-ai-hint cait-ai-routehelp" }, t("ai.taskTranslateDef")),
      h("p", { className: "cait-ai-hint cait-ai-routehelp" }, t("ai.taskReviewDef")),
      h("p", { className: "cait-ai-hint cait-ai-routehelp" }, t("ai.taskChatDef")),
      TASKS.map(
        ([key]) => h(RouteRow, {
          key,
          t,
          task: key,
          draft,
          setDraft,
          mtRoutes,
          scope,
          locked: key === "translate" && Boolean(data.local?.enabled),
          chip: t("ai.localChip")
        })
      ),
      h("p", { className: "cait-ai-hint cait-ai-localhint" }, t("ai.localNote"))
    ),
    h(
      Section,
      { title: t("ai.sectionFeatures") },
      h(
        "div",
        { className: "cait-ai-checks" },
        FEATURES.map(
          ([key, label]) => h(
            "label",
            { key, className: "cait-ai-check" },
            h("input", {
              type: "checkbox",
              checked: draft.features?.[key] !== false,
              onChange: (event) => setFeature(key, event.currentTarget.checked)
            }),
            t(label)
          )
        )
      )
    ),
    h(
      Section,
      { title: t("ai.sectionContext"), hint: t("ai.contextHint") },
      CONTEXTS.map(
        ([key, label]) => h(
          "div",
          { key, className: "cait-ai-row cait-ai-context-row" },
          h("span", { className: "cait-ai-label" }, t(label)),
          h("input", {
            className: "cait-input cait-ai-num",
            type: "number",
            min: 0,
            max: 8,
            value: draft.contexts?.[key]?.before ?? 0,
            onChange: (event) => setWindow(key, { before: Number(event.currentTarget.value) })
          }),
          h("span", { className: "cait-ai-hint" }, t("ai.before")),
          h("input", {
            className: "cait-input cait-ai-num",
            type: "number",
            min: 0,
            max: 8,
            value: draft.contexts?.[key]?.after ?? 0,
            onChange: (event) => setWindow(key, { after: Number(event.currentTarget.value) })
          }),
          h("span", { className: "cait-ai-hint" }, t("ai.after"))
        )
      ),
      h("p", { className: "cait-ai-hint" }, t("ai.contextTotalHint"))
    ),
    h(
      Section,
      { title: t("ai.sectionInjection") },
      h(
        "div",
        { className: "cait-ai-checks" },
        h(
          "label",
          { className: "cait-ai-check" },
          h("input", {
            type: "checkbox",
            checked: draft.injection?.glossary !== false,
            onChange: (event) => setInjection({ glossary: event.currentTarget.checked })
          }),
          t("ai.injectGlossary")
        ),
        h("input", {
          className: "cait-input cait-ai-num",
          type: "number",
          min: 0,
          max: 12,
          value: draft.injection?.glossaryMax ?? 12,
          onChange: (event) => setInjection({ glossaryMax: Number(event.currentTarget.value) || 0 })
        }),
        h(
          "label",
          { className: "cait-ai-check" },
          h("input", {
            type: "checkbox",
            checked: draft.injection?.brief !== false,
            onChange: (event) => setInjection({ brief: event.currentTarget.checked })
          }),
          t("ai.injectBrief")
        ),
        h(
          "label",
          { className: "cait-ai-check" },
          h("input", {
            type: "checkbox",
            checked: draft.injection?.styleSample !== false,
            onChange: (event) => setInjection({ styleSample: event.currentTarget.checked })
          }),
          t("ai.injectStyle")
        )
      )
    ),
    h(
      Section,
      { title: t("ai.sectionPreview"), hint: t("ai.previewHint") },
      h(
        "div",
        { className: "cait-ai-row" },
        h(
          "select",
          {
            className: "cait-input",
            value: task,
            onChange: (event) => setTask(event.currentTarget.value)
          },
          h("option", { value: "revise" }, t("ai.task.revise")),
          h("option", { value: "review" }, t("ai.task.review")),
          h("option", { value: "chat" }, t("ai.task.chat"))
        ),
        h(
          "button",
          {
            type: "button",
            className: "cait-btn cait-btn-ghost",
            disabled: preview?.busy,
            onClick: () => onPreview(task)
          },
          t("ai.preview")
        ),
        preview?.busy ? h(Spinner, null) : null
      ),
      preview?.error ? h("p", { className: "cait-ai-error" }, preview.error) : preview?.result ? h(
        "div",
        { className: "cait-ai-preview" },
        h(
          "div",
          { className: "cait-ai-preview-meta" },
          `${preview.result.route?.provider || "-"} / ${preview.result.route?.model || "-"} · ${t(
            "ai.previewChars",
            { count: preview.result.chars }
          )}`
        ),
        h("pre", null, preview.result.prompt || preview.result.system || "")
      ) : null
    )
  );
  return h(
    Modal,
    { title: t("ai.consoleTitle"), onClose, wide: true },
    body,
    h(
      "div",
      { className: "cait-modal-actions" },
      scope === "project" ? h(
        "button",
        {
          type: "button",
          className: "cait-btn cait-btn-ghost",
          disabled: busy || !data,
          onClick: () => onSave("project", draftFromGlobal(data))
        },
        t("ai.resetProject")
      ) : null,
      h("button", { type: "button", className: "cait-btn cait-btn-ghost", onClick: onClose }, t("panel.cancel")),
      h(
        "button",
        {
          type: "button",
          className: "cait-btn",
          disabled: busy || !data,
          onClick: () => onSave(scope, draft)
        },
        t(scope === "global" ? "ai.saveGlobal" : "ai.saveProject")
      )
    )
  );
}

// client/errors.js
var ERROR_FAMILIES = [
  { prefix: "INVALID_", key: "error.invalid" },
  { prefix: "MISSING_", key: "error.required" },
  { prefix: "TOO_MANY_", key: "error.tooMany" },
  { suffix: "_PARSE", key: "error.parse" },
  { suffix: "_NO_UNITS", key: "error.noUnits" },
  { suffix: "_NOT_FOUND", key: "error.notFound" },
  { suffix: "_NOT_MOUNTED", key: "error.notMounted" },
  { suffix: "_BOUND", key: "error.bound" },
  { suffix: "_TOO_LARGE", key: "error.tooLarge" },
  { suffix: "_TOO_LONG", key: "error.tooLong" },
  { suffix: "_TOO_MANY", key: "error.tooMany" },
  { suffix: "_FAILED", key: "error.failed" },
  { suffix: "_REQUIRED", key: "error.required" },
  { suffix: "_UNSUPPORTED", key: "error.unsupported" },
  { suffix: "_INVALID", key: "error.invalid" },
  { suffix: "_EMPTY", key: "error.empty" },
  { suffix: "_MISMATCH", key: "error.mismatch" }
];
function errorKeys(code) {
  const value = String(code || "");
  const keys = [];
  if (!value) return keys;
  keys.push(`error.${value}`);
  const family = ERROR_FAMILIES.find(
    (rule) => rule.prefix ? value.startsWith(rule.prefix) : value.endsWith(rule.suffix)
  );
  if (family) keys.push(family.key);
  return keys;
}
function describeError(error, t, fallback) {
  for (const key of errorKeys(error?.code)) {
    const text = t(key, error?.vars);
    if (text && text !== key) return text;
  }
  return error?.message || fallback || t("error.generic");
}

// client/workbench/insertion.js
var SPACELESS_LANGUAGES = /^(zh|ja|ko|th|lo|my|km|bo)/i;
var WORD_CHAR = /[\p{L}\p{N}]/u;
var CLOSERS = /[,.;:!?)\]]/;
function termInsertion(text, at, value, targetLang) {
  const source = String(text ?? "");
  const term = String(value ?? "");
  const caret = Math.min(Math.max(Number.isInteger(at) ? at : source.length, 0), source.length);
  if (!term) return { text: source, cursor: caret };
  const before = source.slice(0, caret);
  const after = source.slice(caret);
  const spaceless = SPACELESS_LANGUAGES.test(String(targetLang || ""));
  const previous = before.slice(-1);
  const next = after.slice(0, 1);
  const padBefore = !spaceless && (WORD_CHAR.test(previous) || CLOSERS.test(previous));
  const padAfter = !spaceless && WORD_CHAR.test(next);
  const insert = `${padBefore ? " " : ""}${term}${padAfter ? " " : ""}`;
  return { text: `${before}${insert}${after}`, cursor: caret + insert.length };
}

// client/workbench/controller.js
var REVIEW_BATCH_SIZE = 20;
var SESSION_KEY = "cait.session.view";
var BRIEF_FIELDS = ["domain", "audience", "tone", "notes", "doNotTranslate", "styleSample"];
function briefConflicts(current, proposed) {
  const rows = [];
  for (const field of BRIEF_FIELDS) {
    const before = String(current?.[field] ?? "").trim();
    const after = String(proposed?.[field] ?? "").trim();
    if (before && after && before !== after) rows.push({ field, current: before, proposed: after });
  }
  return rows;
}
function mergeBriefPatch(current, proposed, mode) {
  const next = {};
  for (const field of BRIEF_FIELDS) {
    const before = String(current?.[field] ?? "").trim();
    const after = String(proposed?.[field] ?? "").trim();
    if (mode === "fill" && before) next[field] = before;
    else next[field] = after || before;
  }
  return next;
}
function useWorkbenchController({ i18n, translate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState("");
  const [selected, setSelected] = useState(0);
  const [draft, setDraft] = useState("");
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState("tm");
  const [railQuery, setRailQuery] = useState("");
  const [railFilter, setRailFilter] = useState("all");
  const [view, setView] = useState("home");
  const [libSeed, setLibSeed] = useState(null);
  const openLibrary = (kind, query) => {
    setLibSeed({
      kind: kind === "glossary" ? "glossary" : "tm",
      query: query || "",
      nonce: Date.now()
    });
    setView("libraries");
  };
  const [pre, setPre] = useState({ running: false, cancelled: false, done: 0, total: 0, filled: 0, failed: 0 });
  const [qa, setQa] = useState(null);
  const [review, setReview] = useState(null);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewFilter, setReviewFilter] = useState("open");
  const [analysis, setAnalysis] = useState(null);
  const [analysisBusy, setAnalysisBusy] = useState(false);
  const [replacePreview, setReplacePreview] = useState(null);
  const [replaceUndo, setReplaceUndo] = useState(null);
  const [replaceBusy, setReplaceBusy] = useState(false);
  const [notes, setNotes] = useState(null);
  const [notesBusy, setNotesBusy] = useState(false);
  const [concordance, setConcordance] = useState(null);
  const [concordanceQuery, setConcordanceQuery] = useState("");
  const [concordanceBusy, setConcordanceBusy] = useState(false);
  const [tmQuery, setTmQuery] = useState("");
  const [tmResults, setTmResults] = useState(null);
  const [tmRefresh, setTmRefresh] = useState(0);
  const [tmError, setTmError] = useState("");
  const [mt, setMt] = useState(null);
  const [mtError, setMtError] = useState("");
  const [mtBusy, setMtBusy] = useState(false);
  const [segmentReview, setSegmentReview] = useState(null);
  const [reviseBusy, setReviseBusy] = useState(false);
  const [reviseError, setReviseError] = useState("");
  const [aiPreview, setAiPreview] = useState(null);
  const [mtRoutes, setMtRoutes] = useState({ providers: [], fallback: true, message: "" });
  const [stale, setStale] = useState(false);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const [aiConsole, setAiConsole] = useState({
    loading: false,
    error: "",
    data: null,
    preview: { busy: false, error: "", result: null }
  });
  const [pendingAi, setPendingAi] = useState(null);
  const [usage, setUsage] = useState(null);
  const textareaRef = useRef(null);
  const caretRef = useRef(null);
  const caretOwnerRef = useRef("");
  const dirtyRef = useRef(false);
  const busyRef = useRef(false);
  const rootRef = useRef(null);
  const unitRef = useRef(0);
  const draftHistoryRef = useRef({ index: -1, stack: [], cursor: 0, lastAt: 0 });
  const doc = data?.activeDocument || null;
  const segments = doc?.segments || [];
  const index = doc ? Math.min(selected, Math.max(0, segments.length - 1)) : 0;
  const segment = segments[index] || null;
  const detail = doc?.current?.index === index ? doc.current : null;
  const reviewIssues = useMemo(() => doc?.review?.issues || [], [doc]);
  const reviewCounts = useMemo(() => {
    const counts = { all: reviewIssues.length, open: 0, applied: 0, ignored: 0 };
    for (const issue of reviewIssues) counts[issue.status] = (counts[issue.status] || 0) + 1;
    return counts;
  }, [reviewIssues]);
  const visibleReviewIssues = useMemo(
    () => reviewFilter === "all" ? reviewIssues : reviewIssues.filter((issue) => issue.status === reviewFilter),
    [reviewIssues, reviewFilter]
  );
  useEffect(() => {
    draftHistoryRef.current = { index, stack: [draft], cursor: 0, lastAt: 0 };
  }, [doc?.id, index]);
  const settings = data?.settings || {
    sourceLang: "en",
    targetLang: "zh-CN",
    fuzzyThreshold: DEFAULT_FUZZY_THRESHOLD,
    tmLimit: 5,
    uiLang: "auto",
    mt: { provider: "mock", model: "cait-mock", temperature: 0.2 }
  };
  const uiLang = UI_LANG_CODES.includes(settings.uiLang) ? settings.uiLang : "auto";
  const [localeRevision, setLocaleRevision] = useState(0);
  useEffect(
    () => i18n.subscribe ? i18n.subscribe(() => setLocaleRevision((revision) => revision + 1)) : void 0,
    [i18n]
  );
  const t = useMemo(
    () => (key, vars) => translate(uiLang, key, vars),
    [translate, uiLang, localeRevision]
  );
  useEffect(() => {
    i18n.set(uiLang);
  }, [i18n, uiLang]);
  const restoreDraftSnapshot = (documentId, segment2) => {
    const uid = segment2?.uid;
    if (!documentId || !uid) return;
    const savedTarget = String(segment2?.target || "");
    void rpc("draftRecovery", { documentId, uid }).then((saved) => {
      const text = String(saved?.target || "");
      if (!text || text === savedTarget || dirtyRef.current) return;
      setDraft(text);
      setDirty(true);
      notify(t("toast.draftRestored"));
    }).catch(() => {
    });
  };
  const adoptState = (next, forcedIndex) => {
    setData(next);
    setStale(false);
    const nextDoc = next?.activeDocument;
    if (!nextDoc) {
      setSelected(0);
      setDraft("");
      setDirty(false);
      setMt(null);
      setMtError("");
      return;
    }
    const nextIndex = Number.isInteger(forcedIndex) ? Math.min(Math.max(forcedIndex, 0), nextDoc.segments.length - 1) : Math.min(nextDoc.cursor, nextDoc.segments.length - 1);
    setSelected(nextIndex);
    const owner = `${nextDoc.id}:${nextIndex}`;
    if (caretOwnerRef.current !== owner) {
      caretOwnerRef.current = owner;
      caretRef.current = null;
    }
    const restoredSegment = nextDoc.segments[nextIndex];
    setDraft(restoredSegment?.target || "");
    setDirty(false);
    restoreDraftSnapshot(nextDoc.id, restoredSegment);
    setMt(null);
    setMtError("");
  };
  const replaceRemoteState = (next) => {
    const nextDoc = next?.activeDocument;
    if (!nextDoc || selected >= (nextDoc.segments?.length || 0)) adoptState(next);
    else setData(next);
  };
  const notify = (message, kind = "success", action = null, duration = 0) => setToast({ message, kind, id: Date.now(), action, duration });
  const report = (error) => notify(describeError(error, t), "error");
  const reportOrPrompt = (error) => {
    if (error?.code === "PROJECT_LANGUAGE_MISMATCH") {
      setModal({ type: "languageMismatch", vars: error.vars || null });
      return;
    }
    report(error);
  };
  const importNotice = (result, fallback) => {
    const warning = result?.warnings?.[0];
    if (warning) {
      const message = warning.code === "TMX_INLINE_MARKUP_LOST" ? t("toast.tmxMarkupLost", { count: warning.count }) : warning.message || t("toast.tmxMarkupLost", { count: warning.count });
      notify(message, "info");
    } else {
      notify(fallback);
    }
  };
  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);
  useEffect(() => {
    busyRef.current = Boolean(busy);
  }, [busy]);
  const refreshStorage = async () => {
    try {
      const next = await rpc("bootstrap");
      setData((current) => current ? { ...current, storage: next.storage } : next);
    } catch {
    }
  };
  const refreshState = async () => {
    try {
      if (dirtyRef.current) {
        const saved = await saveDraft(true);
        if (!saved) return;
      }
      const next = await rpc("bootstrap");
      adoptState(next);
      setStale(false);
    } catch (error) {
      report(error);
    }
  };
  const preCancelRef = useRef(false);
  const preRestartRef = useRef(false);
  const preConfirmedRef = useRef("");
  const reviewCancelRef = useRef(false);
  const reviewRunRef = useRef(0);
  const refreshUsage = async () => {
    try {
      setUsage(await rpc("usage"));
    } catch {
    }
  };
  useEffect(() => {
    if (!busy) refreshUsage();
  }, [busy]);
  const inboxDocument = (target) => Boolean(target && target.projectId === "project_inbox");
  const openPrefillConfirm = async () => {
    const active = data?.activeDocument;
    if (!active) return;
    const progress = active.progress || { confirmed: 0, translated: 0, total: 0 };
    const pending = Math.max(
      0,
      (progress.total || 0) - (progress.confirmed || 0) - (progress.translated || 0)
    );
    let route = null;
    try {
      const preview = await rpc("previewAiContext", { documentId: active.id, index: 0, task: "revise" });
      route = preview?.route ?? null;
    } catch {
      route = null;
    }
    setModal({ type: "prefillConfirm", documentId: active.id, pending, route });
  };
  const confirmPrefill = async () => {
    preConfirmedRef.current = data?.activeDocument?.id || "";
    setModal(null);
    await runPreTranslate(true);
  };
  const startPreTranslate = async () => {
    const active = data?.activeDocument;
    if (!active) return;
    if (pre.running) {
      if (preCancelRef.current) preRestartRef.current = true;
      return;
    }
    const progress = active.progress || { confirmed: 0, translated: 0, total: 0 };
    const pending = Math.max(
      0,
      (progress.total || 0) - (progress.confirmed || 0) - (progress.translated || 0)
    );
    if (pending <= 0) {
      notify(t("toast.preNothing"));
      return;
    }
    if (inboxDocument(active)) {
      await openPrefillConfirm();
      return;
    }
    await runPreTranslate();
  };
  const runPreTranslate = async (force = false) => {
    const active = data?.activeDocument;
    if (!active || pre.running) return;
    if (!force && inboxDocument(active) && preConfirmedRef.current !== active.id) {
      await openPrefillConfirm();
      return;
    }
    preCancelRef.current = false;
    preRestartRef.current = false;
    const initial = active.progress || { confirmed: 0, translated: 0, total: 0 };
    setPre({
      running: true,
      cancelled: false,
      done: initial.confirmed + initial.translated,
      total: initial.total,
      filled: 0,
      failed: 0
    });
    let from = 0;
    let filled = 0;
    let failed = 0;
    try {
      while (from !== null) {
        if (preCancelRef.current) break;
        const result = await rpc("preTranslate", {
          documentId: active.id,
          from,
          count: PRETRANSLATE_BLOCK_SIZE
        });
        filled += result.filled;
        failed += result.failed.length;
        from = result.next;
        const progress = result.progress;
        setPre((current) => ({
          ...current,
          done: progress.confirmed + progress.translated,
          total: progress.total,
          filled,
          failed
        }));
        await refreshState();
      }
      if (preCancelRef.current) notify(t("toast.preCancelled"));
      else if (failed) notify(t("toast.preFailed", { count: failed }));
      else notify(t("toast.preDone", { count: filled }));
    } catch (error) {
      report(error);
    } finally {
      setPre((current) => ({ ...current, running: false, cancelled: preCancelRef.current }));
      if (preRestartRef.current) {
        preRestartRef.current = false;
        void runPreTranslate(true);
      }
    }
  };
  const cancelPreTranslate = () => {
    preCancelRef.current = true;
  };
  useEffect(() => {
    let alive = true;
    setLoading(true);
    rpc("bootstrap").then((state) => {
      if (!alive) return;
      adoptState(state);
      setLoadError("");
    }).catch((error) => {
      if (!alive) return;
      setLoadError(describeError(error, t, t("workbench.loadFailed")));
    }).finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    let alive = true;
    let inFlight = false;
    const tick = async () => {
      if (!alive || inFlight || busyRef.current) return;
      inFlight = true;
      try {
        const head = await rpc("currentRevision");
        if (!alive) return;
        if (Number(head?.revision) === Number(data?.revision)) return;
        const next = await rpc("bootstrap");
        if (!alive) return;
        if (Number(next.revision) !== Number(data?.revision)) {
          if (shouldAdoptRemote({
            currentRevision: data?.revision,
            nextRevision: next.revision,
            dirty: dirtyRef.current
          })) {
            adoptState(next);
          } else if (dirtyRef.current) {
            setStale(true);
          }
        }
      } catch {
      } finally {
        inFlight = false;
      }
    };
    const timer = setInterval(tick, SYNC_POLL_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [data?.revision]);
  useEffect(() => {
    const id = data?.activeDocument?.id;
    if (!id) {
      setQa(null);
      return;
    }
    let alive = true;
    rpc("getQaReport", { documentId: id }).then((report2) => {
      if (alive) setQa(report2);
    }).catch(() => {
      if (alive) setQa(null);
    });
    return () => {
      alive = false;
    };
  }, [data?.activeDocument?.id, data?.revision]);
  useEffect(() => {
    reviewRunRef.current += 1;
    reviewCancelRef.current = true;
    setReview(null);
  }, [data?.activeDocument?.id]);
  useEffect(() => {
    let alive = true;
    rpc("listMtRoutes").then((routes) => {
      if (alive) setMtRoutes(routes || { providers: [], fallback: true, message: "" });
    }).catch(() => {
      if (alive) setMtRoutes({ providers: [], fallback: true, message: "" });
    });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (!toast) return void 0;
    const timer = setTimeout(() => setToast(null), toast.duration || 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    setRailQuery("");
    setTmQuery("");
    setTmResults(null);
    setTmError("");
    setConcordance(null);
    setConcordanceQuery("");
    setReplacePreview(null);
    setReplaceUndo(null);
    setNotes(null);
  }, [doc?.id]);
  useEffect(() => {
    const query = tmQuery.trim();
    if (!query) {
      setTmResults(null);
      setTmError("");
      return void 0;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      rpc("lookupTM", {
        query,
        sourceLang: doc?.sourceLang,
        targetLang: doc?.targetLang,
        threshold: settings.fuzzyThreshold,
        limit: settings.tmLimit
      }).then((result) => {
        if (!cancelled) {
          setTmResults(result);
          setTmError("");
        }
      }).catch((error) => {
        if (!cancelled) setTmError(describeError(error, t));
      });
    }, 260);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    tmQuery,
    tmRefresh,
    doc?.id,
    doc?.sourceLang,
    doc?.targetLang,
    settings.fuzzyThreshold,
    settings.tmLimit
  ]);
  const saveDraft = async (silent = true) => {
    if (!doc || !dirtyRef.current) return true;
    try {
      const recoveredUid = doc.segments?.[selected]?.uid;
      const result = await rpc("saveDraft", { documentId: doc.id, index: selected, target: draft });
      if (recoveredUid) void rpc("clearDraftRecovery", { documentId: doc.id, uid: recoveredUid }).catch(() => {
      });
      if (result.state) adoptState(result.state);
      setDirty(false);
      if (!silent) notify(t("toast.draftSaved"));
      return true;
    } catch (error) {
      report(error);
      return false;
    }
  };
  useEffect(() => {
    if (!doc?.id || !dirty) return void 0;
    const documentId = doc.id;
    const uid = doc.segments?.[selected]?.uid;
    if (!uid) return void 0;
    const timer = setTimeout(() => {
      void rpc("saveDraftRecovery", { documentId, index: selected, uid, target: draft }).catch(() => {
      });
    }, 1200);
    return () => clearTimeout(timer);
  }, [doc, selected, draft, dirty]);
  const chooseSegment = async (nextIndex) => {
    if (!doc || busy || nextIndex === selected) return;
    setBusy("select");
    try {
      if (dirtyRef.current) {
        const recoveredUid = doc.segments?.[selected]?.uid;
        await rpc("saveDraft", { documentId: doc.id, index: selected, target: draft });
        if (recoveredUid) void rpc("clearDraftRecovery", { documentId: doc.id, uid: recoveredUid }).catch(() => {
        });
        setDirty(false);
      }
      const result = await rpc("selectSegment", { documentId: doc.id, index: nextIndex });
      adoptState(result.state);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const changeDraft = (value) => {
    const history = draftHistoryRef.current;
    if (history.index !== index) {
      history.index = index;
      history.stack = [draft];
      history.cursor = 0;
    }
    if (history.stack[history.cursor] !== value) {
      const now = Date.now();
      if (now - history.lastAt < 650 && history.cursor > 0) {
        history.stack[history.cursor] = value;
      } else {
        history.stack = history.stack.slice(0, history.cursor + 1);
        history.stack.push(value);
        if (history.stack.length > 200) history.stack.shift();
        history.cursor = history.stack.length - 1;
      }
      history.lastAt = now;
    }
    setDraft(value);
    setDirty(true);
  };
  const undoDraft = () => {
    const history = draftHistoryRef.current;
    if (history.cursor <= 0) return;
    history.cursor -= 1;
    history.lastAt = 0;
    const value = history.stack[history.cursor];
    setDraft(value);
    setDirty(value !== (segment?.target || ""));
  };
  const redoDraft = () => {
    const history = draftHistoryRef.current;
    if (history.cursor >= history.stack.length - 1) return;
    history.cursor += 1;
    history.lastAt = 0;
    const value = history.stack[history.cursor];
    setDraft(value);
    setDirty(value !== (segment?.target || ""));
  };
  const doConfirmSegment = async () => {
    if (!doc || busy) return;
    if (!draft.trim()) {
      notify(t("editor.emptyTarget"), "error");
      textareaRef.current?.focus();
      return;
    }
    setBusy("confirm");
    try {
      const recoveredUid = doc.segments?.[selected]?.uid;
      const result = await rpc("confirmSegment", {
        documentId: doc.id,
        index: selected,
        target: draft,
        // 暂存区文档只推进状态，服务端也会再兜一层。
        addToTm: !aiInInbox(),
        targetTmId: data?.mounts?.defaultTmId
      });
      if (recoveredUid) void rpc("clearDraftRecovery", { documentId: doc.id, uid: recoveredUid }).catch(() => {
      });
      adoptState(result.state);
      notify(result.done ? t("editor.done") : t("toast.confirmed"));
    } catch (error) {
      report(error);
      if (error?.code === "PERSISTENCE_FAILED") await refreshStorage();
    } finally {
      setBusy("");
    }
  };
  const confirmSegment = async () => {
    if (!doc || busy) return;
    if (!draft.trim()) {
      notify(t("editor.emptyTarget"), "error");
      textareaRef.current?.focus();
      return;
    }
    if (aiInInbox() && !inboxConfirmSilenced()) {
      openConfirm({
        title: t("editor.inboxNoTmTitle"),
        message: t("editor.inboxNoTmBody"),
        confirmLabel: t("editor.confirmDraft"),
        checkbox: t("editor.inboxNoTmDontAsk"),
        remember: false,
        danger: false,
        action: doConfirmSegment
      });
      return;
    }
    await doConfirmSegment();
  };
  const copySourceToTarget = async (targetIndex) => {
    if (!doc?.id || busy) return false;
    setBusy("copySource");
    try {
      const result = await rpc("copySourceToTarget", {
        documentId: doc.id,
        indexes: [Number(targetIndex ?? index ?? doc.cursor)]
      });
      if (result?.document) await refreshState();
      notify(t("editor.copySourceDone"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const editSource = async (targetIndex, source) => {
    if (!doc?.id || busy) return false;
    const indexToEdit = Number(targetIndex ?? index ?? doc.cursor);
    const next = String(source ?? "").trim();
    if (!next) return false;
    setBusy("editSource");
    try {
      const result = await rpc("editSegmentSource", { documentId: doc.id, index: indexToEdit, source: next });
      if (result?.document) await refreshState();
      if (result?.changed && result.previous) {
        notify(
          t("editor.sourceEdited"),
          "success",
          {
            label: t("editor.undo"),
            onClick: () => {
              void rpc("undoEditSegmentSource", {
                documentId: doc.id,
                index: indexToEdit,
                previous: result.previous
              }).then(() => refreshState()).then(() => notify(t("editor.sourceRestored"))).catch(report);
            }
          },
          6e3
        );
      }
      if (result?.changed && railFilter && railFilter !== "all") {
        const nextStatus = result?.current?.status || segment?.status || "";
        const stillShown = railFilter === nextStatus || railFilter === "translated" || railFilter === "confirmed" || railFilter === "pending";
        if (!stillShown) notify(t("editor.sourceFilterMoved"), "info");
      }
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const adoptSuggestion = async () => {
    if (!doc || busy || !segment?.suggestion) return;
    if (dirtyRef.current) {
      const saved = await saveDraft(true);
      if (!saved) return;
    }
    setBusy("adopt");
    try {
      const result = await rpc("adoptSuggestion", { documentId: doc.id, index: selected });
      adoptState(result.state);
      notify(t("toast.suggestionAdopted"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const moveSegment = async (delta) => {
    if (!doc || busy) return;
    setBusy("move");
    try {
      if (dirtyRef.current) {
        const recoveredUid = doc.segments?.[selected]?.uid;
        await rpc("saveDraft", { documentId: doc.id, index: selected, target: draft });
        if (recoveredUid) void rpc("clearDraftRecovery", { documentId: doc.id, uid: recoveredUid }).catch(() => {
        });
        setDirty(false);
      }
      const result = await rpc("moveSegment", { documentId: doc.id, delta });
      adoptState(result.state);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const openDocument = async (documentId, { force = false } = {}) => {
    if (!documentId) return false;
    const known = (data?.documents || []).some((item) => item.id === documentId) || data?.activeDocument?.id === documentId;
    if (!known) {
      const next = await rpc("bootstrap");
      adoptState(next);
      const stillKnown = (next.documents || []).some((item) => item.id === documentId) || next.activeDocument?.id === documentId;
      if (!stillKnown) {
        notify(t("toast.documentMissing"), "error");
        return false;
      }
    }
    if (documentId === doc?.id) return true;
    if (busy && !force) return false;
    setBusy("open");
    try {
      if (dirtyRef.current) {
        const recoveredUid = doc.segments?.[selected]?.uid;
        await rpc("saveDraft", { documentId: doc.id, index: selected, target: draft });
        if (recoveredUid) void rpc("clearDraftRecovery", { documentId: doc.id, uid: recoveredUid }).catch(() => {
        });
        setDirty(false);
      }
      const result = await rpc("openDocument", { documentId });
      adoptState(result.state);
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const closeDocumentTab = async (documentId) => {
    if (!documentId || busy) return;
    const closing = (data?.documents || []).find((item) => item.id === documentId) || (data?.activeDocument?.id === documentId ? data.activeDocument : null);
    const projectId = closing?.projectId || "";
    setBusy("close");
    let remaining = -1;
    try {
      if (dirtyRef.current) {
        const saved = await saveDraft(true);
        if (!saved) return;
      }
      const result = await rpc("closeDocument", { documentId });
      adoptState(result.state);
      remaining = Array.isArray(result.state?.openDocuments) ? result.state.openDocuments.length : -1;
      notify(t("toast.docClosed"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
    if (remaining === 0) {
      setView("projects");
      void openProjects(projectId || void 0);
    } else if (remaining < 0) {
      void refreshState();
    }
  };
  const askImportDuplicate = (name, projectName = "") => new Promise((resolve) => setModal({ type: "importDuplicate", name, projectName, resolve }));
  const importWithDuplicateConfirm = async (payload, fallbackName) => {
    const first = await rpc("importFile", payload);
    if (!first?.reused) return first;
    const again = await askImportDuplicate(
      first.document?.name || fallbackName,
      first.document?.projectName || ""
    );
    if (!again) return first;
    return await rpc("importFile", { ...payload, force: true });
  };
  const previewImportFiles = (files) => rpc("previewImportFiles", { files });
  const createFromForm = async (form) => {
    if (form.demo) {
      await loadDemo();
      return;
    }
    const targetProject = modal?.projectId || "";
    setBusy("create");
    try {
      const batch = form.mode === "file" ? form.files || (form.file ? [form.file] : []) : [];
      if (batch.length > 1) {
        const createdIds = [];
        const createdPairs = [];
        const done = [];
        const failed = [];
        let cancelled = false;
        importCancelRef.current = false;
        try {
          for (let index2 = 0; index2 < batch.length; index2 += 1) {
            if (importCancelRef.current) {
              cancelled = true;
              break;
            }
            const entry2 = batch[index2];
            const entryName = String(form.names?.[index2] || entry2.name);
            const entryLang = String(form.languages?.[index2] || "") || form.sourceLang;
            setImportProgress({ done: index2, total: batch.length, name: entryName });
            try {
              const payload = await filePayload(entry2);
              const imported = await importWithDuplicateConfirm(
                {
                  ...payload,
                  name: entryName,
                  fileName: entryName,
                  sourceLang: entryLang,
                  targetLang: form.targetLang,
                  projectId: targetProject || void 0
                },
                entryName
              );
              if (imported.state) adoptState(imported.state);
              if (imported.document?.id && !imported.reused) createdIds.push(imported.document.id);
              if (imported.document?.sourceLang && imported.document?.targetLang && !createdPairs.includes(`${imported.document.sourceLang}>${imported.document.targetLang}`)) {
                createdPairs.push(`${imported.document.sourceLang}>${imported.document.targetLang}`);
              }
              done.push(imported.document?.name || entry2.name);
            } catch (error) {
              failed.push({ name: entry2.name, reason: describeError(error, t) });
            }
          }
        } finally {
          setImportProgress(null);
        }
        if (createdIds.length > 1) {
          for (const extraId of createdIds.slice(1)) {
            try {
              await rpc("closeDocument", { documentId: extraId });
            } catch {
            }
          }
        }
        setModal(null);
        if (targetProject) {
          void loadProjectDetail(targetProject, { stale: true }).catch(report);
          void refreshProjectList().catch(report);
        }
        if (cancelled) {
          notify(
            t("toast.importCancelled", { done: done.length, rest: batch.length - done.length }),
            "error"
          );
        } else if (done.length) {
          notify(
            failed.length ? t("toast.importedManyPartial", { done: done.length, failed: failed.length }) : t("toast.importedMany", { count: done.length }),
            failed.length ? "error" : "success"
          );
        }
        if (failed.length) {
          const summary = failed.map((item) => `${item.name}：${item.reason}`).join("；");
          notify(t("toast.importedManyFailed", { names: summary }), "error");
        }
        if (targetProject) {
          if (done.length) setView("projects");
          return;
        }
        if (createdIds.length) {
          setImportBatch({ ids: [...createdIds], at: Date.now() });
          await openProjectPicker({
            documentIds: createdIds,
            languages: createdPairs,
            name: createdIds.length > 1 ? "" : done[0],
            afterBrief: createdIds.length === 1,
            created: [...createdIds]
          });
        }
        return;
      }
      let result;
      if (form.mode === "file" && form.file) {
        const payload = await filePayload(form.file);
        result = await importWithDuplicateConfirm(
          {
            ...payload,
            name: String(form.names?.[0] || form.name).trim() || form.file.name,
            fileName: String(form.names?.[0] || form.file.name),
            sourceLang: form.sourceLang,
            targetLang: form.targetLang,
            csvSourceColumn: form.csvSourceColumn,
            csvTargetColumn: form.csvTargetColumn,
            projectId: targetProject || void 0
          },
          String(form.names?.[0] || form.name).trim() || form.file.name
        );
      } else {
        result = await rpc("createDocument", {
          name: form.name,
          text: form.text,
          sourceLang: form.sourceLang,
          targetLang: form.targetLang,
          projectId: targetProject || void 0
        });
      }
      adoptState(result.state);
      if (result.reused) {
        setModal(null);
        notify(t("toast.docAlreadyOpen"));
        return;
      }
      importNotice(result, t("toast.imported"));
      if (targetProject) {
        setModal(null);
        await loadProjectDetail(targetProject, { stale: true }).catch(report);
        await refreshProjectList().catch(report);
        return;
      }
      if (result.document?.id) {
        setModal(null);
        setImportBatch({ ids: [result.document.id], at: Date.now() });
        await openProjectPicker({
          documentId: result.document.id,
          languages: result.document.sourceLang && result.document.targetLang ? [result.document.sourceLang + ">" + result.document.targetLang] : null,
          name: result.document.name ?? "",
          afterBrief: true,
          created: [result.document.id]
        });
      } else {
        setModal({ type: "ai", mode: "brief" });
      }
    } catch (error) {
      report(error);
    } finally {
      setImportProgress(null);
      setBusy("");
    }
  };
  const loadDemo = async () => {
    setBusy("demo");
    try {
      const result = await rpc("loadDemo");
      adoptState(result.state);
      setModal(null);
      notify(result.reused ? t("toast.docAlreadyOpen") : t("toast.created"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const applyTm = (match) => {
    setDraft(match.target);
    setDirty(true);
    setMt(null);
    caretRef.current = String(match.target || "").length;
    setTimeout(() => {
      const element = textareaRef.current;
      if (!element) return;
      element.focus();
      try {
        element.setSelectionRange(caretRef.current, caretRef.current);
      } catch {
      }
    }, 0);
  };
  const trackCaret = (position) => {
    caretRef.current = Number.isInteger(position) ? Math.max(0, position) : null;
  };
  const applyTerm = (term) => {
    if (term?.forbidden) {
      notify(t("toast.termForbidden"), "error");
      return;
    }
    const value = String(term?.target ?? "");
    if (!value) return;
    const current = String(draft ?? "");
    const at = Number.isInteger(caretRef.current) ? Math.min(Math.max(caretRef.current, 0), current.length) : current.length;
    const { text, cursor } = termInsertion(current, at, value, doc?.targetLang);
    setDraft(text);
    setDirty(true);
    caretRef.current = cursor;
    setTimeout(() => {
      const element = textareaRef.current;
      if (!element) return;
      element.focus();
      try {
        element.setSelectionRange(cursor, cursor);
      } catch {
      }
    }, 0);
  };
  const unconfirmCurrent = async () => {
    if (!doc || busy) return;
    setBusy("unconfirm");
    try {
      if (dirtyRef.current) {
        const saved = await saveDraft(true);
        if (!saved) return;
      }
      const result = await rpc("unconfirmSegment", { documentId: doc.id, index: selected });
      adoptState(result.state);
      notify(t("toast.unconfirmed"));
    } catch (error) {
      if (error?.code === "NOT_CONFIRMED") notify(t("toast.unconfirmed"));
      else report(error);
    } finally {
      setBusy("");
    }
  };
  const toggleLock = async () => {
    if (!doc || busy || !segment) return;
    setBusy("lock");
    try {
      await rpc("setSegmentLocked", {
        documentId: doc.id,
        index: selected,
        locked: !segment.locked
      });
      const next = await rpc("bootstrap");
      adoptState(next, selected);
      notify(t(segment.locked ? "toast.unlocked" : "toast.locked"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const mergeCurrent = (event) => {
    if (!doc || !segment || busy) return;
    openConfirm({
      title: t("modal.confirm.mergeTitle"),
      message: t("modal.confirm.merge"),
      confirmLabel: t("editor.merge"),
      action: async () => {
        const result = await rpc("mergeSegments", {
          documentId: doc.id,
          index: selected,
          count: 2,
          force: Boolean(event?.shiftKey)
        });
        adoptState(result.state, result.index);
        notify(t("toast.merged"));
      }
    });
  };
  const splitCurrent = (at) => {
    if (!doc || !segment || busy) return;
    openConfirm({
      title: t("modal.confirm.splitTitle"),
      message: t("modal.confirm.split"),
      confirmLabel: t("editor.split"),
      action: async () => {
        const result = await rpc("splitSegment", { documentId: doc.id, index: selected, at });
        adoptState(result.state, result.index);
        notify(t("toast.split"));
      }
    });
  };
  const mergeCue = () => {
    if (!doc || !segment || busy) return;
    openConfirm({
      title: t("modal.confirm.mergeTitle"),
      message: t("modal.confirm.mergeCue"),
      confirmLabel: t("editor.mergeCue"),
      action: async () => {
        const result = await rpc("mergeCues", { documentId: doc.id, index: selected, count: 2 });
        adoptState(result.state, result.index);
        notify(t("toast.cuesMerged"));
      }
    });
  };
  const splitCueAt = (at) => {
    if (!doc || !segment || busy) return;
    openConfirm({
      title: t("modal.confirm.splitTitle"),
      message: t("modal.confirm.splitCue"),
      confirmLabel: t("editor.splitCue"),
      action: async () => {
        const result = await rpc("splitCue", { documentId: doc.id, index: selected, at });
        adoptState(result.state, result.index);
        notify(t("toast.cueSplit"));
      }
    });
  };
  const shiftSubtitles = (offsetMs) => {
    if (!doc || !offsetMs || busy) return;
    openConfirm({
      title: t("modal.confirm.shiftTitle"),
      message: t("modal.confirm.shiftCue"),
      confirmLabel: t("editor.shift"),
      action: async () => {
        const result = await rpc("shiftSubtitles", { documentId: doc.id, offsetMs });
        adoptState(result.state);
        notify(t("toast.subtitlesShifted"));
      }
    });
  };
  const [ai, setAi] = useState({ messages: [], busy: false, error: "", brief: null, mode: "chat" });
  const aiDocRef = useRef("");
  useEffect(() => {
    if (modal?.type !== "ai" || !doc?.id) return void 0;
    let alive = true;
    if (aiDocRef.current !== doc.id) {
      aiDocRef.current = doc.id;
      setAi((current) => ({ messages: [], busy: true, error: "", brief: null, mode: current.mode }));
    } else {
      setAi((current) => ({ ...current, busy: true, error: "" }));
    }
    rpc("aiChatState", { documentId: doc.id }).then((state) => {
      if (!alive) return;
      setAi((current) => ({
        ...current,
        busy: false,
        messages: state.messages || [],
        brief: state.brief || null
      }));
    }).catch((error) => {
      if (!alive) return;
      setAi((current) => ({
        ...current,
        busy: false,
        error: describeError(error, t, t("ai.loadFailed"))
      }));
    });
    return () => {
      alive = false;
    };
  }, [modal?.type, doc?.id]);
  const openAiChat = (mode) => {
    if (!doc) {
      notify(t("ai.noDocument"), "error");
      return;
    }
    const nextMode = mode || "chat";
    setAi((current) => ({ ...current, mode: nextMode, error: "", brief: null }));
    setModal({ type: "ai", mode: nextMode });
  };
  const INBOX_PROJECT_ID = "project_inbox";
  const INBOX_CONFIRM_SILENCE_KEY = "cait.inboxConfirmSilenced";
  const inboxConfirmSilenced = () => {
    try {
      return window.localStorage.getItem(INBOX_CONFIRM_SILENCE_KEY) === "1";
    } catch {
      return false;
    }
  };
  const inboxConfirmSilence = () => {
    try {
      window.localStorage.setItem(INBOX_CONFIRM_SILENCE_KEY, "1");
    } catch {
    }
  };
  const rememberConfirmChoice = (value) => setModal((current) => current ? { ...current, remember: Boolean(value) } : current);
  const aiInInbox = () => Boolean(doc && (!doc.projectId || doc.projectId === INBOX_PROJECT_ID));
  const emptyConsolePreview = () => ({ busy: false, error: "", result: null });
  const loadAiConsole = async (target = {}) => {
    setAiConsole({ loading: true, error: "", data: null, preview: emptyConsolePreview() });
    try {
      const next = await rpc("projectAiState", target);
      setAiConsole({ loading: false, error: "", data: next, preview: emptyConsolePreview() });
      return next;
    } catch (error) {
      setAiConsole({
        loading: false,
        error: describeError(error, t),
        data: null,
        preview: emptyConsolePreview()
      });
      return null;
    }
  };
  const openMoveGate = async () => {
    await refreshProjectList();
    if (!doc) return;
    setPendingAi({ kind: "move" });
    void openProjectRequired("move");
  };
  const openAiConsole = async (projectIdInput, force = false) => {
    const projectId = String(projectIdInput || doc?.projectId || "");
    if (!force && (!projectId || projectId === INBOX_PROJECT_ID)) {
      setPendingAi({ kind: "console", args: { projectId } });
      void openProjectRequired("console");
      return;
    }
    setModal({ type: "aiConsole", scope: "project" });
    await loadAiConsole(projectId ? { projectId } : { documentId: doc?.id });
  };
  const switchAiConsoleScope = (scope) => setModal(
    (current) => current && current.type === "aiConsole" ? { ...current, scope } : current
  );
  const saveAiConsole = async (scope, draft2) => {
    if (!aiConsole.data) return;
    setBusy("ai-console");
    try {
      if (scope === "global") {
        const patch = {
          mt: { ...settings.mt, ...draft2.routes.translate },
          review: { ...settings.review, ...draft2.routes.review },
          chat: draft2.routes.chat,
          features: draft2.features,
          ai: { contexts: draft2.contexts, injection: draft2.injection }
        };
        const result = await rpc("saveSettings", patch);
        replaceRemoteState(result.state);
        notify(t("ai.globalSaved"));
        await loadAiConsole(
          aiConsole.data.projectId ? { projectId: aiConsole.data.projectId } : { documentId: doc?.id }
        );
      } else {
        const sparse = sparseFromDraft(draft2, aiConsole.data.global);
        const next = await rpc("setProjectAi", {
          projectId: aiConsole.data.projectId,
          ai: sparse
        });
        setAiConsole((current) => ({ ...current, data: next }));
        notify(t("ai.consoleSaved"));
      }
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const previewAiConsole = async (task) => {
    if (!doc) {
      setAiConsole((current) => ({
        ...current,
        preview: { busy: false, error: t("ai.noDocument"), result: null }
      }));
      return;
    }
    setAiConsole((current) => ({
      ...current,
      preview: { busy: true, error: "", result: current.preview?.result || null }
    }));
    try {
      const result = await rpc("previewAiContext", { documentId: doc.id, index, task });
      setAiConsole((current) => ({ ...current, preview: { busy: false, error: "", result } }));
    } catch (error) {
      setAiConsole((current) => ({
        ...current,
        preview: { busy: false, error: describeError(error, t), result: null }
      }));
    }
  };
  const runPendingAi = async (pending, projectId) => {
    if (!pending) return;
    if (pending.kind === "revise") await runRevise(true);
    else if (pending.kind === "segmentReview") {
      await runSegmentReview(pending.args?.pasted || "", true);
    } else if (pending.kind === "review") await runReview(pending.args?.target || "page", true);
    else if (pending.kind === "chat") openAiChat(pending.args?.mode || "chat");
    else if (pending.kind === "console") await openAiConsole(projectId, true);
    else if (pending.kind === "preTranslate") await runPreTranslate(true);
    else if (pending.kind === "move") return;
  };
  const confirmMemoryBackfill = async () => {
    const open = modal && modal.type === "memoryBackfill" ? modal : null;
    if (!open) return;
    setModal({ ...open, busy: true });
    try {
      const back = await rpc("backfillProjectMemory", {
        projectId: open.projectId,
        documentId: open.documentId,
        allowGlobal: Boolean(open.allowGlobal)
      });
      if (back && back.needsGlobal && !open.allowGlobal) {
        setModal({ ...open, busy: false, allowGlobal: true, globalTmName: back.globalTmName });
        return;
      }
      setModal(null);
      if (back && back.written > 0) {
        const results = back.results || [];
        notify(t("projects.backfillDone").replace("{count}", String(back.written)), "success", {
          label: t("projects.backfillUndo"),
          onClick: async () => {
            try {
              await rpc("undoProjectMemory", { results });
              notify(t("projects.backfillUndone"), "info");
            } catch (error) {
              report(error);
            }
          }
        });
      }
    } catch (error) {
      setModal({ ...open, busy: false });
      report(error);
    }
  };
  const resolveAiGate = async ({ projectId, newName } = {}) => {
    const pending = pendingAi;
    if (!doc || !pending) {
      setModal(null);
      return;
    }
    setBusy("ai-gate");
    let targetId = String(projectId || "");
    try {
      if (!targetId && String(newName || "").trim()) {
        const created = await rpc("createProject", {
          name: String(newName).trim(),
          sourceLang: doc.sourceLang,
          targetLang: doc.targetLang
        });
        targetId = created.project.id;
      }
      if (!targetId) return;
      const result = await rpc("assignDocumentProject", {
        documentId: doc.id,
        projectId: targetId
      });
      applyDocumentSummary(result.document);
      setProjectsState((current) => ({ ...current ?? {}, list: result.projects }));
      setPendingAi(null);
      setModal(null);
      await runPendingAi(pending, targetId);
      if (pending.kind === "move") {
        setModal({ type: "memoryBackfill", projectId: targetId, documentId: doc.id, busy: false });
        return;
      }
    } catch (error) {
      reportOrPrompt(error);
    } finally {
      setBusy("");
    }
  };
  const openLanguagePair = (target) => {
    const current = target || doc;
    if (!current?.id) return;
    if (current.projectId && current.projectId !== "project_inbox") {
      notify(t("projects.languageLocked"), "error");
      return;
    }
    setModal({ type: "languagePair", documentId: current.id, doc: current });
  };
  const saveDocumentLanguages = async ({ documentId, sourceLang, targetLang }) => {
    setBusy("language-pair");
    try {
      const result = await rpc("setDocumentLanguages", { documentId, sourceLang, targetLang });
      if (result?.document) applyDocumentSummary(result.document);
      setModal(null);
      await refreshState();
      notify(t("projects.languageChanged"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const openRenameDocument = (target) => {
    const id = target?.id || target?.documentId || doc?.id;
    if (!id) return;
    const name = target?.name || doc?.name || "";
    setModal({ type: "renameDoc", docId: id, name, busy: false, error: "" });
  };
  const saveRenameDocument = async (nextName) => {
    if (!modal || modal.type !== "renameDoc") return;
    const target = modal;
    setModal({ ...target, busy: true, error: "" });
    try {
      const result = await rpc("renameDocument", { documentId: target.docId, name: nextName });
      setModal(null);
      notify(t("projects.renameDocDone"));
      if (result?.document) applyDocumentSummary(result.document);
      await refreshState();
      const renamedProject = result?.document?.projectId;
      if (renamedProject && renamedProject !== "project_inbox") {
        await loadProjectDetail(renamedProject, { stale: true });
      }
    } catch (error) {
      setModal({ ...target, busy: false, error: describeError(error, t) });
      report(error);
    }
  };
  const cancelAiGate = () => {
    setPendingAi(null);
    setModal(null);
  };
  const sendAi = async (message, modeOverride) => {
    if (!doc || ai.busy) return;
    const text = String(message || "").trim();
    if (!text) return;
    setAi((current) => ({ ...current, busy: true, error: "" }));
    try {
      const result = await rpc("aiChat", {
        documentId: doc.id,
        // The assistant must see the segment the user is actually on; without
        // this the server falls back to index 0 and answers about segment one.
        index,
        message: text,
        mode: (modeOverride || ai.mode) === "brief" ? "brief" : "chat"
      });
      setAi((current) => ({
        ...current,
        busy: false,
        messages: result.messages || current.messages,
        brief: result.brief || null
      }));
      if (result.state) adoptState(result.state);
    } catch (error) {
      setAi((current) => ({
        ...current,
        busy: false,
        error: describeError(error, t, t("ai.failed"))
      }));
    }
  };
  const saveAiPreset = async (target = "doc") => {
    if (!doc || ai.busy) return;
    setAi((current) => ({ ...current, busy: true, error: "" }));
    try {
      const result = await rpc("aiChat", { documentId: doc.id, mode: "brief" });
      const brief = result.brief || null;
      const messages = result.messages || ai.messages;
      if (!brief) {
        setAi((current) => ({ ...current, busy: false, messages }));
        return;
      }
      if (target === "project") {
        const projectId = doc.projectId || "project_inbox";
        const existing = (await rpc("getProjectBrief", { projectId }))?.brief || null;
        const conflicts = briefConflicts(existing, brief);
        if (conflicts.length) {
          setAi((current) => ({ ...current, busy: false, messages, brief }));
          setModal({ type: "presetConflict", target: "project", projectId, existing, proposed: brief, conflicts, messages });
          return;
        }
        const merged = mergeBriefPatch(existing, brief, "all");
        const saved = await rpc("setProjectBrief", { projectId, brief: merged, source: "ai" });
        if (saved.state) adoptState(saved.state);
        const count = BRIEF_FIELDS.filter((field) => String(merged[field] || "").trim()).length;
        notify(t("ai.mergedProject", { name: doc.projectName || t("projects.inboxTag"), count }));
      } else {
        const existing = (await rpc("getBrief", { documentId: doc.id }))?.brief || null;
        const conflicts = briefConflicts(existing, brief);
        if (conflicts.length) {
          setAi((current) => ({ ...current, busy: false, messages, brief }));
          setModal({ type: "presetConflict", target: "doc", documentId: doc.id, existing, proposed: brief, conflicts, messages });
          return;
        }
        const merged = mergeBriefPatch(existing, brief, "all");
        const saved = await rpc("setBrief", { documentId: doc.id, brief: merged, source: "ai" });
        if (saved.state) adoptState(saved.state);
        const count = BRIEF_FIELDS.filter((field) => String(merged[field] || "").trim()).length;
        notify(t("ai.mergedDoc", { count }));
      }
      setAi((current) => ({ ...current, busy: false, messages, brief }));
    } catch (error) {
      setAi((current) => ({
        ...current,
        busy: false,
        error: describeError(error, t, t("ai.failed"))
      }));
    }
  };
  const resolvePresetConflict = async (mode) => {
    if (modal?.type !== "presetConflict") return;
    const { target, projectId, documentId, existing, proposed, messages } = modal;
    setModal(null);
    if (mode === "cancel") return;
    setAi((current) => ({ ...current, busy: true, error: "" }));
    try {
      const merged = mergeBriefPatch(existing, proposed, mode === "fill" ? "fill" : "all");
      const saved = target === "project" ? await rpc("setProjectBrief", { projectId, brief: merged, source: "ai" }) : await rpc("setBrief", { documentId, brief: merged, source: "ai" });
      if (saved.state) adoptState(saved.state);
      const count = BRIEF_FIELDS.filter((field) => String(merged[field] || "").trim()).length;
      notify(t(target === "project" ? "ai.mergedProject" : "ai.mergedDoc", { name: doc?.projectName || t("projects.inboxTag"), count }));
      setAi((current) => ({ ...current, busy: false, messages, brief: proposed }));
    } catch (error) {
      setAi((current) => ({
        ...current,
        busy: false,
        error: describeError(error, t, t("ai.failed"))
      }));
    }
  };
  const clearAi = async () => {
    if (!doc || ai.busy) return;
    setAi((current) => ({ ...current, busy: true, error: "" }));
    try {
      const result = await rpc("clearAiChat", { documentId: doc.id });
      if (result.state) adoptState(result.state);
      setAi((current) => ({ ...current, busy: false, messages: [], brief: null }));
    } catch (error) {
      setAi((current) => ({
        ...current,
        busy: false,
        error: describeError(error, t, t("ai.failed"))
      }));
    }
  };
  const [termCapture, setTermCapture] = useState({
    mounted: [],
    defaultGlossaryId: "",
    hintSeen: true
  });
  const [termPick, setTermPick] = useState(null);
  const openTermDialog = async (pick) => {
    if (!doc) {
      notify(t("term.noDocument"), "error");
      return;
    }
    setTermPick({ source: pick?.source || "", target: pick?.target || "" });
    setModal({ type: "term" });
    try {
      const state = await rpc("termCaptureState", { documentId: doc.id });
      setTermCapture(state);
    } catch (error) {
      report(error);
    }
  };
  const saveTerm = async ({ source, target, note, glossaryId, remember }) => {
    if (!doc) return;
    setBusy("term");
    try {
      const result = await rpc("addSelectedTerm", {
        documentId: doc.id,
        source,
        target,
        note,
        glossaryId: glossaryId || void 0,
        remember: Boolean(remember)
      });
      if (result.state) adoptState(result.state);
      if (result.termCapture) setTermCapture(result.termCapture);
      setModal(null);
      setTermPick(null);
      notify(t("term.saved"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const setTermDefault = async (glossaryId) => {
    if (!doc || !glossaryId) return;
    try {
      const state = await rpc("setTermCaptureDefault", { documentId: doc.id, glossaryId });
      setTermCapture(state);
      notify(t("term.defaultSaved"));
    } catch (error) {
      report(error);
    }
  };
  const [deliverChecks, setDeliverChecks] = useState(null);
  const [batchState, setBatchState] = useState({ filter: "pending", indexes: [], total: 0, advice: null });
  const [quoteConfig, setQuoteConfig] = useState(null);
  const [quoteData, setQuoteData] = useState(null);
  const [postEdit, setPostEdit] = useState(null);
  const [mtLocalConfig, setMtLocalConfig] = useState(null);
  const openDelivery = async () => {
    if (!doc?.id) {
      notify(t("deliver.noDocument"), "error");
      return;
    }
    setModal({ type: "deliver" });
    try {
      setDeliverChecks(await rpc("deliveryChecks", { documentId: doc.id }));
    } catch (error) {
      report(error);
    }
  };
  const runDelivery = async ({ include, client, batch }) => {
    if (!doc?.id) return;
    setBusy("delivery");
    try {
      await rpc("setDocumentBatch", { documentId: doc.id, client, batch });
      const result = await rpc("exportDelivery", { documentId: doc.id, include });
      downloadFile(result.filename, decodeBase64(result.content), result.mime);
      notify(t("deliver.done", { entries: (result.entries || []).length, skipped: (result.skipped || []).length }));
      setModal(null);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const loadBatch = async (filter) => {
    if (!doc?.id) return;
    try {
      const [selection, advice] = await Promise.all([
        rpc("batchSelection", { documentId: doc.id, filter }),
        rpc("batchAdvice", { documentId: doc.id })
      ]);
      setBatchState({ filter, indexes: selection.indexes || [], total: selection.total || 0, advice });
    } catch (error) {
      report(error);
    }
  };
  const openBatch = async () => {
    if (!doc?.id) {
      notify(t("batch.noDocument"), "error");
      return;
    }
    setModal({ type: "batch" });
    await loadBatch("pending");
  };
  const runBatchOp = async ({ action, documentId, indexes }) => {
    if (!documentId || !indexes?.length) return;
    setBusy("batch");
    try {
      let result;
      if (action === "confirm") result = await rpc("batchConfirmSegments", { documentId, indexes, addToTm: true });
      else if (action === "copy") result = await rpc("batchCopySourceToTarget", { documentId, indexes });
      else if (action === "clear") result = await rpc("batchClearTargets", { documentId, indexes });
      else result = await rpc("batchSetLocked", { documentId, indexes, locked: action === "lock" });
      if (result?.state) replaceRemoteState(result.state);
      notify(t("batch.done", { count: indexes.length }));
      await loadBatch(batchState.filter);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const openQuote = async () => {
    if (!doc?.id) {
      notify(t("quote.noDocument"), "error");
      return;
    }
    setModal({ type: "quote" });
    try {
      const [config, quote, stats] = await Promise.all([
        rpc("quoteState"),
        rpc("quoteDocument", { documentId: doc.id }),
        rpc("postEditStats", { documentId: doc.id })
      ]);
      setQuoteConfig(config);
      setQuoteData({ ...quote, client: doc.client || "", batch: doc.batch || "" });
      setPostEdit(stats);
    } catch (error) {
      report(error);
    }
  };
  const saveQuote = async (patch) => {
    if (!doc?.id) return;
    setBusy("quote");
    try {
      const config = await rpc("setQuote", patch);
      setQuoteConfig(config);
      const quote = await rpc("quoteDocument", { documentId: doc.id });
      setQuoteData({ ...quote, client: doc.client || "", batch: doc.batch || "" });
      notify(t("quote.saved"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const openDuplicateCheck = async () => {
    try {
      const result = await rpc("duplicateGroups");
      setModal({ type: "duplicates", groups: result?.groups || [] });
    } catch (error) {
      report(error);
    }
  };
  const openQuoteSettings = async () => {
    setModal({ type: "quoteSettings" });
    try {
      setQuoteConfig(await rpc("quoteState"));
    } catch (error) {
      report(error);
    }
  };
  const saveQuoteSettings = async (patch) => {
    setBusy("quote");
    try {
      setQuoteConfig(await rpc("setQuote", patch));
      notify(t("quote.saved"));
      const projectId = projectsState?.project?.id;
      if (projectId) await loadProjectDetail(projectId, { stale: true });
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const exportQuoteFile = async (format) => {
    if (!doc?.id) return;
    setBusy("quote");
    try {
      const result = await rpc("exportQuote", { documentId: doc.id, format });
      downloadFile(result.filename, result.content, result.mime);
      notify(t("quote.exported"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const saveDocLabels = async ({ client, batch }) => {
    if (!doc?.id) return;
    setBusy("labels");
    try {
      await rpc("setDocumentBatch", { documentId: doc.id, client, batch });
      notify(t("quote.labelsSaved"));
      setQuoteData((current) => current ? { ...current, client, batch } : current);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const testLocalMt = async (patch) => {
    setBusy("mtlocal");
    try {
      await rpc("setMtLocal", patch);
      const result = await rpc("mtLocalTest");
      setMtLocalConfig(await rpc("mtLocalState"));
      return { ok: true, latencyMs: result.latencyMs, model: result.model };
    } catch (error) {
      return { ok: false, message: error?.message || String(error) };
    } finally {
      setBusy("");
    }
  };
  const [presetModal, setPresetModal] = useState(null);
  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || "").split(",").pop() || "");
    reader.onerror = () => reject(reader.error || new Error("read failed"));
    reader.readAsDataURL(file);
  });
  const openDocPreset = () => setPresetModal({ scope: "doc", brief: doc?.brief || null, learn: null });
  const openProjectPresetFor = async (projectIdInput) => {
    const projectId = projectIdInput || doc?.projectId || "project_inbox";
    setPresetModal({ scope: "project", projectId, brief: null, learn: null, loading: true });
    try {
      const result = await rpc("getProjectBrief", { projectId });
      setPresetModal({ scope: "project", projectId, brief: result.brief || null, learn: null });
    } catch (error) {
      setPresetModal(null);
      report(error);
    }
  };
  const openProjectPreset = () => openProjectPresetFor(doc?.projectId);
  const closePreset = () => setPresetModal(null);
  const savePreset = async (scope, brief) => {
    if (!presetModal) return;
    setBusy("preset");
    try {
      const result = scope === "project" ? await rpc("setProjectBrief", { projectId: presetModal.projectId, brief, source: "manual" }) : await rpc("setBrief", { documentId: doc?.id, brief, source: "manual" });
      if (result.state) adoptState(result.state);
      setPresetModal(null);
      notify(t(scope === "project" ? "preset.savedProject" : "preset.savedDoc"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const learnPreset = async (entries, mode = "bilingual") => {
    if (!presetModal) return;
    setPresetModal((prev) => prev ? { ...prev, learn: { ...prev.learn || {}, busy: true, error: "" } } : prev);
    try {
      const payload = [];
      for (const entry2 of entries.slice(0, 6)) {
        payload.push({
          name: entry2.file.name,
          base64: await fileToBase64(entry2.file),
          role: entry2.role === "target" ? "target" : entry2.role === "source" ? "source" : "single"
        });
      }
      const result = await rpc("learnPreset", {
        files: payload,
        mode,
        target: presetModal.scope === "project" ? "project" : "doc",
        documentId: doc?.id,
        projectId: presetModal.projectId || doc?.projectId || "project_inbox",
        learnSources: presetModal.brief?.learnSources || []
      });
      setPresetModal(
        (prev) => prev ? {
          ...prev,
          learn: {
            busy: false,
            error: "",
            fields: result.fields,
            sources: result.sources,
            entry: result.entry,
            quota: result.quota
          }
        } : prev
      );
    } catch (error) {
      const message = describeError(error, t);
      setPresetModal((prev) => prev ? { ...prev, learn: { busy: false, error: message } } : prev);
    }
  };
  const importPresetFile = async (file) => {
    if (!file) return null;
    try {
      const content = await fileToBase64(file);
      const parsed = await rpc("readPresetFile", { fileName: file.name, content });
      return { ...parsed, fileName: file.name };
    } catch (error) {
      report(error);
      return null;
    }
  };
  const exportPresetFile = async (scope, brief) => {
    try {
      const name = scope === "project" ? projectsState?.project?.name || "" : doc?.name || "";
      const result = await rpc("exportPreset", { scope, brief, name });
      if (!result?.content) return;
      downloadFile(result.filename, decodeBase64(result.content), result.mime);
      notify(t("preset.exported"));
    } catch (error) {
      report(error);
    }
  };
  const [projectsState, setProjectsState] = useState(null);
  const [projectPick, setProjectPick] = useState(null);
  const [projectTab, setProjectTab] = useState("projects");
  const [projectDrafts, setProjectDrafts] = useState({});
  const [importProgress, setImportProgress] = useState(null);
  const importCancelRef = useRef(false);
  const [importBatch, setImportBatch] = useState(null);
  const [projectEpoch, setProjectEpoch] = useState(0);
  const [pendingNav, setPendingNav] = useState(null);
  const restoredRef = useRef(false);
  const restoringRef = useRef(false);
  const [includePrefs, setIncludePrefs] = useState(() => {
    try {
      const raw = window.localStorage.getItem("cait.project.include");
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  });
  const rememberInclude = (include) => {
    setIncludePrefs(include);
    try {
      window.localStorage.setItem("cait.project.include", JSON.stringify(include));
    } catch {
    }
  };
  const currentProjectId = () => projectsState?.project?.id ?? "";
  const projectDirty = Boolean(projectsState?.dirty);
  const clearProjectDraft = (projectId) => {
    if (!projectId) return;
    setProjectDrafts((current) => {
      if (!current[projectId]) return current;
      const next = { ...current };
      delete next[projectId];
      return next;
    });
    setProjectsState(
      (current) => current?.project?.id === projectId ? { ...current, dirty: false } : current
    );
  };
  const updateProjectDraft = (draft2, dirty2 = true) => {
    const projectId = currentProjectId();
    if (!projectId) return;
    setProjectDrafts((current) => ({ ...current, [projectId]: draft2 }));
    if (dirty2) {
      setProjectsState(
        (current) => current?.project?.id === projectId ? { ...current, dirty: true } : current
      );
    }
  };
  const guardProjectNav = (nav) => {
    if (!projectDirty) return false;
    setPendingNav(nav);
    return true;
  };
  const requestView = (next) => {
    if (next === view && next !== "projects") return;
    if (next === "projects") {
      if (view === "projects") void refreshProjectList().catch(report);
      else void openProjects();
      return;
    }
    if (guardProjectNav({ kind: "view", view: next })) return;
    setView(next);
  };
  const goBack = () => {
    if (view === "documents") {
      setView("projects");
      return;
    }
    if (view === "home") return;
    if (guardProjectNav({ kind: "home" })) return;
    setView("home");
  };
  const openHome = () => {
    if (view === "home") return;
    if (guardProjectNav({ kind: "home" })) return;
    setView("home");
  };
  const openProjectFromHome = (projectId) => {
    if (guardProjectNav({ kind: "project", projectId })) return;
    setView("projects");
    void openProjects(projectId);
  };
  const openImportFiles = (files, languages = null) => {
    const list = Array.isArray(files) ? files.filter(Boolean) : [];
    if (!list.length) return;
    setModal({ type: "import", projectId: "", initialFiles: list, languages });
  };
  const newDocumentInProject = (projectId, mode = "text") => {
    if (guardProjectNav({ kind: "new", mode, projectId: projectId || "" })) return;
    setModal({ type: mode === "file" ? "import" : "new", projectId: projectId || "" });
  };
  const requestOpenDocument = async (documentId) => {
    if (!documentId) return;
    if (view === "projects" && guardProjectNav({ kind: "doc", documentId })) return;
    const opened = await openDocument(documentId, { force: true });
    if (opened) setView("documents");
  };
  const flattenProjectDetail = (detail2) => ({
    ...detail2.project,
    brief: detail2.brief,
    note: detail2.note ?? detail2.project?.note ?? "",
    resources: detail2.resources,
    time: detail2.time,
    documentRows: Array.isArray(detail2.documents) ? detail2.documents : []
  });
  const applyDocumentSummary = (summary) => {
    if (!summary?.id) return;
    setData((current) => {
      if (!current?.documents) return current;
      const documents = current.documents.map((item) => item.id === summary.id ? summary : item);
      return { ...current, documents };
    });
  };
  const refreshProjectList = async () => {
    const list = await rpc("projectsList");
    setProjectsState((current) => ({ ...current ?? {}, list }));
    return list;
  };
  const openProjectRequired = async (reason) => {
    const target = doc;
    try {
      await refreshProjectList();
    } catch (error) {
      report(error);
    }
    void reason;
    void openProjectPicker({
      documentId: target?.id,
      name: target?.name ?? "",
      languages: target ? [target.sourceLang + ">" + target.targetLang] : null,
      inbox: false,
      pending: pendingAi
    });
  };
  const loadProjectDetail = async (projectId, { stale: stale2 = false } = {}) => {
    const detail2 = await rpc("projectDetail", { projectId });
    setProjectsState((current) => {
      const same = current?.project?.id === projectId;
      return {
        ...current ?? {},
        project: flattenProjectDetail(detail2),
        analysis: same ? current.analysis : null,
        analysisStale: same ? Boolean(current.analysisStale) || stale2 : Boolean(stale2)
      };
    });
    setProjectEpoch((value) => value + 1);
    return detail2;
  };
  const openProjects = async (projectId) => {
    setBusy("projects");
    try {
      const list = await rpc("projectsList");
      setProjectsState((current) => ({ ...current ?? {}, list }));
      const dirtyId = projectDirty ? currentProjectId() : "";
      const target = projectId || dirtyId || currentProjectId() || doc?.projectId;
      if (view !== "projects") setView("projects");
      if (dirtyId && (!projectId || projectId === dirtyId)) return;
      const fallback = list.projects.find((item) => !item.inbox) ?? list.projects[0];
      const pick = target || fallback?.id;
      if (pick) await loadProjectDetail(pick);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  useEffect(() => {
    if (!data || view !== "projects") return;
    if (restoringRef.current) return;
    if (projectsState?.project || projectsState?.list) return;
    void openProjects();
  }, [data?.revision, view]);
  useEffect(() => {
    if (!data || restoredRef.current) return;
    restoredRef.current = true;
    if (settings.startAtHome) return;
    let saved = null;
    try {
      saved = JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      saved = null;
    }
    if (!saved || !saved.view) return;
    restoringRef.current = true;
    const restore = async () => {
      try {
        if (saved.view === "libraries" || saved.view === "align") {
          setView(saved.view);
          return;
        }
        if (saved.view === "documents" && saved.documentId) {
          const opened = await openDocument(saved.documentId, { force: true });
          if (opened) {
            setView("documents");
            return;
          }
        }
        if (saved.view === "projects" || saved.view === "documents") {
          setView("projects");
          await openProjects(saved.projectId || void 0);
          if (saved.tab === "docs") setProjectTab("docs");
        }
      } finally {
        restoringRef.current = false;
      }
    };
    void restore();
  }, [data?.revision]);
  useEffect(() => {
    if (!data || settings.startAtHome) return;
    try {
      window.localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          view,
          projectId: projectsState?.project?.id ?? "",
          tab: projectTab,
          documentId: doc?.id ?? ""
        })
      );
    } catch {
    }
  }, [view, projectTab, projectsState?.project?.id, doc?.id, data?.revision]);
  const resumeLast = () => {
    const openDoc = data?.openDocuments?.[0];
    if (openDoc?.id) {
      setView("documents");
      if (openDoc.id !== doc?.id) void openDocument(openDoc.id);
      return;
    }
    const first = data?.projects?.projects?.find((item) => !item.inbox) ?? data?.projects?.projects?.[0];
    if (first?.id) {
      setView("projects");
      void openProjects(first.id);
    }
  };
  const selectProject = async (projectId) => {
    if (!projectId) return;
    setBusy("projects");
    try {
      await loadProjectDetail(projectId);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const requestProject = (projectId) => {
    if (!projectId) return;
    if (guardProjectNav({ kind: "project", projectId })) return;
    setProjectTab("projects");
    if (view !== "projects") setView("projects");
    void selectProject(projectId);
  };
  const requestProjectTab = (next) => {
    if (next === projectTab) return;
    if (guardProjectNav({ kind: "tab", tab: next })) return;
    setProjectTab(next);
  };
  const createProjectAction = async (name, pair = null) => {
    const payload = name && typeof name === "object" ? name : { name, ...pair || {} };
    setBusy("projects");
    try {
      const result = await rpc("createProject", {
        name: payload.name,
        ...payload.sourceLang && payload.targetLang ? { sourceLang: payload.sourceLang, targetLang: payload.targetLang } : {}
      });
      clearProjectDraft(result.project.id);
      await refreshProjectList();
      await loadProjectDetail(result.project.id);
      notify(t("projects.created"));
      return result.project;
    } catch (error) {
      report(error);
      return null;
    } finally {
      setBusy("");
    }
  };
  const saveProjectSettings = async () => {
    const projectId = currentProjectId();
    if (!projectId) return false;
    const draft2 = projectDrafts[projectId];
    setBusy("project-save");
    try {
      const result = await rpc("updateProject", {
        projectId,
        ...draft2?.settings ?? {}
      });
      if (draft2?.brief) await rpc("setProjectBrief", { projectId, brief: draft2.brief });
      setProjectsState((current) => ({ ...current ?? {}, list: result.projects }));
      clearProjectDraft(projectId);
      await loadProjectDetail(projectId, { stale: true });
      notify(t("projects.settingsSaved"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const reorderDocument = async (documentId, direction) => {
    const projectId = currentProjectId();
    if (!projectId || !documentId) return;
    setBusy("project-save");
    try {
      const result = await rpc("moveProjectDocument", { projectId, documentId, direction });
      if (result?.order) {
        setProjectsState((current) => {
          if (!current?.project) return current;
          const byId = new Map((current.project.documentRows ?? []).map((row) => [row.id, row]));
          const rows = result.order.map((id) => byId.get(id)).filter(Boolean);
          return { ...current, project: { ...current.project, documentRows: rows } };
        });
      }
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const refreshProjectAnalysis = async () => {
    const projectId = currentProjectId();
    if (!projectId) return;
    setBusy("project-analysis");
    try {
      const analysis2 = await rpc("projectAnalysis", { projectId });
      setProjectsState((current) => ({ ...current ?? {}, analysis: analysis2, analysisStale: false }));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const resolvePendingNav = async (choice) => {
    const nav = pendingNav;
    if (!nav) return;
    setPendingNav(null);
    if (choice === "cancel") return;
    if (choice === "save") {
      const ok = await saveProjectSettings();
      if (!ok) return;
    } else {
      const projectId = currentProjectId();
      clearProjectDraft(projectId);
      if (projectId) await loadProjectDetail(projectId);
    }
    if (nav.kind === "view") setView(nav.view);
    else if (nav.kind === "home") setView("home");
    else if (nav.kind === "new")
      setModal({ type: nav.mode === "file" ? "import" : "new", projectId: nav.projectId });
    else if (nav.kind === "tab") setProjectTab(nav.tab);
    else if (nav.kind === "project") {
      setProjectTab("projects");
      setView("projects");
      await selectProject(nav.projectId);
    } else if (nav.kind === "doc") {
      await openDocument(nav.documentId);
      setView("documents");
    }
  };
  const toggleProjectDoc = async (documentId, checked) => {
    const projectId = currentProjectId();
    if (!projectId) return;
    setBusy("projects");
    try {
      const result = await rpc("assignDocumentProject", {
        documentId,
        projectId: checked ? projectId : ""
      });
      applyDocumentSummary(result.document);
      setProjectsState((current) => ({ ...current ?? {}, list: result.projects }));
      await loadProjectDetail(projectId, { stale: true });
    } catch (error) {
      reportOrPrompt(error);
    } finally {
      setBusy("");
    }
  };
  const assignDocToProject = async (documentId, projectId) => {
    setBusy("projects");
    try {
      const result = await rpc("assignDocumentProject", { documentId, projectId });
      applyDocumentSummary(result.document);
      setProjectsState((current) => ({ ...current ?? {}, list: result.projects }));
      notify(t("projects.moved"));
      if (currentProjectId()) await loadProjectDetail(currentProjectId(), { stale: true });
      return true;
    } catch (error) {
      reportOrPrompt(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const startProjectTimerAction = async () => {
    const projectId = currentProjectId();
    if (!projectId) return;
    setBusy("projects");
    try {
      const result = await rpc("startProjectTimer", { projectId });
      setProjectsState((current) => ({
        ...current ?? {},
        list: result.projects,
        project: { ...current.project, running: true, time: result.time }
      }));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const stopProjectTimerAction = async () => {
    const projectId = currentProjectId();
    if (!projectId) return;
    setBusy("projects");
    try {
      const result = await rpc("stopProjectTimer", { projectId });
      setProjectsState((current) => ({
        ...current ?? {},
        list: result.projects,
        project: { ...current.project, running: false, time: result.time },
        analysisStale: true
      }));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const addProjectTime = async (minutes, note) => {
    const projectId = currentProjectId();
    if (!projectId) return false;
    setBusy("projects");
    try {
      const result = await rpc("addTimeEntry", { projectId, minutes, note });
      setProjectsState((current) => ({
        ...current ?? {},
        list: result.projects,
        project: { ...current.project, time: result.time },
        analysisStale: true
      }));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const deleteProjectTime = async (entryId) => {
    const projectId = currentProjectId();
    if (!projectId) return;
    setBusy("projects");
    try {
      const result = await rpc("deleteTimeEntry", { projectId, entryId });
      setProjectsState((current) => ({
        ...current ?? {},
        list: result.projects,
        project: { ...current.project, time: result.time },
        analysisStale: true
      }));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const exportProjectDeliveryAction = async (include) => {
    const projectId = currentProjectId();
    if (!projectId) return;
    rememberInclude(include);
    setBusy("project-export");
    try {
      const result = await rpc("exportProjectDelivery", { projectId, include });
      downloadFile(result.filename, decodeBase64(result.content), result.mime);
      notify(
        t("projects.exported", {
          entries: (result.entries || []).length,
          skipped: (result.skipped || []).length
        })
      );
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const downloadProjectReport = async (projectId, format = "html") => {
    const target = projectId || currentProjectId();
    if (!target) return;
    setBusy("project-report");
    try {
      const result = await rpc("projectReport", { projectId: target, format });
      downloadFile(result.filename, result.content, result.mime);
      notify(t("projects.reportReady"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const downloadDocumentReport = async (documentId, format = "html") => {
    setBusy("report");
    try {
      const result = await rpc("documentReport", { documentId, format });
      downloadFile(result.filename, result.content, result.mime);
      notify(t("projects.reportReady"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const exportDocumentAs = async (documentId, format) => {
    if (!documentId || !format) return;
    setBusy("export");
    try {
      const result = await rpc("exportDocument", { documentId, format });
      const content = result.encoding === "base64" ? decodeBase64(result.content) : result.content;
      downloadFile(result.filename, content, result.mime);
      notify(t("toast.exported"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const quoteDocumentsAction = async (documentIds) => {
    const ids = (Array.isArray(documentIds) ? documentIds : []).filter(Boolean);
    if (!ids.length) return null;
    return rpc("quoteDocuments", { documentIds: ids });
  };
  const downloadQuoteText = (filename, content, mime) => {
    downloadFile(filename, content, mime);
  };
  const finalizeDocument = async ({ documentId, format, bilingualFormat, client, batch }) => {
    if (!documentId || !format) return;
    setBusy("finalize");
    try {
      await rpc("setDocumentBatch", {
        documentId,
        client: String(client ?? "").trim(),
        batch: String(batch ?? "").trim()
      });
      const formats = bilingualFormat ? [format, bilingualFormat] : [format];
      const result = await rpc("exportBundle", { documentId, formats });
      const content = result.encoding === "base64" ? decodeBase64(result.content) : result.content;
      downloadFile(result.filename, content, result.mime);
      notify(t("toast.exported"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const deleteDocumentAction = async (document2, mode = "permanent", projectIdHint = "") => {
    const documentId = document2?.id || document2?.documentId || document2;
    if (!documentId) return;
    setBusy("doc-delete");
    try {
      if (mode === "inbox") {
        await rpc("assignDocumentProject", { documentId, projectId: "project_inbox" });
      } else {
        await rpc("deleteDocument", { documentId });
      }
      const next = await rpc("bootstrap");
      adoptState(next);
      if (mode === "inbox") {
        const moved = (next.documents || []).find((item) => item.id === documentId);
        const landed = (moved?.projectId || "project_inbox") === "project_inbox";
        if (!landed) {
          notify(t("projects.moveToInboxFailed"), "error");
          return;
        }
        notify(t("projects.movedToInbox"));
      } else {
        const stillThere = (next.documents || []).some((item) => item.id === documentId) || next.activeDocument?.id === documentId;
        if (stillThere) {
          notify(t("projects.docDeleteFailed"), "error");
          return;
        }
        notify(t("projects.docDeleted"));
      }
      await refreshProjectList().catch(report);
      const projectId = document2?.projectId || projectIdHint;
      if (projectId) await loadProjectDetail(projectId, { stale: true });
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const deleteDocumentsAction = async (documentIds, projectIdHint = "") => {
    const ids = (Array.isArray(documentIds) ? documentIds : []).filter(Boolean);
    if (!ids.length) return;
    setBusy("doc-batch");
    try {
      const result = await rpc("deleteDocuments", { documentIds: ids });
      const next = await rpc("bootstrap");
      adoptState(next);
      const gone = new Set(result?.deleted ?? []);
      const stillThere = ids.filter((id) => !gone.has(id));
      if (stillThere.length) {
        notify(t("projects.batchDeletePartial", { done: gone.size, rest: stillThere.length }), "error");
      } else {
        notify(t("projects.batchDeleted", { count: gone.size }));
      }
      await refreshProjectList().catch(report);
      if (projectIdHint) await loadProjectDetail(projectIdHint, { stale: true }).catch(report);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const discardCreatedImport = async (documentIds) => {
    const ids = (Array.isArray(documentIds) ? documentIds : []).filter(Boolean);
    if (!ids.length) return;
    const current = await rpc("bootstrap").catch(() => null);
    const fresh = new Map((current?.documents || []).map((item) => [item.id, item]));
    const removable = ids.filter((id) => {
      const item = fresh.get(id);
      return item && (!item.projectId || item.projectId === "project_inbox") && !item.translated;
    });
    if (!removable.length) return;
    setBusy("doc-batch");
    try {
      const result = await rpc("deleteDocuments", { documentIds: removable });
      const next = await rpc("bootstrap");
      adoptState(next);
      notify(t("toast.importUndone", { count: result?.count ?? removable.length }));
      await refreshProjectList().catch(report);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
      setImportBatch(null);
    }
  };
  const undoImport = async () => {
    const ids = importBatch?.ids ?? [];
    if (!ids.length) return;
    setBusy("import-undo");
    try {
      const current = await rpc("bootstrap");
      const pending = ids.filter((id) => {
        const item = (current.documents || []).find((entry2) => entry2.id === id);
        return item && (!item.projectId || item.projectId === "project_inbox");
      });
      let removed = 0;
      let kept = 0;
      if (pending.length) {
        const result = await rpc("deleteDocuments", { documentIds: pending, skipTranslated: true });
        removed = (result?.deleted || []).length;
        kept = (result?.skipped || []).length;
      }
      const next = await rpc("bootstrap");
      adoptState(next);
      setImportBatch(null);
      if (removed) notify(t("toast.importUndone", { count: removed }));
      else if (!kept) notify(t("toast.importUndoNothing"), "error");
      if (kept) notify(t("toast.importUndoKept", { count: kept }), "error");
      await refreshProjectList().catch(report);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const exportDocumentsBundleAction = async (request) => {
    const payload = request && typeof request === "object" ? request : { documentIds: request };
    setBusy("export");
    try {
      const result = await rpc("exportDocumentsBundle", payload);
      const content = result.encoding === "base64" ? decodeBase64(result.content) : result.content;
      downloadFile(result.filename, content, result.mime);
      notify(t("toast.exported"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const reportDocumentsAction = async (documentIds, format = "html") => {
    const ids = (Array.isArray(documentIds) ? documentIds : []).filter(Boolean);
    if (!ids.length) return;
    setBusy("export");
    try {
      const result = await rpc("reportDocuments", { documentIds: ids, format });
      const content = result.encoding === "base64" ? decodeBase64(result.content) : result.content;
      downloadFile(result.filename, content, result.mime);
      notify(t("toast.exported"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const deleteProjectAction = async () => {
    const projectId = currentProjectId();
    if (!projectId) return;
    setBusy("project-delete");
    try {
      const result = await rpc("deleteProject", { projectId, confirm: true });
      clearProjectDraft(projectId);
      notify(t("projects.deleted", { released: (result.released || []).length }));
      const list = result.projects ?? await rpc("projectsList");
      setProjectsState({ list, project: null, analysis: null, analysisStale: false });
      const fallback = list.projects[0];
      if (fallback) await loadProjectDetail(fallback.id);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const cancelImport = () => {
    importCancelRef.current = true;
    setImportProgress((current) => current ? { ...current, cancelling: true } : current);
  };
  const openProjectPicker = async ({
    documentId,
    documentIds,
    name,
    afterBrief = false,
    languages = null,
    inbox = true,
    pending = null,
    created = null
  }) => {
    try {
      const list = await rpc("projectsList");
      const languageIds = [...documentIds || [], ...documentId ? [documentId] : []];
      const docById = new Map((data?.documents || []).map((item) => [item.id, item]));
      const pairs = languages?.length ? languages : [
        ...new Set(
          languageIds.map((id) => docById.get(id)).filter(Boolean).map((item) => item.sourceLang + ">" + item.targetLang)
        )
      ];
      setProjectPick({
        documentId,
        documentIds: documentIds || [],
        languages: pairs,
        name,
        afterBrief,
        inbox,
        pending,
        created: Array.isArray(created) ? created.filter(Boolean) : [],
        projects: list.projects,
        newName: ""
      });
    } catch (error) {
      report(error);
    }
  };
  const closeProjectPicker = () => {
    setPendingAi(null);
    setProjectPick(null);
  };
  const pickProject = async ({ projectId, newName }) => {
    if (!projectPick) return;
    const pending = { ...projectPick };
    let targetId = "";
    let assigned = false;
    setBusy("projects");
    try {
      targetId = String(projectId ?? "");
      if (!targetId && String(newName ?? "").trim()) {
        const ownerId = pending.documentId ?? (pending.documentIds || [])[0];
        const owner = (data.documents || []).find((item) => item.id === ownerId);
        const created = await rpc("createProject", {
          name: String(newName).trim(),
          ...owner ? { sourceLang: owner.sourceLang, targetLang: owner.targetLang } : {}
        });
        targetId = created.project.id;
      }
      const batch = pending.documentIds || [];
      if (batch.length > 1) {
        const result = await rpc("assignProjectDocuments", {
          projectId: targetId,
          documentIds: batch
        });
        for (const summary of result.documents || []) applyDocumentSummary(summary);
        setProjectsState((current) => ({ ...current ?? {}, list: result.projects }));
        setProjectPick(null);
        notify(t("projects.assignedMany", { count: batch.length }));
      } else {
        const result = await rpc("assignDocumentProject", {
          documentId: pending.documentId || batch[0],
          projectId: targetId
        });
        applyDocumentSummary(result.document);
        setProjectsState((current) => ({ ...current ?? {}, list: result.projects }));
        setProjectPick(null);
        notify(t("projects.assigned"));
      }
      assigned = true;
      setImportBatch(null);
      if (pending.pending && pending.pending.kind) {
        const gate = pending.pending;
        setPendingAi(null);
        setModal(null);
        await runPendingAi(gate, targetId);
        if (gate.kind === "move" && doc) {
          setModal({ type: "memoryBackfill", projectId: targetId, documentId: doc.id, busy: false });
        }
        return;
      }
    } catch (error) {
      reportOrPrompt(error);
    } finally {
      setBusy("");
    }
    if (!assigned) return;
    try {
      await refreshProjectList();
    } catch (error) {
      report(error);
    }
    const openId = pending.documentId || (pending.documentIds || [])[0];
    if (!openId) return;
    if (view === "projects" && targetId) await loadProjectDetail(targetId, { stale: true });
    const opened = await openDocument(openId);
    if (!opened) {
      setView("projects");
      void openProjects(targetId || void 0).catch(report);
      return;
    }
    setView("documents");
    if (pending.afterBrief) setModal({ type: "ai", mode: "brief" });
  };
  const saveBrief = async (brief) => {
    if (!doc || busy) return false;
    setBusy("brief");
    try {
      const result = await rpc("setBrief", { documentId: doc.id, brief });
      adoptState(result.state);
      setModal(null);
      notify(t("toast.briefSaved"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const saveResources = async (resources) => {
    if (!doc || busy) return false;
    setBusy("resources");
    try {
      const result = await rpc("setDocumentResources", { documentId: doc.id, ...resources });
      adoptState(result.state);
      setModal(null);
      notify(t("toast.resourcesSaved"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const openAnalysis = async () => {
    if (!doc) return;
    setAnalysis(null);
    setModal({ type: "analysis" });
    setAnalysisBusy(true);
    try {
      setAnalysis(await rpc("analyzeDocument", { documentId: doc.id }));
    } catch (error) {
      report(error);
    } finally {
      setAnalysisBusy(false);
    }
  };
  const openReplace = () => {
    if (!doc) return;
    setReplacePreview(null);
    setModal({ type: "replace" });
  };
  const previewReplace = async (form) => {
    if (!doc || replaceBusy) return;
    setReplaceBusy(true);
    try {
      setReplacePreview(await rpc("replaceInDocument", { documentId: doc.id, ...form }));
    } catch (error) {
      report(error);
    } finally {
      setReplaceBusy(false);
    }
  };
  const applyReplace = async (form) => {
    if (!doc || replaceBusy) return;
    setReplaceBusy(true);
    try {
      const result = await rpc("replaceInDocument", { documentId: doc.id, ...form, apply: true });
      setReplaceUndo(Array.isArray(result.undo) && result.undo.length ? result.undo : null);
      setReplacePreview(null);
      adoptState(result.state, result.undo?.[0]?.index);
      notify(t("toast.replaced", { count: result.applied ?? 0 }));
    } catch (error) {
      report(error);
    } finally {
      setReplaceBusy(false);
    }
  };
  const undoReplace = async () => {
    if (!doc || !replaceUndo || replaceBusy) return;
    setReplaceBusy(true);
    try {
      const result = await rpc("undoReplace", { documentId: doc.id, undo: replaceUndo });
      adoptState(result.state, replaceUndo[0]?.index);
      setReplaceUndo(null);
      setReplacePreview(null);
      notify(t("toast.replaceUndone"));
    } catch (error) {
      report(error);
    } finally {
      setReplaceBusy(false);
    }
  };
  const openNotes = async () => {
    if (!doc) return;
    setNotes(null);
    setNotesBusy(true);
    setModal({ type: "notes" });
    try {
      const result = await rpc("notesForSegment", { documentId: doc.id, index });
      setNotes(result.notes);
    } catch (error) {
      report(error);
    } finally {
      setNotesBusy(false);
    }
  };
  const addNote = async (text) => {
    if (!doc || notesBusy) return;
    setNotesBusy(true);
    try {
      const result = await rpc("addSegmentNote", { documentId: doc.id, index, text });
      setNotes(result.notes);
      adoptState(result.state, index);
      notify(t("toast.noteSaved"));
    } catch (error) {
      report(error);
    } finally {
      setNotesBusy(false);
    }
  };
  const updateNote = async (noteId, text) => {
    if (!doc || notesBusy) return;
    setNotesBusy(true);
    try {
      const result = await rpc("updateSegmentNote", { documentId: doc.id, index, noteId, text });
      setNotes(result.notes);
      adoptState(result.state, index);
      notify(t("toast.noteSaved"));
    } catch (error) {
      report(error);
    } finally {
      setNotesBusy(false);
    }
  };
  const deleteNote = async (noteId) => {
    if (!doc || notesBusy) return;
    setNotesBusy(true);
    try {
      const result = await rpc("deleteSegmentNote", { documentId: doc.id, index, noteId });
      setNotes(result.notes);
      adoptState(result.state, index);
      notify(t("toast.noteDeleted"));
    } catch (error) {
      report(error);
    } finally {
      setNotesBusy(false);
    }
  };
  const refreshQa = async () => {
    if (!doc) return;
    setQa(null);
    try {
      setQa(await rpc("getQaReport", { documentId: doc.id }));
    } catch {
    }
  };
  const jumpQa = (nextIndex) => {
    if (Number.isInteger(nextIndex)) chooseSegment(nextIndex);
  };
  const reviewIndexes = (target) => {
    if (!doc) return [];
    const total = doc.segments.length;
    if (target === "risk") {
      return (qa?.risks || []).filter((item) => item.risk === "high" && Number.isInteger(item.index)).map((item) => item.index);
    }
    const storage = typeof localStorage === "undefined" ? null : localStorage;
    const size = readPageSize(storage);
    const start = Math.floor(Math.min(Math.max(0, selected), Math.max(0, total - 1)) / size) * size;
    const end = Math.min(total, start + size);
    return Array.from({ length: Math.max(0, end - start) }, (_, offset) => start + offset);
  };
  const runReview = async (target = "page", force = false) => {
    if (!doc || reviewBusy) return;
    if (!force && aiInInbox()) {
      setPendingAi({ kind: "review", args: { target } });
      void openProjectRequired("review");
      return;
    }
    const indexes = reviewIndexes(target);
    if (!indexes.length) {
      notify(t(target === "risk" ? "qa.reviewRiskEmpty" : "qa.reviewEmptyRange"), "info");
      return;
    }
    const token = ++reviewRunRef.current;
    reviewCancelRef.current = false;
    setReviewBusy(true);
    setReview({
      target,
      running: true,
      cancelled: false,
      done: 0,
      total: indexes.length
    });
    try {
      for (let offset = 0; offset < indexes.length; offset += REVIEW_BATCH_SIZE) {
        if (reviewCancelRef.current || reviewRunRef.current !== token) break;
        const batch = indexes.slice(offset, offset + REVIEW_BATCH_SIZE);
        const result = await rpc("reviewDocument", { documentId: doc.id, indexes: batch });
        if (reviewRunRef.current !== token) break;
        replaceRemoteState(result.state);
        setReview(
          (prev) => prev ? { ...prev, done: Math.min(prev.total, offset + batch.length) } : prev
        );
      }
    } catch (error) {
      if (reviewRunRef.current === token) report(error);
    } finally {
      if (reviewRunRef.current === token) {
        setReviewBusy(false);
        setReview(
          (prev) => prev ? { ...prev, running: false, cancelled: reviewCancelRef.current } : prev
        );
      }
    }
  };
  const cancelReview = () => {
    reviewCancelRef.current = true;
  };
  const applyReview = (issue) => {
    if (!doc || !issue || !Number.isInteger(issue.index)) return;
    chooseSegment(issue.index);
    if (issue.suggestion) {
      setDraft(issue.suggestion);
      setDirty(true);
    }
  };
  const setReviewIssueState = async (issue, status) => {
    if (!doc || !issue || issue.status === status) return;
    try {
      const result = await rpc("setReviewIssueState", {
        documentId: doc.id,
        index: issue.index,
        status
      });
      replaceRemoteState(result.state);
    } catch (error) {
      report(error);
    }
  };
  const exportReview = async (format) => {
    if (!doc) return;
    try {
      const file = await rpc("exportReview", { documentId: doc.id, format });
      downloadFile(file.filename, file.content, file.mime);
      notify(t("qa.reviewExported", { count: file.count }));
    } catch (error) {
      report(error);
    }
  };
  const clearReview = () => {
    if (!doc || !reviewIssues.length) return;
    openConfirm({
      title: t("qa.reviewClearTitle"),
      message: t("qa.reviewClearMessage", { count: reviewIssues.length }),
      confirmLabel: t("qa.reviewClear"),
      action: async () => {
        try {
          const result = await rpc("clearReview", { documentId: doc.id });
          replaceRemoteState(result.state);
          notify(t("qa.reviewCleared", { count: result.cleared }));
        } catch (error) {
          report(error);
        }
      }
    });
  };
  const applyQaFix = async (item, action) => {
    if (!doc || busy || !item) return;
    const segment2 = doc.segments[item.index];
    if (!segment2) return;
    let target = segment2.target || "";
    if (action === "copy-source") {
      target = segment2.source;
    } else if (action === "clear") {
      target = "";
    } else if (action === "term") {
      const term = String(item.termTarget || "");
      if (!term || target.includes(term)) return;
      const separator = /[A-Za-z0-9]$/.test(target) && /^[A-Za-z0-9]/.test(term) ? " " : "";
      target = `${target}${separator}${term}`;
    } else {
      return;
    }
    setBusy("qa-fix");
    try {
      const result = await rpc("saveDraft", {
        documentId: doc.id,
        index: item.index,
        target
      });
      if (result.state) adoptState(result.state, item.index);
      setQa(await rpc("getQaReport", { documentId: doc.id }));
      notify(t("toast.qaFixed"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const runConcordance = async () => {
    const query = concordanceQuery.trim();
    if (!doc || !query) {
      setConcordance(null);
      return;
    }
    setConcordanceBusy(true);
    try {
      setConcordance(await rpc("concordance", { documentId: doc.id, query, limit: 50 }));
    } catch (error) {
      report(error);
    } finally {
      setConcordanceBusy(false);
    }
  };
  const applyConcordance = (entry2) => {
    if (!entry2?.target) return;
    setDraft(entry2.target);
    setDirty(true);
    setMt(null);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };
  const editTm = async ({ id, target }) => {
    setBusy("tm-edit");
    try {
      const result = await rpc("updateTM", { id, target });
      replaceRemoteState(result.state);
      setTmRefresh((value) => value + 1);
      notify(t("toast.tmUpdated"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const deleteTm = (match) => {
    setModal({
      type: "confirm",
      title: t("modal.confirm.title"),
      message: `${t("modal.confirm.deleteTm")} “${match.source} → ${match.target}”？`,
      confirmLabel: t("panel.delete"),
      action: async () => {
        const result = await rpc("deleteTM", { id: match.id });
        replaceRemoteState(result.state);
        setTmRefresh((value) => value + 1);
        notify(t("toast.tmDeleted"));
      }
    });
  };
  const confirmAllTranslated = () => {
    const active = data?.activeDocument;
    const awaiting = active?.progress?.translated || 0;
    if (!active || !awaiting) return;
    setModal({
      type: "confirm",
      title: t("rail.confirmAll"),
      message: t("rail.confirmAllMessage", { count: awaiting }),
      confirmLabel: t("rail.confirmAll"),
      action: async () => {
        const result = await rpc("confirmSegments", { documentId: active.id, status: "translated" });
        await refreshState();
        setTmRefresh((value) => value + 1);
        notify(t("toast.confirmedMany", { count: result.confirmed.length }));
      }
    });
  };
  const propagateRepeats = () => {
    const active = data?.activeDocument;
    if (!active) return;
    setModal({
      type: "confirm",
      title: t("rail.propagate"),
      message: t("rail.propagateMessage"),
      confirmLabel: t("rail.propagate"),
      action: async () => {
        const result = await rpc("propagateDocument", { documentId: active.id });
        await refreshState();
        notify(t("toast.propagated", { count: result.filled }));
      }
    });
  };
  const clearPretranslated = async () => {
    const active = data?.activeDocument;
    if (!active) return;
    try {
      const preview = await rpc("getClearUnconfirmedPreview", { documentId: active.id });
      const counts = preview?.counts || {};
      const total = counts.total || 0;
      if (!total) {
        notify(t("toast.nothingToClear"), "info");
        return;
      }
      setModal({
        type: "confirm",
        title: t("modal.confirm.clearPretranslatedTitle"),
        message: t("modal.confirm.clearPretranslatedMessage", {
          count: total,
          mt: counts.mt || 0,
          tm: counts.tm || 0,
          auto: counts.auto || 0
        }),
        confirmLabel: t("modal.confirm.clearPretranslatedConfirm", { count: total }),
        action: async () => {
          const result = await rpc("clearUnconfirmedTranslations", {
            documentId: active.id,
            confirm: true
          });
          adoptState(result.state, result.cursor);
          notify(t("toast.pretranslatedCleared", { count: result.cleared }));
        }
      });
    } catch (error) {
      report(error);
    }
  };
  const addTerm = async (form) => {
    setBusy("term");
    try {
      const result = await rpc("addGlossary", {
        ...form,
        sourceLang: doc?.sourceLang || settings.sourceLang,
        glossaryId: data?.mounts?.defaultGlossaryId
      });
      replaceRemoteState(result.state);
      notify(t("toast.termSaved"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const deleteTerm = (term) => {
    setModal({
      type: "confirm",
      title: t("modal.confirm.title"),
      message: `${t("modal.confirm.deleteTerm")} “${term.source} → ${term.target}”？`,
      confirmLabel: t("panel.delete"),
      action: async () => {
        const result = await rpc("deleteGlossary", { id: term.id });
        replaceRemoteState(result.state);
        notify(t("toast.termDeleted"));
      }
    });
  };
  const importTmxFile = (file) => openConfirm({
    title: t("modal.confirm.importTitle"),
    message: t("modal.confirm.importTm"),
    confirmLabel: t("library.import"),
    action: () => runImportTmx(file)
  });
  const runImportTmx = async (file) => {
    setBusy("tm-import");
    try {
      const text = await file.text();
      const result = await rpc("importTmx", {
        text,
        importAs: "tm",
        sourceLang: doc?.sourceLang || settings.sourceLang,
        targetLang: doc?.targetLang || settings.targetLang,
        tmId: data?.mounts?.defaultTmId
      });
      replaceRemoteState(result.state);
      importNotice(result, `${t("toast.tmImported")} · +${result.added} / ~${result.updated}`);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const importGlossaryFile = (file) => openConfirm({
    title: t("modal.confirm.importTitle"),
    message: t("modal.confirm.importGlossary"),
    confirmLabel: t("library.import"),
    action: () => runImportGlossary(file)
  });
  const runImportGlossary = async (file) => {
    setBusy("glossary-import");
    try {
      const text = await file.text();
      const result = await rpc("importGlossary", {
        text,
        glossaryId: data?.mounts?.defaultGlossaryId
      });
      replaceRemoteState(result.state);
      notify(`${t("toast.glossaryImported")} · +${result.added} / ~${result.updated}`);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const exportGlossaryFile = async (format = "tbx") => {
    setBusy("glossary-export");
    try {
      const result = await rpc("exportGlossary", {
        documentId: doc?.id,
        format
      });
      downloadFile(result.filename, result.content, result.mime);
      notify(t("library.exported"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const libraryIoOptions = (kind) => {
    const mountedGlossary = Array.isArray(doc?.glossaryIds) && doc.glossaryIds.length ? doc.glossaryIds : data?.mounts?.glossaryIds || [];
    const mountedTm = Array.isArray(doc?.tmIds) && doc.tmIds.length ? doc.tmIds : data?.mounts?.tmIds || [];
    const isTm = kind === "tm";
    const source = isTm ? data?.libraries?.tm || [] : data?.libraries?.glossary || [];
    const libraries = source.filter((item) => isTm ? mountedTm.includes(item.tmId) : mountedGlossary.includes(item.glossaryId)).map((item) => ({ id: isTm ? item.tmId : item.glossaryId, name: item.name }));
    const preferred = isTm ? data?.mounts?.defaultTmId : data?.mounts?.defaultGlossaryId;
    const mountedIds = isTm ? mountedTm : mountedGlossary;
    const libraryId = preferred && mountedIds.includes(preferred) ? preferred : mountedIds[0] || libraries[0]?.id || "";
    return { libraries, libraryId };
  };
  const exportLibraryTo = async ({ kind, libraryId, format }) => {
    setBusy("library-export");
    try {
      const result = kind === "tm" ? await rpc("exportTM", { tmId: libraryId, format: "tmx" }) : await rpc("exportGlossary", { glossaryId: libraryId, format });
      downloadFile(result.filename, result.content, result.mime);
      notify(t("library.exported"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const importLibraryTo = (args) => openConfirm({
    title: t("modal.confirm.importTitle"),
    message: args?.kind === "glossary" ? t("modal.confirm.importGlossary") : t("modal.confirm.importTm"),
    confirmLabel: t("library.import"),
    action: () => runImportLibraryTo(args)
  });
  const runImportLibraryTo = async ({ kind, libraryId, file }) => {
    if (!file || !libraryId) return false;
    setBusy("library-import");
    try {
      const text = await file.text();
      if (kind === "tm") {
        const result = await rpc("importTmx", {
          text,
          importAs: "tm",
          tmId: libraryId,
          sourceLang: settings.sourceLang,
          targetLang: settings.targetLang
        });
        replaceRemoteState(result.state);
        notify(`${t("toast.tmImported")} · +${result.added} / ~${result.updated}`);
      } else {
        const result = await rpc("importGlossary", { text, glossaryId: libraryId });
        replaceRemoteState(result.state);
        notify(`${t("toast.glossaryImported")} · +${result.added} / ~${result.updated}`);
      }
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const generateMt = async () => {
    if (!doc || !segment || mtBusy) return;
    setMtBusy(true);
    setMtError("");
    try {
      const result = await rpc("mtSuggest", {
        text: segment.source,
        documentId: doc.id,
        index: selected,
        sourceLang: doc.sourceLang,
        targetLang: doc.targetLang
      });
      setMt(result);
      notify(t("toast.mtReady"), "info");
    } catch (error) {
      setMtError(describeError(error, t));
    } finally {
      setMtBusy(false);
    }
  };
  const runSegmentReview = async (pasted = "", force = false) => {
    if (!doc || !segment || segmentReview?.busy) return;
    if (!force && aiInInbox()) {
      setPendingAi({ kind: "segmentReview", args: { pasted } });
      void openProjectRequired("review");
      return;
    }
    const text = String(pasted ?? "").trim() || String(draft ?? "").trim();
    const target = text || String(segment.target ?? "");
    setSegmentReview({ index: selected, busy: true, error: "", verdict: null });
    try {
      const verdict = await rpc("reviewSegment", {
        documentId: doc.id,
        index: selected,
        target: target || void 0
      });
      setSegmentReview({ index: selected, busy: false, error: "", verdict });
    } catch (error) {
      setSegmentReview({ index: selected, busy: false, error: describeError(error, t), verdict: null });
    }
  };
  const applySegmentReview = (text) => {
    const verdict = segmentReview?.verdict;
    if (!doc || !verdict) return;
    const next = String(text ?? verdict.suggestion ?? "").trim();
    if (!next) return;
    if (verdict.index !== selected) void chooseSegment(verdict.index);
    setDraft(next);
    setDirty(true);
    notify(t("panel.reviewApplied"));
  };
  const closeSegmentReview = () => setSegmentReview(null);
  const features = aiPreview?.features ?? settings.features ?? {
    suggestion: true,
    revise: true,
    review: true
  };
  const reviewContext = aiPreview?.reviewContext ?? settings.reviewContext ?? 3;
  const previewAiSettings = (next) => {
    setAiPreview({
      features: { ...features, ...next?.features ?? {} },
      reviewContext: Number.isFinite(next?.reviewContext) ? next.reviewContext : reviewContext
    });
  };
  const cancelAiSettings = () => setAiPreview(null);
  const resetAiSettings = () => {
    setAiPreview({
      features: { suggestion: true, revise: true, review: true },
      reviewContext: 3
    });
  };
  const saveAiSettings = async (next) => {
    setBusy("ai-settings");
    try {
      const patch = {
        features: next?.features ?? features,
        reviewContext: next?.reviewContext ?? reviewContext
      };
      const result = await rpc("saveSettings", patch);
      replaceRemoteState(result.state);
      setAiPreview(null);
      notify(t("toast.settingsSaved"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const setMtMode = async (mode) => {
    setBusy("mt-mode");
    try {
      const next = await rpc("setMtLocal", { enabled: mode === "local" });
      setMtLocalConfig(next);
      notify(t("toast.settingsSaved"));
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const runRevise = async (force = false) => {
    if (!doc || !segment || reviseBusy) return;
    if (!force && aiInInbox()) {
      setPendingAi({ kind: "revise", args: {} });
      void openProjectRequired("revise");
      return;
    }
    setReviseBusy(true);
    setReviseError("");
    try {
      const result = await rpc("reviseSegment", {
        documentId: doc.id,
        index
      });
      if (result?.state) replaceRemoteState(result.state);
      notify(t("panel.reviseReady"), "info");
    } catch (error) {
      setReviseError(describeError(error, t));
    } finally {
      setReviseBusy(false);
    }
  };
  const clearRevise = async () => {
    if (!doc || !segment) return;
    try {
      const result = await rpc("clearRevise", { documentId: doc.id, index });
      if (result?.state) replaceRemoteState(result.state);
    } catch (error) {
      report(error);
    }
  };
  const adoptRevise = () => {
    const text = segment?.revise?.text;
    if (!text) return;
    setDraft(text);
    setDirty(true);
    notify(t("panel.reviseApplied"));
    setTimeout(() => textareaRef.current?.focus(), 0);
  };
  const openSettings = async () => {
    setModal({ type: "settings" });
    try {
      setMtLocalConfig(await rpc("mtLocalState"));
    } catch (error) {
      report(error);
    }
  };
  const saveSettings = async (patch) => {
    setBusy("settings");
    try {
      const { mtLocal, ...settingsPatch } = patch ?? {};
      const result = await rpc("saveSettings", settingsPatch);
      replaceRemoteState(result.state);
      if (mtLocal) {
        const next = await rpc("setMtLocal", mtLocal);
        setMtLocalConfig(next);
      }
      setModal(null);
      notify(t("toast.settingsSaved"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const setMounts = async (patch) => {
    setBusy("mounts");
    try {
      const result = await rpc("setMounts", patch);
      replaceRemoteState(result.state);
      setTmResults(null);
      notify(t("libraries.mountSaved"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const createLibrary = async ({ kind, name }) => {
    setBusy("library");
    try {
      const result = await rpc("createLibrary", { kind, name });
      replaceRemoteState(result.state);
      notify(t("libraries.created"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const renameLibrary = async ({ kind, id, name }) => {
    setBusy("library");
    try {
      const result = await rpc("renameLibrary", { kind, id, name });
      replaceRemoteState(result.state);
      notify(t("libraries.renamed"));
      return true;
    } catch (error) {
      report(error);
      return false;
    } finally {
      setBusy("");
    }
  };
  const deleteLibrary = async ({ kind, id } = {}) => {
    try {
      const result = await rpc("deleteLibrary", { kind, id });
      replaceRemoteState(result.state);
      setTmResults(null);
      notify(t("libraries.deleted"));
      return true;
    } catch (error) {
      report(error);
      return false;
    }
  };
  const exportAs = async (format) => {
    if (!doc) return;
    setBusy("export");
    try {
      const result = await rpc("exportDocument", { format, documentId: doc.id });
      const content = result.encoding === "base64" ? decodeBase64(result.content) : result.content;
      downloadFile(result.filename, content, result.mime);
      notify(t("toast.exported"));
      setModal(null);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const importReview = (file) => {
    if (!doc || !file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      setBusy("review");
      try {
        const result = await rpc("applyXliffReview", {
          documentId: doc.id,
          text: String(reader.result || "")
        });
        adoptState(result.state);
        notify(
          t("toast.reviewApplied", {
            applied: result.applied,
            unmatched: result.unmatched + result.sourceMismatch
          })
        );
        setModal(null);
      } catch (error) {
        report(error);
      } finally {
        setBusy("");
      }
    };
    reader.readAsText(file, "utf-8");
  };
  const openConfirm = (state) => setModal({ type: "confirm", ...state });
  const clearTm = () => openConfirm({
    title: t("modal.confirm.title"),
    message: t("modal.confirm.clearTm"),
    confirmLabel: t("panel.clearTm"),
    action: async () => {
      const result = await rpc("clearTM", { tmIds: data?.mounts?.tmIds || [], confirm: true });
      replaceRemoteState(result.state);
      setTmResults(null);
      notify(t("toast.tmCleared"));
    }
  });
  const clearGlossary = () => openConfirm({
    title: t("modal.confirm.title"),
    message: t("modal.confirm.clearGlossary"),
    confirmLabel: t("panel.clearGlossary"),
    action: async () => {
      const result = await rpc("clearGlossary", {
        glossaryIds: data?.mounts?.glossaryIds || [],
        confirm: true
      });
      replaceRemoteState(result.state);
      notify(t("toast.glossaryCleared"));
    }
  });
  const runConfirm = async () => {
    if (!modal?.action) return;
    if (modal.checkbox && modal.remember) inboxConfirmSilence();
    setBusy("confirm-action");
    try {
      await modal.action();
      setModal(null);
    } catch (error) {
      report(error);
    } finally {
      setBusy("");
    }
  };
  const copy = async (value) => {
    try {
      await copyText(value);
      notify(t("toast.copied"));
    } catch (error) {
      report(error);
    }
  };
  const openIds = new Set((data?.openDocuments || []).map((item) => item.id));
  const closedDocuments = (data?.documents || []).filter((item) => !openIds.has(item.id));
  const qaRisk = (qa?.risks || []).find((item) => item.index === index) || null;
  const deleteClosedDocument = (document2) => openConfirm({
    title: t("doc.deleteTitle"),
    message: t("doc.deleteMessage", { name: document2.name }),
    confirmLabel: t("doc.delete"),
    action: async () => {
      const result = await rpc("deleteDocument", { documentId: document2.id });
      adoptState(result.state);
      notify(t("toast.docDeleted"));
    }
  });
  const clearClosedDocuments = () => openConfirm({
    title: t("doc.cleanTitle"),
    message: t("doc.cleanAllMessage", { count: closedDocuments.length }),
    confirmLabel: t("doc.cleanAll"),
    action: async () => {
      let lastState = null;
      for (const document2 of closedDocuments) {
        const result = await rpc("deleteDocument", { documentId: document2.id });
        lastState = result.state;
      }
      if (lastState) adoptState(lastState);
      notify(t("toast.docsCleared", { count: closedDocuments.length }));
    }
  });
  useEffect(() => {
    const element = rootRef.current;
    if (!element) return void 0;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      const unit = computeCaitUnit({ width: rect.width, height: rect.height });
      if (Math.abs(unit - unitRef.current) < 2e-3) return;
      unitRef.current = unit;
      element.style.setProperty(CAIT_UNIT_VAR, String(unit));
    };
    measure();
    const syncTheme = () => {
      const kind = detectThemeKind(document);
      if (element.getAttribute(CAIT_THEME_ATTR) !== kind)
        element.setAttribute(CAIT_THEME_ATTR, kind);
    };
    syncTheme();
    let themeObserver = null;
    if (typeof MutationObserver !== "undefined" && document.body) {
      themeObserver = new MutationObserver(syncTheme);
      themeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["data-ds-dark-theme", "data-theme", "class"]
      });
    }
    const stopTheme = () => {
      if (themeObserver) themeObserver.disconnect();
    };
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => {
        window.removeEventListener("resize", measure);
        stopTheme();
      };
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
      stopTheme();
    };
  }, []);
  useEffect(() => {
    const onKey = (event) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      const key = event.key.toLowerCase();
      if (key === "k") {
        event.preventDefault();
        setModal((current) => current?.type === "palette" ? null : { type: "palette" });
      } else if (key === "f" && doc && !modal) {
        event.preventDefault();
        openReplace();
      } else if (key === "a" && event.shiftKey && !event.altKey && doc && !modal) {
        event.preventDefault();
        void openAiConsole();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doc?.id, modal]);
  useEffect(() => {
    const onBackKey = (event) => {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft") return;
      if (modal) return;
      event.preventDefault();
      goBack();
    };
    window.addEventListener("keydown", onBackKey);
    return () => window.removeEventListener("keydown", onBackKey);
  }, [view, modal]);
  return {
    data,
    setData,
    loading,
    loadError,
    busy,
    selected,
    draft,
    setDraft,
    dirty,
    setDirty,
    tab,
    setTab,
    railQuery,
    setRailQuery,
    railFilter,
    setRailFilter,
    view,
    setView,
    libSeed,
    openLibrary,
    pre,
    qa,
    review,
    reviewBusy,
    reviewIssues,
    reviewCounts,
    visibleReviewIssues,
    reviewFilter,
    setReviewFilter,
    setReviewIssueState,
    exportReview,
    clearReview,
    analysis,
    analysisBusy,
    replacePreview,
    replaceUndo,
    replaceBusy,
    notes,
    notesBusy,
    concordance,
    concordanceQuery,
    setConcordanceQuery,
    concordanceBusy,
    tmQuery,
    setTmQuery,
    tmResults,
    tmError,
    mt,
    mtError,
    mtBusy,
    segmentReview,
    runSegmentReview,
    applySegmentReview,
    closeSegmentReview,
    reviseBusy,
    reviseError,
    aiPreview,
    features,
    reviewContext,
    previewAiSettings,
    saveAiSettings,
    cancelAiSettings,
    resetAiSettings,
    setMtMode,
    runRevise,
    clearRevise,
    adoptRevise,
    mtRoutes,
    stale,
    toast,
    modal,
    setModal,
    textareaRef,
    rootRef,
    draftHistoryRef,
    doc,
    index,
    segment,
    detail,
    settings,
    t,
    notify,
    report,
    refreshState,
    runPreTranslate,
    cancelPreTranslate,
    saveDraft,
    chooseSegment,
    changeDraft,
    undoDraft,
    redoDraft,
    confirmSegment,
    copySourceToTarget,
    editSource,
    openLanguagePair,
    saveDocumentLanguages,
    rememberConfirmChoice,
    adoptSuggestion,
    moveSegment,
    openDocument,
    closeDocumentTab,
    createFromForm,
    previewImportFiles,
    importProgress,
    importBatch,
    undoImport,
    cancelImport,
    loadDemo,
    applyTm,
    applyTerm,
    trackCaret,
    unconfirmCurrent,
    toggleLock,
    mergeCurrent,
    splitCurrent,
    mergeCue,
    splitCueAt,
    shiftSubtitles,
    saveBrief,
    ai,
    openAiChat,
    aiConsole,
    openAiConsole,
    switchAiConsoleScope,
    saveAiConsole,
    previewAiConsole,
    pendingAi,
    resolveAiGate,
    confirmMemoryBackfill,
    cancelAiGate,
    sendAi,
    saveAiPreset,
    resolvePresetConflict,
    clearAi,
    saveResources,
    openAnalysis,
    openReplace,
    previewReplace,
    applyReplace,
    undoReplace,
    openNotes,
    addNote,
    updateNote,
    deleteNote,
    refreshQa,
    jumpQa,
    runReview,
    cancelReview,
    applyReview,
    applyQaFix,
    runConcordance,
    applyConcordance,
    editTm,
    deleteTm,
    confirmAllTranslated,
    propagateRepeats,
    clearPretranslated,
    addTerm,
    deleteTerm,
    importTmxFile,
    importGlossaryFile,
    exportGlossaryFile,
    libraryIoOptions,
    deliverChecks,
    batchState,
    quoteConfig,
    quoteData,
    postEdit,
    mtLocalConfig,
    openDelivery,
    runDelivery,
    openBatch,
    loadBatch,
    runBatchOp,
    openQuote,
    saveQuote,
    openDuplicateCheck,
    openQuoteSettings,
    saveQuoteSettings,
    exportQuoteFile,
    saveDocLabels,
    testLocalMt,
    presetModal,
    openDocPreset,
    openProjectPreset,
    openProjectPresetFor,
    closePreset,
    savePreset,
    learnPreset,
    importPresetFile,
    exportPresetFile,
    projectsState,
    projectPick,
    projectDrafts,
    projectEpoch,
    openProjects,
    selectProject,
    createProjectAction,
    saveProjectSettings,
    refreshProjectAnalysis,
    requestView,
    requestProject,
    requestProjectTab,
    requestOpenDocument,
    openHome,
    openRenameDocument,
    saveRenameDocument,
    goBack,
    openMoveGate,
    openPrefillConfirm,
    confirmPrefill,
    startPreTranslate,
    openProjectFromHome,
    newDocumentInProject,
    openImportFiles,
    reorderDocument,
    resumeLast,
    projectTab,
    includePrefs,
    rememberInclude,
    updateProjectDraft,
    pendingNav,
    resolvePendingNav,
    toggleProjectDoc,
    assignDocToProject,
    refreshProjectList,
    startProjectTimerAction,
    stopProjectTimerAction,
    addProjectTime,
    deleteProjectTime,
    exportProjectDeliveryAction,
    deleteProjectAction,
    downloadProjectReport,
    downloadDocumentReport,
    exportDocumentAs,
    finalizeDocument,
    deleteDocumentAction,
    deleteDocumentsAction,
    discardCreatedImport,
    exportDocumentsBundleAction,
    reportDocumentsAction,
    quoteDocumentsAction,
    downloadQuoteText,
    openProjectPicker,
    closeProjectPicker,
    pickProject,
    exportLibraryTo,
    importLibraryTo,
    generateMt,
    openSettings,
    saveSettings,
    setMounts,
    createLibrary,
    renameLibrary,
    deleteLibrary,
    exportAs,
    importReview,
    openConfirm,
    clearTm,
    clearGlossary,
    runConfirm,
    copy,
    closedDocuments,
    qaRisk,
    deleteClosedDocument,
    clearClosedDocuments,
    termCapture,
    usage,
    termPick,
    openTermDialog,
    saveTerm,
    setTermDefault
  };
}

// client/components/workbench.js
function Workbench({ i18n, translate }) {
  const {
    data,
    setData,
    loading,
    loadError,
    busy,
    draft,
    setDraft,
    dirty,
    setDirty,
    tab,
    setTab,
    railQuery,
    setRailQuery,
    railFilter,
    setRailFilter,
    view,
    setView,
    libSeed,
    openLibrary,
    pre,
    qa,
    review,
    reviewBusy,
    reviewIssues,
    reviewCounts,
    visibleReviewIssues,
    reviewFilter,
    setReviewFilter,
    analysis,
    analysisBusy,
    replacePreview,
    replaceUndo,
    replaceBusy,
    notes,
    notesBusy,
    concordance,
    concordanceQuery,
    setConcordanceQuery,
    concordanceBusy,
    tmQuery,
    setTmQuery,
    tmResults,
    tmError,
    mt,
    mtError,
    mtBusy,
    segmentReview,
    runSegmentReview,
    applySegmentReview,
    closeSegmentReview,
    reviseBusy,
    reviseError,
    features,
    reviewContext,
    previewAiSettings,
    saveAiSettings,
    cancelAiSettings,
    resetAiSettings,
    setMtMode,
    runRevise,
    clearRevise,
    adoptRevise,
    mtRoutes,
    stale,
    toast,
    modal,
    setModal,
    textareaRef,
    rootRef,
    draftHistoryRef,
    doc,
    index,
    segment,
    detail,
    settings,
    t,
    notify,
    report,
    refreshState,
    runPreTranslate,
    startPreTranslate,
    cancelPreTranslate,
    saveDraft,
    chooseSegment,
    changeDraft,
    undoDraft,
    redoDraft,
    confirmSegment,
    copySourceToTarget,
    editSource,
    openLanguagePair,
    saveDocumentLanguages,
    rememberConfirmChoice,
    adoptSuggestion,
    moveSegment,
    openDocument,
    closeDocumentTab,
    createFromForm,
    previewImportFiles,
    loadDemo,
    applyTm,
    applyTerm,
    trackCaret,
    unconfirmCurrent,
    toggleLock,
    mergeCurrent,
    splitCurrent,
    mergeCue,
    splitCueAt,
    shiftSubtitles,
    saveBrief,
    ai,
    openAiChat,
    aiConsole,
    openAiConsole,
    switchAiConsoleScope,
    saveAiConsole,
    previewAiConsole,
    resolveAiGate,
    confirmMemoryBackfill,
    cancelAiGate,
    sendAi,
    saveAiPreset,
    resolvePresetConflict,
    clearAi,
    saveResources,
    openAnalysis,
    openReplace,
    previewReplace,
    applyReplace,
    undoReplace,
    openNotes,
    addNote,
    updateNote,
    deleteNote,
    refreshQa,
    jumpQa,
    runReview,
    cancelReview,
    applyReview,
    setReviewIssueState,
    exportReview,
    clearReview,
    applyQaFix,
    runConcordance,
    applyConcordance,
    editTm,
    deleteTm,
    confirmAllTranslated,
    propagateRepeats,
    clearPretranslated,
    addTerm,
    deleteTerm,
    importTmxFile,
    importGlossaryFile,
    exportGlossaryFile,
    deliverChecks,
    batchState,
    quoteConfig,
    quoteData,
    postEdit,
    mtLocalConfig,
    openDelivery,
    runDelivery,
    openBatch,
    loadBatch,
    runBatchOp,
    openQuote,
    saveQuote,
    openDuplicateCheck,
    openQuoteSettings,
    saveQuoteSettings,
    exportQuoteFile,
    saveDocLabels,
    testLocalMt,
    presetModal,
    openDocPreset,
    openProjectPreset,
    openProjectPresetFor,
    closePreset,
    savePreset,
    learnPreset,
    importPresetFile,
    exportPresetFile,
    openSettings,
    projectsState,
    projectPick,
    openProjects,
    selectProject,
    createProjectAction,
    saveProjectSettings,
    refreshProjectAnalysis,
    requestView,
    requestProject,
    requestProjectTab,
    requestOpenDocument,
    openHome,
    goBack,
    openMoveGate,
    openRenameDocument,
    openPrefillConfirm,
    confirmPrefill,
    saveRenameDocument,
    openProjectFromHome,
    newDocumentInProject,
    openImportFiles,
    resumeLast,
    projectTab,
    projectDrafts,
    importProgress,
    importBatch,
    undoImport,
    cancelImport,
    projectEpoch,
    includePrefs,
    rememberInclude,
    updateProjectDraft,
    pendingNav,
    resolvePendingNav,
    toggleProjectDoc,
    assignDocToProject,
    refreshProjectList,
    startProjectTimerAction,
    stopProjectTimerAction,
    addProjectTime,
    deleteProjectTime,
    exportProjectDeliveryAction,
    deleteProjectAction,
    downloadProjectReport,
    downloadDocumentReport,
    exportDocumentAs,
    finalizeDocument,
    deleteDocumentAction,
    deleteDocumentsAction,
    discardCreatedImport,
    exportDocumentsBundleAction,
    reportDocumentsAction,
    quoteDocumentsAction,
    downloadQuoteText,
    openProjectPicker,
    closeProjectPicker,
    pickProject,
    reorderDocument,
    libraryIoOptions,
    exportLibraryTo,
    importLibraryTo,
    generateMt,
    saveSettings,
    setMounts,
    createLibrary,
    renameLibrary,
    deleteLibrary,
    exportAs,
    importReview,
    openConfirm,
    clearTm,
    clearGlossary,
    runConfirm,
    copy,
    closedDocuments,
    qaRisk,
    deleteClosedDocument,
    clearClosedDocuments,
    termCapture,
    usage,
    termPick,
    openTermDialog,
    saveTerm
  } = useWorkbenchController({ i18n, translate });
  const [aiQuick, setAiQuick] = useState("");
  const inboxDoc = Boolean(doc && doc.projectId === "project_inbox");
  const [libraryIo, setLibraryIo] = useState(null);
  const ioOptions = libraryIo ? libraryIoOptions(libraryIo.kind) : { libraries: [], libraryId: "" };
  const newDocProjectName = modal?.projectId ? (data?.projects?.projects ?? []).find((item) => item.id === modal.projectId)?.name ?? "" : "";
  const newDocLanguageLock = (() => {
    const project = modal?.projectId ? (data?.projects?.projects ?? []).find((item) => item.id === modal.projectId) ?? (projectsState?.project?.id === modal.projectId ? projectsState.project : null) : null;
    if (!project?.sourceLang || !project?.targetLang) return null;
    return { sourceLang: project.sourceLang, targetLang: project.targetLang };
  })();
  const [bootStuck, setBootStuck] = useState(false);
  useEffect(() => {
    if (!loading) {
      setBootStuck(false);
      return void 0;
    }
    const timer = setTimeout(() => setBootStuck(true), 12e3);
    return () => clearTimeout(timer);
  }, [loading]);
  const [catRail, setCatRail] = useState(() => {
    try {
      return window.localStorage.getItem("cait.catRail") === "1";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem("cait.catRail", catRail ? "1" : "0");
    } catch {
    }
  }, [catRail]);
  if (loading) {
    return h(
      "div",
      { className: "cait-root", ref: rootRef },
      h("style", null, CSS_SCALED),
      bootStuck ? h(
        "div",
        { className: "cait-center" },
        h(
          "div",
          { className: "cait-errorcard" },
          h("p", null, t("load.failed")),
          h("p", { className: "cait-hint" }, t("load.slow")),
          h(
            "button",
            { className: "cait-btn cait-btn-primary", onClick: () => window.location.reload() },
            h(Icon, { name: "refresh", size: 13 }),
            t("common.retry")
          )
        )
      ) : h("div", { className: "cait-center" }, h(Spinner), t("common.loading"))
    );
  }
  if (loadError) {
    return h(
      "div",
      { className: "cait-root", ref: rootRef },
      h("style", null, CSS_SCALED),
      h(
        "div",
        { className: "cait-center" },
        h(
          "div",
          { className: "cait-errorcard" },
          h("p", null, `${t("load.failed")}: ${loadError}`),
          h(
            "button",
            { className: "cait-btn cait-btn-primary", onClick: () => window.location.reload() },
            h(Icon, { name: "refresh", size: 13 }),
            t("common.retry")
          )
        )
      )
    );
  }
  const commands = [
    {
      id: "new",
      title: t("cmd.new"),
      hint: t("cmd.newHint"),
      run: () => setModal({ type: "new" })
    },
    {
      id: "import",
      title: t("cmd.import"),
      hint: "",
      run: () => setModal({ type: "import" })
    },
    {
      id: "export",
      title: t("cmd.export"),
      hint: "",
      docOnly: true,
      run: () => setModal({ type: "export" })
    },
    {
      id: "pretranslate",
      title: t("cmd.pretranslate"),
      hint: "",
      docOnly: true,
      run: () => startPreTranslate()
    },
    {
      id: "replace",
      title: t("cmd.replace"),
      hint: "Ctrl+F",
      docOnly: true,
      run: () => openReplace()
    },
    {
      id: "brief",
      title: t("cmd.brief"),
      hint: "",
      docOnly: true,
      run: () => setModal({ type: "brief" })
    },
    {
      id: "resources",
      title: t("cmd.resources"),
      hint: "",
      docOnly: true,
      run: () => setModal({ type: "resources" })
    },
    {
      id: "analysis",
      title: t("cmd.analysis"),
      hint: "",
      docOnly: true,
      run: () => openAnalysis()
    },
    { id: "notes", title: t("cmd.notes"), hint: "", docOnly: true, run: () => openNotes() },
    {
      id: "review",
      title: t("cmd.review"),
      hint: t("cmd.reviewHint"),
      docOnly: true,
      run: () => {
        setTab("qa");
        runReview("page");
      }
    },
    {
      id: "review-risk",
      title: t("cmd.reviewRisk"),
      hint: t("cmd.reviewRiskHint"),
      docOnly: true,
      run: () => {
        setTab("qa");
        runReview("risk");
      }
    },
    {
      id: "clear-pretranslated",
      title: t("cmd.clearPretranslated"),
      hint: "",
      docOnly: true,
      run: () => clearPretranslated()
    },
    {
      id: "deliver",
      title: t("deliver.open"),
      hint: "",
      docOnly: true,
      run: () => openDelivery()
    },
    { id: "batch", title: t("batch.open"), hint: "", docOnly: true, run: () => openBatch() },
    { id: "quote", title: t("quote.open"), hint: "", docOnly: true, run: () => openQuote() },
    { id: "projects", title: t("projects.title"), hint: "", run: () => requestView("projects") },
    { id: "documents", title: t("cmd.documents"), hint: "", run: () => requestView("documents") },
    { id: "libraries", title: t("cmd.libraries"), hint: "", run: () => requestView("libraries") },
    { id: "align", title: t("cmd.align"), hint: "", run: () => requestView("align") },
    {
      id: "settings",
      title: t("cmd.settings"),
      hint: "",
      run: () => setModal({ type: "settings" })
    }
  ].filter((item) => !item.docOnly || doc);
  const runCommand = (item) => {
    setModal(null);
    setTimeout(() => item.run(), 0);
  };
  return h(
    "div",
    { className: "cait-root", ref: rootRef },
    h("style", null, CSS_SCALED),
    h(Topbar, {
      t,
      doc,
      data,
      usage,
      onUsage: () => setModal({ type: "usage" }),
      busy,
      onNew: () => setModal({ type: "new" }),
      onImport: () => setModal({ type: "import" }),
      onExport: () => setModal({ type: "export" }),
      onSettings: openSettings,
      onOpenAiConsole: () => openAiConsole(),
      onOpenDoc: requestOpenDocument,
      onCloseDoc: closeDocumentTab,
      pre,
      onOpenDelivery: openDelivery,
      onOpenBatch: openBatch,
      onOpenQuote: openQuote,
      onReplace: openReplace,
      view,
      onView: requestView,
      onHome: openHome,
      onBack: goBack,
      canGoBack: view !== "home",
      projectOpen: Boolean(projectsState?.project?.id),
      inboxDoc: doc?.projectId === "project_inbox"
    }),
    h(SaveBanner, { t, storage: data?.storage, stale, onRefresh: refreshState }),
    view === "home" ? h(HomePage, {
      t,
      busy,
      data,
      onPasteCreate: createFromForm,
      onImportFiles: openImportFiles,
      // 1.2.55：导入后文档还没定归属时，这里可以直接撤销整批导入。
      canUndoImport: Boolean(importBatch?.ids?.length),
      onUndoImport: undoImport,
      onDemo: () => createFromForm({ demo: true }),
      onOpenProject: openProjectFromHome,
      onOpenDoc: requestOpenDocument,
      onOpenProjects: () => requestView("projects"),
      onResume: resumeLast
    }) : null,
    view === "projects" ? h(ProjectsPage, {
      t,
      busy,
      saving: busy === "project-save",
      dirty: Boolean(projectsState?.dirty),
      state: projectsState,
      settings,
      documents: data?.documents ?? [],
      libraries: data?.libraries,
      projects: data?.projects?.projects ?? [],
      includePrefs,
      draft: projectsState?.project?.id ? projectDrafts?.[projectsState.project.id] : null,
      epoch: projectEpoch,
      docId: doc?.id,
      tab: projectTab,
      onTab: requestProjectTab,
      onSelect: requestProject,
      onCreate: createProjectAction,
      onDraft: updateProjectDraft,
      onInclude: rememberInclude,
      onSave: saveProjectSettings,
      onToggleDoc: toggleProjectDoc,
      onDelete: deleteProjectAction,
      onStart: startProjectTimerAction,
      onStop: stopProjectTimerAction,
      onAddTime: addProjectTime,
      onDeleteTime: deleteProjectTime,
      onExport: exportProjectDeliveryAction,
      onOpenDoc: requestOpenDocument,
      onRenameDoc: openRenameDocument,
      onNewDoc: (projectId) => newDocumentInProject(projectId, "text"),
      onImportDoc: (projectId) => newDocumentInProject(projectId, "file"),
      onReport: downloadProjectReport,
      onDocReport: downloadDocumentReport,
      onExportDoc: exportDocumentAs,
      onFinalizeDoc: finalizeDocument,
      onDeleteDocument: deleteDocumentAction,
      // 1.2.55：表格的批量操作条。
      onBatchDelete: deleteDocumentsAction,
      onBatchExport: exportDocumentsBundleAction,
      onBatchReport: reportDocumentsAction,
      onBatchMove: openProjectPicker,
      onQuoteDocuments: quoteDocumentsAction,
      onCheckDuplicates: openDuplicateCheck,
      onDownloadQuote: downloadQuoteText,
      onOpenQuoteSettings: openQuoteSettings,
      onMoveDoc: assignDocToProject,
      onReorderDoc: reorderDocument,
      onRefreshAnalysis: refreshProjectAnalysis,
      onEditPreset: openProjectPresetFor,
      onOpenAiConsole: (projectId) => openAiConsole(projectId)
    }) : null,
    view === "libraries" ? h(LibraryPage, {
      t,
      data,
      settings,
      busy,
      notify,
      report,
      seed: libSeed,
      onApplyState: (state) => setData(state),
      onConfirm: openConfirm,
      onCreateLibrary: createLibrary,
      onRenameLibrary: renameLibrary,
      onDeleteLibrary: deleteLibrary,
      onSetMounts: setMounts,
      onOpenIo: (mode, kind) => setLibraryIo({ mode, kind })
    }) : null,
    view === "align" ? h(AlignPage, {
      t,
      data,
      busy,
      notify,
      report,
      onApplyState: (state) => setData(state),
      onConfirm: openConfirm
    }) : null,
    view === "documents" ? h(
      "div",
      { className: `cait-body${doc ? "" : " cait-no-doc"}` },
      doc ? h(SegmentRail, {
        t,
        doc,
        selected: index,
        query: railQuery,
        setQuery: setRailQuery,
        filter: railFilter,
        setFilter: setRailFilter,
        onSelect: chooseSegment,
        onConfirmAll: confirmAllTranslated,
        onPropagate: propagateRepeats,
        onClearPretranslated: clearPretranslated,
        busy,
        qa
      }) : null,
      h(
        "div",
        {
          className: `cait-main${doc ? "" : " cait-main-empty"}${catRail ? " is-cat-rail" : ""}`,
          style: doc ? { gridTemplateRows: "auto minmax(0, 1fr)" } : void 0
        },
        doc ? h(
          "div",
          {
            style: {
              gridColumn: "1 / -1",
              display: "flex",
              gap: 8,
              alignItems: "center",
              padding: "5px 14px",
              borderBottom: "1px solid var(--dsw-alias-border-l1)"
            }
          },
          h("span", { className: "cait-ai-bar-chip" }, t("ai.barLabel")),
          h("input", {
            className: "cait-input",
            style: { flex: 1, minWidth: 0 },
            value: aiQuick,
            placeholder: t("ai.barPlaceholder"),
            onChange: (event) => setAiQuick(event.target.value),
            onKeyDown: (event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              const value = aiQuick.trim();
              setAiQuick("");
              openAiChat("chat");
              if (value) sendAi(value, "chat");
            }
          }),
          h(
            "button",
            {
              className: "cait-btn cait-btn-ghost cait-ai-bar-open",
              onClick: () => openAiChat("chat"),
              title: inboxDoc ? t("ai.inboxLocked") : void 0
            },
            t("ai.barOpen")
          )
        ) : null,
        doc ? h(EditorPane, {
          t,
          doc,
          index,
          segment,
          detail,
          draft,
          setDraft: changeDraft,
          dirty,
          busy,
          canUndo: draftHistoryRef.current.cursor > 0,
          canRedo: draftHistoryRef.current.cursor < draftHistoryRef.current.stack.length - 1,
          onUndo: undoDraft,
          onRedo: redoDraft,
          onConfirm: confirmSegment,
          onCopySource: copySourceToTarget,
          onEditSource: editSource,
          onLanguagePair: openLanguagePair,
          onUnconfirm: unconfirmCurrent,
          onToggleLock: toggleLock,
          onMerge: mergeCurrent,
          onSplit: splitCurrent,
          onMergeCue: mergeCue,
          onSplitCue: splitCueAt,
          onShiftSubtitles: shiftSubtitles,
          onNext: () => moveSegment(1),
          onPrev: () => moveSegment(-1),
          onSave: () => saveDraft(false),
          onAdopt: adoptSuggestion,
          onApplyTerm: applyTerm,
          onDefineTerm: openTermDialog,
          onOpenBrief: openDocPreset,
          onOpenProjectPreset: openProjectPreset,
          onOpenProjectDetail: () => {
            if (!doc?.projectId) return;
            requestProject(doc.projectId);
          },
          onOpenResources: () => setModal({ type: "resources" }),
          onOpenAnalysis: openAnalysis,
          onExport: exportDocumentAs,
          onMoveDoc: openMoveGate,
          onOpenNotes: openNotes,
          noteCount: segment?.notes?.length || 0,
          qaRisk,
          textareaRef,
          onCaret: trackCaret,
          features,
          reviseBusy,
          reviseError,
          onRevise: runRevise,
          onAdoptRevise: adoptRevise,
          onCopy: copy,
          segmentReview,
          onRunReviewSegment: runSegmentReview,
          onApplyReviewSegment: applySegmentReview,
          onCloseReviewSegment: closeSegmentReview
        }) : h(EmptyState, {
          t,
          settings,
          busy,
          onCreate: createFromForm,
          onDemo: loadDemo,
          onBackToProject: () => requestView("projects"),
          onOpenDocs: () => setModal({ type: "recent" })
        }),
        doc ? h(CatPanel, {
          t,
          inboxDoc,
          rail: catRail,
          onToggleRail: () => setCatRail((on) => !on),
          doc,
          data,
          settings,
          mtRoutes,
          tab,
          setTab,
          onOpenAiChat: () => openAiChat("chat"),
          pre,
          onStartPreTranslate: startPreTranslate,
          onCancelPreTranslate: cancelPreTranslate,
          onOpenReplace: openReplace,
          onOpenBatch: openBatch,
          tmQuery,
          setTmQuery,
          tmResults,
          tmError,
          onApplyTm: applyTm,
          onEditTm: editTm,
          onDeleteTm: deleteTm,
          onImportTmx: importTmxFile,
          onClearTm: clearTm,
          onAddTerm: addTerm,
          onDeleteTerm: deleteTerm,
          onApplyTerm: applyTerm,
          onDefineTerm: openTermDialog,
          onImportGlossary: importGlossaryFile,
          onOpenIo: (mode) => setLibraryIo({ mode, kind: "glossary" }),
          onClearGlossary: clearGlossary,
          mt,
          mtError,
          mtBusy,
          onGenerateMt: generateMt,
          segmentReview,
          onReviewSegment: runSegmentReview,
          onApplySegmentReview: applySegmentReview,
          onCloseSegmentReview: closeSegmentReview,
          features,
          reviewContext,
          onPreviewAiSettings: previewAiSettings,
          onSaveAiSettings: saveAiSettings,
          onCancelAiSettings: cancelAiSettings,
          onResetAiSettings: resetAiSettings,
          onMtMode: setMtMode,
          onApplyMt: () => {
            if (mt?.text) {
              setDraft(mt.text);
              setDirty(true);
              setTimeout(() => textareaRef.current?.focus(), 0);
            }
          },
          onCopy: copy,
          onOpenSettings: openSettings,
          onSearchLibrary: openLibrary,
          qa,
          onRefreshQa: refreshQa,
          onJumpQa: jumpQa,
          onFixQa: applyQaFix,
          review,
          reviewBusy,
          reviewIssues,
          reviewCounts,
          visibleReviewIssues,
          reviewFilter,
          onSetReviewFilter: setReviewFilter,
          onReview: runReview,
          onCancelReview: cancelReview,
          onApplyReview: applyReview,
          onReviewState: setReviewIssueState,
          onExportReview: exportReview,
          onClearReview: clearReview,
          concordance,
          concordanceQuery,
          setConcordanceQuery,
          onConcordance: runConcordance,
          onApplyConcordance: applyConcordance,
          busy: busy || (concordanceBusy ? "concordance" : "")
        }) : null
      )
    ) : null,
    modal?.type === "new" ? h(NewDocModal, {
      t,
      settings,
      busy,
      projectName: newDocProjectName,
      languageLock: newDocLanguageLock,
      onPreviewImport: previewImportFiles,
      onClose: () => setModal(null),
      onCreate: createFromForm
    }) : modal?.type === "import" ? h(ImportDocModal, {
      t,
      settings,
      busy,
      projectName: newDocProjectName,
      languageLock: newDocLanguageLock,
      onPreviewImport: previewImportFiles,
      initialFiles: modal?.initialFiles ?? null,
      languages: modal?.languages ?? null,
      progress: importProgress,
      onCancelImport: cancelImport,
      onClose: () => setModal(null),
      onCreate: createFromForm
    }) : null,
    modal?.type === "export" ? h(ExportModal, {
      t,
      busy,
      qa,
      onClose: () => setModal(null),
      onExport: exportAs,
      onImportReview: importReview
    }) : null,
    modal?.type === "brief" ? h(BriefModal, { t, doc, busy, onClose: () => setModal(null), onSave: saveBrief }) : null,
    modal?.type === "ai" ? h(AiChatModal, {
      t,
      doc,
      ai,
      busy,
      mode: modal.mode === "brief" ? "brief" : "chat",
      segment: doc.segments?.[index] || null,
      index,
      total: doc.segments?.length || 0,
      onClose: () => setModal(null),
      onSend: sendAi,
      onSaveDocPreset: () => saveAiPreset("doc"),
      onSaveProjectPreset: () => saveAiPreset("project"),
      onClear: clearAi
    }) : null,
    modal?.type === "term" ? h(TermModal, {
      t,
      doc,
      state: termCapture,
      busy: Boolean(busy),
      initial: termPick,
      onClose: () => setModal(null),
      onSave: saveTerm
    }) : null,
    modal?.type === "resources" ? h(ResourceModal, {
      t,
      doc,
      libraries: data?.libraries,
      mounts: data?.mounts,
      busy,
      onClose: () => setModal(null),
      onSave: saveResources
    }) : null,
    libraryIo ? h(LibraryIoModal, {
      t,
      busy: Boolean(busy),
      mode: libraryIo.mode,
      kind: libraryIo.kind,
      libraries: ioOptions.libraries,
      initialLibraryId: ioOptions.libraryId,
      initialFormat: libraryIo.kind === "tm" ? "tmx" : "tbx",
      formats: libraryIo.kind === "tm" ? ["tmx"] : ["tbx", "csv", "json"],
      onCancel: () => setLibraryIo(null),
      onConfirm: async (payload) => {
        setLibraryIo(null);
        if (libraryIo.mode === "import") {
          await importLibraryTo({ kind: libraryIo.kind, libraryId: payload.libraryId, file: payload.file });
        } else {
          await exportLibraryTo({ kind: libraryIo.kind, libraryId: payload.libraryId, format: payload.format });
        }
      }
    }) : null,
    modal?.type === "deliver" ? h(DeliveryModal, {
      t,
      busy: Boolean(busy),
      checks: deliverChecks,
      labels: { client: doc?.client || "", batch: doc?.batch || "" },
      projectName: doc?.projectName || "",
      onRun: runDelivery,
      onJump: (index2) => chooseSegment(index2),
      onClose: () => setModal(null)
    }) : null,
    modal?.type === "batch" ? h(BatchModal, {
      t,
      busy: Boolean(busy),
      documentId: doc?.id,
      selection: batchState,
      advice: batchState?.advice,
      onSelect: loadBatch,
      onRun: runBatchOp,
      onClose: () => setModal(null)
    }) : null,
    modal?.type === "quote" ? h(QuoteModal, {
      t,
      busy: Boolean(busy),
      state: quoteConfig,
      quote: quoteData,
      postEdit,
      onSave: saveQuote,
      onRefresh: openQuote,
      onExport: exportQuoteFile,
      onLabels: saveDocLabels,
      onClose: () => setModal(null)
    }) : null,
    modal?.type === "quoteSettings" ? h(QuoteSettingsModal, {
      t,
      busy: Boolean(busy),
      state: quoteConfig,
      onSave: saveQuoteSettings,
      onClose: () => setModal(null)
    }) : null,
    modal?.type === "analysis" ? h(AnalysisModal, {
      t,
      doc,
      analysis,
      busy: analysisBusy,
      onClose: () => setModal(null)
    }) : null,
    modal?.type === "replace" ? h(ReplaceModal, {
      t,
      doc,
      busy: replaceBusy,
      preview: replacePreview,
      undoCount: replaceUndo ? replaceUndo.length : 0,
      onPreview: previewReplace,
      onApply: applyReplace,
      onUndo: undoReplace,
      onClose: () => setModal(null)
    }) : null,
    modal?.type === "notes" ? h(NoteModal, {
      t,
      doc,
      index,
      segment,
      notes,
      busy: notesBusy,
      onAdd: addNote,
      onUpdate: updateNote,
      onDelete: deleteNote,
      onClose: () => setModal(null)
    }) : null,
    modal?.type === "palette" ? h(CommandPalette, { t, items: commands, onClose: () => setModal(null), onRun: runCommand }) : null,
    modal?.type === "usage" ? h(UsageModal, { t, onClose: () => setModal(null) }) : null,
    modal?.type === "settings" ? h(SettingsModal, {
      t,
      settings,
      mtRoutes,
      mtLocal: mtLocalConfig,
      busy,
      onClose: () => setModal(null),
      onSave: saveSettings,
      onTestMtLocal: testLocalMt,
      onOpenAiConsole: () => openAiConsole()
    }) : null,
    modal?.type === "recent" ? h(RecentDocsModal, {
      t,
      documents: closedDocuments,
      busy,
      onClose: () => setModal(null),
      onDelete: deleteClosedDocument,
      onClear: clearClosedDocuments
    }) : null,
    modal?.type === "languageMismatch" ? h(LanguageMismatchModal, { t, vars: modal.vars || null, onClose: () => setModal(null) }) : null,
    modal?.type === "duplicates" ? h(DuplicateGroupsModal, {
      t,
      groups: modal.groups || [],
      onClose: () => setModal(null)
    }) : null,
    modal?.type === "importDuplicate" ? h(ImportDuplicateModal, {
      t,
      name: modal.name,
      projectName: modal.projectName || "",
      // 1.2.51：这里必须可点，否则导入 busy 会把确认框锁死。
      busy: false,
      onClose: () => {
        const resolve = modal.resolve;
        setModal(null);
        resolve?.(false);
      },
      onConfirm: () => {
        const resolve = modal.resolve;
        setModal(null);
        resolve?.(true);
      }
    }) : null,
    modal?.type === "languagePair" ? h(LanguagePairModal, {
      t,
      doc: modal.doc,
      busy: Boolean(busy),
      onClose: () => setModal(null),
      onSave: (payload) => saveDocumentLanguages({ ...payload, documentId: modal.documentId })
    }) : null,
    modal?.type === "confirm" ? h(ConfirmModal, {
      t,
      state: modal,
      busy,
      onClose: () => setModal(null),
      onConfirm: runConfirm,
      onRemember: rememberConfirmChoice
    }) : null,
    h(ProjectPicker, {
      t,
      busy,
      pick: projectPick,
      onPick: pickProject,
      onClose: closeProjectPicker,
      onDeleteCreated: discardCreatedImport
    }),
    presetModal ? h(PresetModal, {
      t,
      key: presetModal.loading ? "preset-loading" : "preset-ready",
      busy: busy === "preset",
      scope: presetModal.scope,
      brief: presetModal.brief,
      loading: Boolean(presetModal.loading),
      meta: presetModal.brief,
      learn: presetModal.learn,
      onLearn: learnPreset,
      onImportPreset: importPresetFile,
      onExportPreset: (brief) => exportPresetFile(presetModal.scope, brief),
      onClose: closePreset,
      onSave: (brief) => savePreset(presetModal.scope, brief)
    }) : null,
    modal?.type === "presetConflict" ? h(PresetConflictModal, {
      t,
      conflicts: modal.conflicts,
      busy: ai.busy,
      onClose: () => setModal(null),
      onChoose: resolvePresetConflict
    }) : null,
    modal?.type === "memoryBackfill" ? h(MemoryBackfillModal, {
      key: "memory-backfill",
      t,
      busy: Boolean(modal.busy),
      onClose: () => setModal(null),
      onConfirm: confirmMemoryBackfill,
      allowGlobal: Boolean(modal.allowGlobal),
      globalTmName: modal.globalTmName || ""
    }) : null,
    modal?.type === "aiConsole" ? h(AiConsoleModal, {
      t,
      key: `${modal.scope || "project"}-${aiConsole.data ? "ready" : "loading"}`,
      busy: busy === "ai-console",
      scope: modal.scope || "project",
      data: aiConsole.data,
      settings,
      mtRoutes,
      preview: aiConsole.preview,
      onClose: () => setModal(null),
      onScope: switchAiConsoleScope,
      onSave: saveAiConsole,
      onPreview: previewAiConsole
    }) : null,
    modal?.type === "prefillConfirm" ? h(PrefillConfirmModal, {
      t,
      doc: (data.documents || []).find((item) => item.id === modal.documentId) || data.activeDocument || { id: modal.documentId },
      pending: modal.pending,
      route: modal.route,
      busy: pre.running,
      onClose: () => setModal(null),
      onConfirm: confirmPrefill
    }) : null,
    modal?.type === "renameDoc" ? h(RenameDocModal, {
      t,
      doc: { id: modal.docId, name: modal.name },
      busy: modal.busy,
      onClose: () => setModal(null),
      onSave: saveRenameDocument
    }) : null,
    pendingNav ? h(ProjectUnsaved, { t, onChoose: resolvePendingNav }) : null,
    toast ? h(Toast, { toast }) : null
  );
}

// client/components/error-boundary.js
var React2 = __toESM(require("react"), 1);
var { Component, createElement: createElement2 } = React2;
var CRASH_CSS = `
.cait-crash{display:flex;flex-direction:column;gap:10px;padding:18px;height:100%;overflow:auto;font:12px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:inherit}
.cait-crash-title{margin:0;font-size:14px;font-weight:700;color:#e5534b}
.cait-crash-hint{margin:0;opacity:.75}
.cait-crash-detail{margin:0;padding:10px;max-height:46vh;overflow:auto;font-family:ui-monospace,monospace;font-size:10.5px;white-space:pre-wrap;border:1px solid rgba(128,128,128,.4);border-radius:8px;background:rgba(128,128,128,.1)}
.cait-crash .cait-modal-actions{display:flex;gap:8px;justify-content:flex-end}
.cait-crash .cait-btn{padding:5px 12px;border-radius:6px;border:1px solid rgba(128,128,128,.45);background:transparent;color:inherit;cursor:pointer;font:inherit}
.cait-crash .cait-btn.primary{background:#3b82f6;border-color:#3b82f6;color:#fff}
`;
var ErrorBoundary = class extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, stack: "" };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    const stack = String(error && error.stack || error || "") + String(info?.componentStack || "");
    this.setState({ stack });
    console.error("[@scottzhb-hue/dsh-ai-translation] render failed", error, info);
  }
  render() {
    const { error, stack } = this.state;
    if (!error) return this.props.children;
    const detail = stack || String(error?.message || error || "");
    return createElement2(
      "div",
      { className: "cait-crash" },
      createElement2("style", null, CRASH_CSS),
      createElement2("h2", { className: "cait-crash-title" }, "工作台渲染出错 / Workbench crashed"),
      createElement2(
        "p",
        { className: "cait-crash-hint" },
        "可以先点「重试」；如果反复出现，请复制下面的错误信息反馈。 / Retry first; copy the details below if it keeps happening."
      ),
      createElement2("pre", { className: "cait-crash-detail" }, detail),
      createElement2(
        "div",
        { className: "cait-modal-actions" },
        createElement2(
          "button",
          {
            type: "button",
            className: "cait-btn",
            onClick: () => {
              try {
                void navigator.clipboard?.writeText(detail);
              } catch {
              }
            }
          },
          "复制错误 / Copy"
        ),
        createElement2(
          "button",
          {
            type: "button",
            className: "cait-btn primary",
            onClick: () => this.setState({ error: null, stack: "" })
          },
          "重试 / Retry"
        )
      )
    );
  }
};

// client/index.js
var entry = {
  // `locale` must be declared: Cordis guards service access with the inject
  // list, and reading `ctx.locale` without it throws. The throw used to be
  // swallowed by the try/catch below, leaving the DSH-bound translator null
  // and every 'auto' UI stuck on the English fallback.
  inject: ["slots", "locale"],
  // Exposed for the Node-side pure-logic test; the Host/Client runtime
  // ignores this field.
  __test: {
    isMountToggleDisabled,
    computeNextMountIds,
    shouldAdoptRemote,
    computeCaitUnit,
    scaleCssLengths,
    caitUiBase: CAIT_UI_BASE,
    caitUiMaxUnit: CAIT_UI_MAX_UNIT,
    caitUiDamping: CAIT_UI_DAMPING,
    caitThemeAttr: CAIT_THEME_ATTR,
    detectThemeKind,
    normalizePageSize,
    readPageSize,
    writePageSize,
    pageCount,
    clampPage,
    pageBounds,
    segmentNumberToIndex,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
    pageSizeDefault: PAGE_SIZE_DEFAULT,
    pageSizeStorageKey: PAGE_SIZE_STORAGE_KEY,
    defaultFuzzyThreshold: DEFAULT_FUZZY_THRESHOLD,
    fuzzyPercent,
    cssScaled: CSS_SCALED,
    syncPollMs: SYNC_POLL_MS,
    makeTranslator,
    resolveUiLang,
    uiLangCodes: UI_LANG_CODES
  },
  apply(ctx) {
    let dshTranslate = null;
    let dshActive = "";
    const localeListeners = /* @__PURE__ */ new Set();
    const readActiveLocale = () => {
      try {
        const snapshot = ctx.locale?.getSnapshot?.();
        dshActive = typeof snapshot?.active === "string" ? snapshot.active : "";
      } catch {
        dshActive = "";
      }
      return dshActive;
    };
    readActiveLocale();
    let stopLocale = null;
    try {
      if (ctx.locale?.register) {
        ctx.locale.register("@scottzhb-hue/dsh-ai-translation", "zh", ZH);
        ctx.locale.register("@scottzhb-hue/dsh-ai-translation", "en", EN);
        ctx.locale.register("@scottzhb-hue/dsh-ai-translation", "ja", JA);
      }
      if (ctx.locale?.bind) dshTranslate = ctx.locale.bind("@scottzhb-hue/dsh-ai-translation");
      if (ctx.locale?.subscribe) {
        stopLocale = ctx.locale.subscribe(() => {
          readActiveLocale();
          localeListeners.forEach((listener) => listener());
        });
      }
    } catch (error) {
      console.warn("[@scottzhb-hue/dsh-ai-translation] locale registration failed", error);
    }
    if (stopLocale) ctx.effect(() => stopLocale);
    let preference = "auto";
    const resolve = (value) => resolveUiLang(value, dshActive);
    const translate = (value, key, vars) => makeTranslator(resolve(value) || "auto", dshTranslate)(key, vars);
    const i18n = {
      get preference() {
        return preference;
      },
      get activeLocale() {
        return dshActive;
      },
      resolve,
      subscribe(listener) {
        if (typeof listener !== "function") return () => {
        };
        localeListeners.add(listener);
        return () => localeListeners.delete(listener);
      },
      set(value) {
        preference = UI_LANG_CODES.includes(String(value)) ? String(value) : "auto";
      },
      translate,
      t: (key, vars) => translate(preference, key, vars)
    };
    ctx.slots.inject(
      "sidebar.panellist",
      () => ctx.slots.register(
        {
          name: "sidebar.panellist",
          id: "@scottzhb-hue/dsh-ai-translation",
          order: 25,
          label: () => i18n.t("app.title")
        },
        CaitSidebarIcon
      )
    );
    ctx.slots.inject(
      "main",
      () => ctx.slots.register(
        {
          name: "main",
          key: "@scottzhb-hue/dsh-ai-translation"
        },
        // 工作台整体包在错误边界里：任何渲染异常都会显示可复制的错误文本，
        // 而不是让宿主静默吞掉、表现为“点了没反应/整块空白”。
        () => h(ErrorBoundary, null, h(Workbench, { i18n, translate }))
      )
    );
  }
};
var index_default = entry;
    })(module, exports, require)
    return module.exports.default || module.exports
  },
})
