type WorldCardType = 'character' | 'location' | 'event' | 'item'

type CardAttributes = Record<string, string | number | boolean | string[]>

interface WorldCard {
  id: string
  type: WorldCardType
  title: string
  description: string
  tags: string[]
  attributes: CardAttributes
  createdAt: number
}

interface DiceState {
  mode: 'battle' | 'intrigue' | 'adventure' | 'romance'
  luck: 'bad' | 'normal' | 'good'
  randomness: number
}

interface GenerationConstraints {
  length: '200-300'
  format: 'json'
}

interface GenerationSpec {
  anchorNodeId: string
  inputCardIds: string[]
  dice: DiceState
  constraints: GenerationConstraints
  provider: 'mock' | 'real'
  modelName?: string
  apiEndpoint?: string
}

interface StoryNode {
  id: string
  parentId: string | null
  title: string
  summary: string
  content: string
  createdAt: number
  isPruned: boolean
  generation: GenerationSpec
}

interface DraftPreview {
  title: string
  summary: string
  content: string
  spec: GenerationSpec
  createdAt: number
}

interface NodeUIState {
  nodeId: string
  x: number
  y: number
  collapsed: boolean
}

interface ExportPayload {
  version: 'worldtree-demo-v4@1'
  template: 'xianxia'
  exportedAt: number
  rootId: string
  cards: WorldCard[]
  nodes: StoryNode[]
  ui: NodeUIState[]
  provider?: 'mock' | 'real'
  apiKey?: string
  apiEndpoint?: string
  modelName?: string
}

export type {
  WorldCardType,
  CardAttributes,
  WorldCard,
  DiceState,
  GenerationConstraints,
  GenerationSpec,
  StoryNode,
  DraftPreview,
  NodeUIState,
  ExportPayload
}
