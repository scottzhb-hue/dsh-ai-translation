import { CatError } from './errors.js'
import { now } from './text-utils.js'
import { INBOX_PROJECT_ID } from './projects.js'
import {
  aiFromSettings,
  effectiveAi,
  normalizeProjectAi,
} from './ai-config.js'
import { buildRevisePrompt } from './revise.js'
import { buildReviewPrompt } from './review.js'
import { buildChatContext } from './ai-chat.js'

function inboxError() {
  return new CatError(
    'PROJECT_REQUIRED',
    '这篇文档还在「未分类」里，而 AI 设置按项目保存。请先把它移到一个项目，再继续。',
    409,
  )
}

/**
 * The AI console: one dialog that edits a project's sparse AI overrides, plus the
 * read-only preview that shows exactly what the next call will send.
 *
 * Only this module writes project.ai. Reads anywhere else go through
 * effectiveAiFor(), which is what keeps 项目 > 全局 merge in one place.
 */
export const aiConsoleMethods = {
  effectiveAiFor(target = null) {
    const project = this.aiProjectFor(target)
    return effectiveAi(aiFromSettings(this.settings), project?.ai ?? null)
  },

  aiProjectFor(target) {
    if (!target || typeof target !== 'object') return null
    if (Array.isArray(target.segments)) return this.projectForDocument(target)
    return this.projects.get(String(target.id ?? '')) ?? null
  },

  requireAiProject({ projectId, documentId } = {}) {
    if (documentId) {
      const doc = this.requireDocument(documentId)
      const project = this.projectForDocument(doc)
      if (!project || project.id === INBOX_PROJECT_ID) throw inboxError()
      return project
    }
    const project = this.requireProject(projectId)
    if (project.inbox === true || project.id === INBOX_PROJECT_ID) throw inboxError()
    return project
  },

  /** Global + project + effective + which layer supplied each value. */
  projectAiState({ projectId, documentId } = {}) {
    const project = this.requireAiProject({ projectId, documentId })
    const global = aiFromSettings(this.settings)
    return {
      projectId: project.id,
      projectName: project.name,
      inbox: false,
      local: this.mtLocalState?.() ?? { enabled: false, model: '' },
      global,
      project: { ...(project.ai || {}) },
      effective: effectiveAi(global, project.ai),
    }
  },

  /**
   * Replace the project's sparse overrides. An empty object clears them, which is
   * how「恢复全局默认」works without a second endpoint: the key is simply absent.
   */
  setProjectAi({ projectId, ai } = {}) {
    const project = this.requireAiProject({ projectId })
    const next = normalizeProjectAi(ai)
    if (Object.keys(next).length) project.ai = next
    else delete project.ai
    project.updatedAt = now()
    this.touch()
    this.persist()
    return this.projectAiState({ projectId: project.id })
  },

  /**
   * Read-only preview built from the same prompt builders the real calls use, so
   * the dialog can promise「这就是将要发送的内容」without calling a model.
   */
  previewAiContext({ documentId, index = null, task = 'revise' } = {}) {
    const doc = this.requireDocument(documentId)
    const ai = this.effectiveAiFor(doc)
    const at = Number(index ?? doc.cursor)
    if (!Number.isInteger(at) || at < 0 || at >= doc.segments.length) {
      throw new CatError('REVIEW_RANGE_INVALID', '句段超出文档范围。', 400)
    }
    let built
    if (task === 'review') built = buildReviewPrompt(this, doc, at, ai)
    else if (task === 'revise') built = buildRevisePrompt(this, doc, at, ai)
    else built = { system: buildChatContext(this, doc, ai, at), prompt: '' }
    const context = ai.contexts[task] ?? ai.contexts.revise
    return {
      task,
      index: at,
      route: ai.routes[task] ?? ai.routes.translate,
      contexts: context,
      injection: ai.injection,
      sources: ai.sources,
      system: built.system ?? '',
      prompt: built.prompt ?? '',
      chars: String(built.prompt ?? '').length,
    }
  },
}
