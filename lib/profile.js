/**
 * 书型画像层（BookLoom profile）。
 *
 * 固定壳（工作台骨架、数据模型、选中态联动、回链原文、渐进揭示）对所有书一致；
 * 画像层只决定「推荐哪个主视图 / 哪些视图按序呈现 / 侧重与弱化哪类关系 / 引导语」。
 * 坐标与布局仍由确定性布局算法 + 力导向兜底产出，画像不直接给像素坐标。
 *
 * 本模块为纯数据 + 纯函数，不引入 Node 内置模块，可被主进程与打包前端同时引用。
 */

/** 四类关系边枚举（与 lib/relations.js 对齐） */
export const RELATION_TYPES = Object.freeze({
  structure: '结构',
  theme: '主题相似',
  concept: '概念共享',
  argument: '论证承接',
})

/**
 * 统一视图注册表：视图键 → 展示名 / 布局算法类型。
 * 前端标签显隐与排序、后端画像推荐都引用这张表，避免两套键名漂移。
 */
export const VIEW_META = Object.freeze({
  chapters: { label: '章节图', layout: 'force' },
  tree: { label: '层级树', layout: 'tree' },
  graph: { label: '人物 / 关系网络', layout: 'graph' },
  timeline: { label: '时间轴', layout: 'timeline' },
  cluster: { label: '主题簇', layout: 'cluster' },
  radial: { label: '脉络弧线', layout: 'radial' },
  loop: { label: '流程靶图', layout: 'loop' },
  concepts: { label: '概念网络', layout: 'graph' },
  words: { label: '词云对比', layout: 'cloud' },
})

/** 五类书型画像预设。primaryView / views 必须引用 VIEW_META 的键。 */
export const PROFILE_PRESETS = Object.freeze({
  theory: {
    key: 'theory',
    genre: '理论 / 社科 / 哲学',
    structureStrength: '强论证链',
    thread: '论证承接 + 概念共享',
    primaryView: 'chapters',
    layout: 'force',
    views: ['chapters', 'concepts', 'radial', 'loop', 'words'],
    emphasize: ['argument', 'concept'],
    deemphasize: ['structure'],
    hint: '以论证链为主线，沿前提—反驳—延伸追踪概念含义漂移。',
  },
  textbook: {
    key: 'textbook',
    genre: '技术 / 教材 / 工具书',
    structureStrength: '强知识层级',
    thread: '前置依赖 + 章节递进',
    primaryView: 'tree',
    layout: 'tree',
    views: ['tree', 'concepts', 'chapters', 'loop', 'words'],
    emphasize: ['structure'],
    deemphasize: ['argument'],
    hint: '按知识层级与前置依赖组织，先看主干章节再深入分支。',
  },
  fiction: {
    key: 'fiction',
    genre: '小说 / 叙事',
    structureStrength: '强叙事时间',
    thread: '人物关系 + 情节支线',
    primaryView: 'graph',
    layout: 'graph',
    views: ['graph', 'radial', 'loop', 'concepts', 'words'],
    emphasize: ['concept'],
    deemphasize: ['argument'],
    hint: '以人物关系与情节支线为主线，沿时间脉络追踪人物交集。',
  },
  history: {
    key: 'history',
    genre: '历史 / 传记',
    structureStrength: '强时间因果',
    thread: '事件因果 + 阶段分期',
    primaryView: 'timeline',
    layout: 'timeline',
    views: ['timeline', 'radial', 'loop', 'concepts', 'words'],
    emphasize: ['argument', 'theme'],
    deemphasize: ['structure'],
    hint: '按时间轴与因果链梳理事件分期与前后承接。',
  },
  essay: {
    key: 'essay',
    genre: '诗歌 / 散文 / 随笔',
    structureStrength: '弱结构主题簇',
    thread: '主题相似 + 意象簇',
    primaryView: 'cluster',
    layout: 'cluster',
    views: ['cluster', 'loop', 'words', 'concepts'],
    emphasize: ['theme', 'concept'],
    deemphasize: ['argument'],
    hint: '以主题簇与意象词云为主，弱化章节层级与论证链。',
  },
})

/** 默认画像（无法判定时回落）。 */
export const FALLBACK_PROFILE = PROFILE_PRESETS.theory

/** 取合法预设；非法键回落默认。 */
export function resolveProfile(key) {
  return PROFILE_PRESETS[key] || FALLBACK_PROFILE
}

/**
 * 启发式画像判定：基于标题线索、章节规模与概念密度。
 * 纯本地、可复现；模型桥不可用或返回不可解析时走此分支。
 * @param {{ chapters?: Array, concepts?: Array }} index
 * @returns {string} 画像键
 */
export function heuristicProfile(index = {}) {
  const chapters = index.chapters || []
  const concepts = index.concepts || []
  const titles = chapters.map((chapter) => chapter.title || '').join('\n')
  const chapterCount = chapters.length
  const conceptRatio = chapterCount > 0 ? concepts.length / chapterCount : 0

  if (/[0-9]{2,}\s*年|王朝|战争|时期|传记|生平|朝代|纪年/.test(titles)) return 'history'
  if (/人物|主角|家族|情节|人物表|登场|角色/.test(titles) || (concepts.length > 0 && chapterCount <= 12 && conceptRatio > 2)) return 'fiction'
  if (/第[0-9一二三四五六七八九十]+节|目录|附录|习题|定义|原理|定理|公式|步骤/.test(titles)) return 'textbook'
  if (chapterCount > 15 && conceptRatio < 1.5) return 'essay'
  return 'theory'
}

/**
 * 画像推断：模型优先，本地启发式兜底。
 * @param {{ chapters?: Array, concepts?: Array }} index
 * @param {{ ask?: (prompt: string) => Promise<string|null> }} [opts]
 *   `ask` 为可选模型会话回调，返回解析后的画像键；未提供 / 失败 / 非法键时回落启发式。
 * @returns {Promise<{ ok: boolean, profile: object, source: 'model'|'heuristic' }>}
 */
export async function detectProfile(index, opts = {}) {
  if (typeof opts.ask === 'function') {
    try {
      const prompt = [
        '判断这本书的体裁画像，从下列键中选一个最贴合的：',
        Object.keys(PROFILE_PRESETS).join(' / '),
        `章节数 ${(index.chapters || []).length}，概念数 ${(index.concepts || []).length}。`,
        '只返回画像键本身，不要解释。',
      ].join('\n')
      const raw = await opts.ask(prompt)
      const key = String(raw || '').trim().toLowerCase()
      if (PROFILE_PRESETS[key]) return { ok: true, profile: PROFILE_PRESETS[key], source: 'model' }
    } catch {
      // 模型桥不可用：静默回落启发式
    }
  }
  return { ok: true, profile: resolveProfile(heuristicProfile(index)), source: 'heuristic' }
}
