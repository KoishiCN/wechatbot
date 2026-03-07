import { create } from 'zustand'
import { saveToStorage, loadFromStorage } from '../services/storage'
import { getXianxiaSeed } from '../templates/xianxia'
import {
  WorldCard,
  StoryNode,
  NodeUIState,
  DraftPreview,
  ExportPayload,
  DiceState
} from '../types'

interface StoreState {
  cards: WorldCard[]
  nodes: StoryNode[]
  rootId: string | null
  
  activeNodeId: string | null
  inputCardIds: string[]
  draftPreview: DraftPreview | null
  status: 'idle' | 'generating' | 'preview' | 'error'
  dice: DiceState
  
  nodeUI: Record<string, NodeUIState>
  
  provider: 'mock' | 'real'
  apiKey: string
  apiEndpoint: string
  modelName: string
  
  resetToSeed: () => void
  setAnchor: (nodeId: string) => void
  updateNodeUI: (nodeId: string, ui: Partial<NodeUIState>) => void
  addCard: (card: WorldCard) => void
  updateCard: (card: WorldCard) => void
  removeCard: (cardId: string) => void
  addInputCard: (cardId: string) => void
  removeInputCard: (cardId: string) => void
  setDice: (dice: DiceState) => void
  startGenerate: () => void
  setDraftPreview: (preview: DraftPreview) => void
  commitDraftAsNode: () => void
  discardDraft: () => void
  pruneNode: (nodeId: string) => void
  restoreNode: (nodeId: string) => void
  exportJson: () => ExportPayload
  importJson: (payload: ExportPayload) => void
  exportMarkdown: () => string
}

const defaultDice: DiceState = {
  mode: 'adventure',
  luck: 'normal',
  randomness: 0.35
}

const baseState = {
  cards: [],
  nodes: [],
  rootId: null,
  activeNodeId: null,
  inputCardIds: [],
  draftPreview: null,
  status: 'idle' as const,
  dice: defaultDice,
  nodeUI: {},
  provider: 'mock' as const,
  apiKey: '',
  apiEndpoint: '',
  modelName: ''
}

const normalizeCard = (card: Partial<WorldCard>, index: number): WorldCard => {
  const type = card.type
  const safeType: WorldCard['type'] =
    type === 'character' || type === 'location' || type === 'event' || type === 'item'
      ? type
      : 'item'
  return {
    id: typeof card.id === 'string' && card.id ? card.id : `card-${Date.now()}-${index}`,
    type: safeType,
    title: typeof card.title === 'string' ? card.title : '',
    description: typeof card.description === 'string' ? card.description : '',
    tags: Array.isArray(card.tags) ? card.tags.map(tag => String(tag)) : [],
    attributes: card.attributes && typeof card.attributes === 'object' ? card.attributes : {},
    createdAt: typeof card.createdAt === 'number' ? card.createdAt : Date.now()
  }
}

const toNodeUIMap = (ui: NodeUIState[]) =>
  ui.reduce((acc, item) => {
    acc[item.nodeId] = item
    return acc
  }, {} as Record<string, NodeUIState>)

const hydrateState = () => {
  const stored = loadFromStorage()
  const seed = getXianxiaSeed()
  if (!stored) {
    return {
      ...baseState,
      cards: seed.cards,
      nodes: seed.nodes,
      rootId: seed.rootId,
      nodeUI: toNodeUIMap(seed.ui),
      provider: seed.provider ?? baseState.provider,
      apiKey: seed.apiKey ?? baseState.apiKey,
      apiEndpoint: seed.apiEndpoint ?? baseState.apiEndpoint,
      modelName: seed.modelName ?? baseState.modelName
    }
  }

  const cards = Array.isArray(stored.cards) ? stored.cards : null
  const nodes = Array.isArray(stored.nodes) ? stored.nodes : null

  if (!cards || !nodes || nodes.length === 0) {
    return {
      ...baseState,
      cards: seed.cards,
      nodes: seed.nodes,
      rootId: seed.rootId,
      nodeUI: toNodeUIMap(seed.ui),
      provider: seed.provider ?? baseState.provider,
      apiKey: seed.apiKey ?? baseState.apiKey,
      apiEndpoint: seed.apiEndpoint ?? baseState.apiEndpoint,
      modelName: seed.modelName ?? baseState.modelName
    }
  }

  const normalizedCards = cards.map((card, index) => normalizeCard(card, index))
  const nodeUI = toNodeUIMap(Array.isArray(stored.ui) ? stored.ui : [])
  const rootId = stored.rootId || nodes[0]?.id || seed.rootId

  return {
    ...baseState,
    cards: normalizedCards,
    nodes,
    rootId,
    nodeUI,
    provider: stored.provider ?? baseState.provider,
    apiKey: stored.apiKey ?? baseState.apiKey,
    apiEndpoint: stored.apiEndpoint ?? baseState.apiEndpoint,
    modelName: stored.modelName ?? baseState.modelName
  }
}

const initialState = hydrateState()

export const useStore = create<StoreState>((set, get) => ({
  ...initialState,
  
  resetToSeed: () => {
    const seed = getXianxiaSeed()
    set({
      cards: seed.cards,
      nodes: seed.nodes,
      rootId: seed.rootId,
      nodeUI: toNodeUIMap(seed.ui),
      activeNodeId: null,
      inputCardIds: [],
      draftPreview: null,
      status: 'idle',
      provider: seed.provider ?? 'mock',
      apiKey: seed.apiKey ?? '',
      apiEndpoint: seed.apiEndpoint ?? '',
      modelName: seed.modelName ?? ''
    })
  },
  
  setAnchor: (nodeId: string) => {
    set({ activeNodeId: nodeId })
  },
  
  updateNodeUI: (nodeId: string, ui: Partial<NodeUIState>) => {
    set(state => {
      const prev = state.nodeUI[nodeId]
      const next = {
        nodeId,
        x: prev?.x ?? 0,
        y: prev?.y ?? 0,
        collapsed: prev?.collapsed ?? false,
        ...ui
      }
      const unchanged = prev
        && prev.x === next.x
        && prev.y === next.y
        && prev.collapsed === next.collapsed
      if (unchanged) {
        return state
      }
      return {
        nodeUI: {
          ...state.nodeUI,
          [nodeId]: next
        }
      }
    })
  },
  
  addCard: (card: WorldCard) => {
    set(state => ({
      cards: [...state.cards, card]
    }))
  },
  
  updateCard: (card: WorldCard) => {
    set(state => ({
      cards: state.cards.map(c => c.id === card.id ? card : c)
    }))
  },
  
  removeCard: (cardId: string) => {
    set(state => ({
      cards: state.cards.filter(c => c.id !== cardId),
      inputCardIds: state.inputCardIds.filter(id => id !== cardId)
    }))
  },
  
  addInputCard: (cardId: string) => {
    set(state => {
      if (state.inputCardIds.length >= 5) {
        console.warn('最多只能投入5张卡')
        return state
      }
      if (state.inputCardIds.includes(cardId)) {
        console.warn('卡片已投入')
        return state
      }
      return {
        inputCardIds: [...state.inputCardIds, cardId]
      }
    })
  },
  
  removeInputCard: (cardId: string) => {
    set(state => ({
      inputCardIds: state.inputCardIds.filter(id => id !== cardId)
    }))
  },
  
  setDice: (dice: DiceState) => {
    set({ dice })
  },
  
  startGenerate: () => {
    set({ status: 'generating' })
  },
  
  setDraftPreview: (preview: DraftPreview) => {
    set({ draftPreview: preview, status: 'preview' })
  },
  
  commitDraftAsNode: () => {
    const state = get()
    const { draftPreview, activeNodeId } = state
    
    if (!draftPreview || !activeNodeId) return
    
    const newNode: StoryNode = {
      id: `node-${Date.now()}`,
      parentId: activeNodeId,
      title: draftPreview.title,
      summary: draftPreview.summary,
      content: draftPreview.content,
      createdAt: Date.now(),
      isPruned: false,
      generation: draftPreview.spec
    }
    
    const parentUI = state.nodeUI[activeNodeId]
    const baseX = parentUI?.x ?? 0
    const baseY = parentUI?.y ?? 0
    const newNodeUI: NodeUIState = {
      nodeId: newNode.id,
      x: baseX + 260,
      y: baseY,
      collapsed: false
    }
    
    set({
      nodes: [...state.nodes, newNode],
      nodeUI: {
        ...state.nodeUI,
        [newNode.id]: newNodeUI
      },
      draftPreview: null,
      inputCardIds: [],
      status: 'idle',
      activeNodeId: newNode.id
    })
  },
  
  discardDraft: () => {
    set({ draftPreview: null, status: 'idle' })
  },
  
  pruneNode: (nodeId: string) => {
    set(state => ({
      nodes: state.nodes.map(node => 
        node.id === nodeId ? { ...node, isPruned: true } : node
      )
    }))
  },
  
  restoreNode: (nodeId: string) => {
    set(state => ({
      nodes: state.nodes.map(node => 
        node.id === nodeId ? { ...node, isPruned: false } : node
      )
    }))
  },
  
  exportJson: (): ExportPayload => {
    const state = get()
    const rootId = state.rootId ?? state.nodes[0]?.id ?? ''
    return {
      version: 'worldtree-demo-v4@1',
      template: 'xianxia',
      exportedAt: Date.now(),
      rootId,
      cards: state.cards,
      nodes: state.nodes,
      ui: Object.values(state.nodeUI),
      provider: state.provider,
      apiKey: state.apiKey,
      apiEndpoint: state.apiEndpoint,
      modelName: state.modelName
    }
  },
  
  importJson: (payload: ExportPayload) => {
    if (payload.version !== 'worldtree-demo-v4@1') {
      throw new Error('不支持的版本格式')
    }
    if (payload.template !== 'xianxia') {
      throw new Error('不支持的模板')
    }
    if (!Array.isArray(payload.cards) || !Array.isArray(payload.nodes)) {
      throw new Error('导入数据不完整')
    }
    
    const nodeUIMap = payload.ui.reduce((acc, ui) => {
      acc[ui.nodeId] = ui
      return acc
    }, {} as Record<string, NodeUIState>)

    const rootId = payload.rootId || payload.nodes[0]?.id || null
    if (!rootId) {
      throw new Error('缺少根节点')
    }
    const hasRoot = payload.nodes.some(node => node.id === rootId)
    if (!hasRoot) {
      throw new Error('根节点不存在')
    }

    payload.nodes.forEach(node => {
      if (!nodeUIMap[node.id]) {
        nodeUIMap[node.id] = {
          nodeId: node.id,
          x: 0,
          y: 0,
          collapsed: false
        }
      }
    })

    const state = get()
    set({
      cards: payload.cards,
      nodes: payload.nodes,
      rootId,
      nodeUI: nodeUIMap,
      activeNodeId: rootId,
      inputCardIds: [],
      draftPreview: null,
      status: 'idle',
      provider: payload.provider ?? state.provider,
      apiKey: payload.apiKey ?? state.apiKey,
      apiEndpoint: payload.apiEndpoint ?? state.apiEndpoint,
      modelName: payload.modelName ?? state.modelName
    })
  },
  
  exportMarkdown: (): string => {
    const state = get()
    const anchorId = state.activeNodeId || state.rootId
    if (!anchorId) return ''

    const nodeMap = state.nodes.reduce((acc, node) => {
      acc[node.id] = node
      return acc
    }, {} as Record<string, StoryNode>)

    const path: StoryNode[] = []
    const visited = new Set<string>()
    let currentId: string | null = anchorId

    while (currentId && !visited.has(currentId)) {
      const node: StoryNode | undefined = nodeMap[currentId]
      if (!node) break
      path.push(node)
      visited.add(currentId)
      currentId = node.parentId
    }

    const orderedPath = path.reverse()
    const prunedIndex = orderedPath.findIndex(node => node.isPruned)
    let exportPath = orderedPath
    let prunedNotice = ''

    if (prunedIndex >= 0) {
      const prunedNode = orderedPath[prunedIndex]
      if (prunedNode) {
        exportPath = orderedPath.slice(0, prunedIndex)
        prunedNotice = `> 提示：路径包含已剪枝节点「${prunedNode.title}」，已自动忽略其后内容。`
      }
    }

    if (exportPath.length === 0) {
      return prunedNotice
    }

    const sections: string[] = []

    if (prunedNotice) {
      sections.push(prunedNotice)
      sections.push('')
    }

    exportPath.forEach((node, index) => {
      sections.push(`# ${node.title}`)
      sections.push('')
      sections.push('## 摘要')
      sections.push(node.summary)
      sections.push('')
      sections.push('## 正文')
      sections.push(node.content)
      if (index < exportPath.length - 1) {
        sections.push('')
        sections.push('---')
        sections.push('')
      }
    })

    return sections.join('\n')
  }
}))

useStore.subscribe((state) => {
  const rootId = state.rootId ?? state.nodes[0]?.id ?? ''
  const payload: ExportPayload = {
    version: 'worldtree-demo-v4@1',
    template: 'xianxia',
    exportedAt: Date.now(),
    rootId,
    cards: state.cards,
    nodes: state.nodes,
    ui: Object.values(state.nodeUI),
    provider: state.provider,
    apiKey: state.apiKey,
    apiEndpoint: state.apiEndpoint,
    modelName: state.modelName
  }
  saveToStorage(payload)
})
