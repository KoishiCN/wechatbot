import { useStore } from '../store/useStore'
import { DiceState, GenerationSpec, WorldCard } from '../types'
import { generatePreview as generateServicePreview, getProviderStatus } from '../services/generate'

const modeLabels = {
  battle: '战斗',
  intrigue: '谋略', 
  adventure: '冒险',
  romance: '情缘'
}

const luckLabels = {
  bad: '厄运',
  normal: '平常',
  good: '好运'
}

export function Loom() {
  const {
    activeNodeId,
    nodes,
    cards,
    inputCardIds,
    dice,
    status,
    draftPreview,
    provider,
    apiEndpoint,
    modelName,
    removeInputCard,
    setDice,
    startGenerate,
    setDraftPreview,
    commitDraftAsNode,
    discardDraft
  } = useStore()

  const getAncestorSummaries = (nodeId: string | null, depth = 3): string[] => {
    if (!nodeId || depth <= 0) return []
    
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return []
    
    const parentSummaries = getAncestorSummaries(node.parentId, depth - 1)
    return [...parentSummaries, node.summary]
  }

  const getActiveNode = () => {
    if (!activeNodeId) return null
    return nodes.find(node => node.id === activeNodeId)
  }

  const getInputCards = () => {
    return inputCardIds
      .map(id => cards.find(card => card.id === id))
      .filter((card): card is WorldCard => Boolean(card))
  }

  const handleDiceChange = <K extends keyof DiceState>(key: K, value: DiceState[K]) => {
    setDice({ ...dice, [key]: value })
  }

  const buildGenerationSpec = (): GenerationSpec => ({
    anchorNodeId: activeNodeId || '',
    inputCardIds,
    dice,
    constraints: { length: '200-300', format: 'json' },
    provider,
    modelName,
    apiEndpoint
  })

  const ensureContentLength = (text: string) => {
    let result = text
    const filler = '他心知此番不过是更大棋局的序章。'
    while (result.length < 200) {
      result += filler
    }
    if (result.length > 300) {
      result = result.slice(0, 300)
    }
    return result
  }

  const buildMockPreview = (variant: 'normal' | 'regenerate' | 'refine') => {
    const active = getActiveNode()
    const cardsUsed = getInputCards().slice(0, 3)
    const cardTitles = cardsUsed.map(card => card.title)
    const focus = cardTitles[0] || '旧地'
    const hook = cardTitles[1] || cardTitles[0] || '机缘'
    const modeLabel = modeLabels[dice.mode]
    const luckLabel = luckLabels[dice.luck]
    const prefix = variant === 'refine' ? '微调' : '新'
    const title = `${active?.title || '新章'} · ${focus}`
    const summary = `${prefix}的走向指向「${hook}」，命运偏向${modeLabel}与${luckLabel}。`
    const contentBase = `在${focus}的风云里，${active?.title || '此世'}的余波仍未散尽，${hook}被悄然牵引到命盘之上。` +
      `此番天机偏向${modeLabel}之势，${luckLabel}之气在暗处流转，众人只觉局势一线翻转。` +
      `诸卡片所述因果渐次扣合，${cardsUsed.map(card => card.title).join('、')}的线索彼此纠缠。` +
      `当夜色合拢，新的选择被推到台前，后续的抉择将决定下一次分岔。`
    const content = ensureContentLength(contentBase)
    const spec = { ...buildGenerationSpec(), provider: 'mock' as const }
    return {
      title,
      summary,
      content,
      spec,
      createdAt: Date.now()
    }
  }

  const generatePreview = async (variant: 'normal' | 'regenerate' | 'refine') => {
    if (!activeNodeId || inputCardIds.length === 0) return
    
    startGenerate()
    try {
      const spec = buildGenerationSpec()
      const preview = await generateServicePreview(spec, {
        cards,
        provider,
        apiEndpoint,
        modelName
      })
      setDraftPreview(preview)
    } catch (error) {
      console.error('生成失败:', error)
      const preview = buildMockPreview(variant)
      setDraftPreview(preview)
    }
  }

  const activeNode = getActiveNode()
  const inputCards = getInputCards()
  const recentContext = getAncestorSummaries(activeNodeId)
  const isGenerating = status === 'generating'
  const hasPreview = status === 'preview' && draftPreview

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-lg font-semibold mb-4">命运控制台</h2>

      {activeNode && (
        <div className="mb-4">
          <h3 className="text-sm font-medium mb-2">当前锚点</h3>
          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <h4 className="font-medium text-sm mb-1">{activeNode.title}</h4>
            <p className="text-xs text-gray-600">{activeNode.summary}</p>
          </div>
        </div>
      )}

      {recentContext.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium mb-2">最近前情</h3>
          <div className="bg-gray-50 border border-gray-200 rounded p-3">
            {recentContext.map((summary, index) => (
              <p key={index} className="text-xs text-gray-600 mb-1 last:mb-0">
                {summary}
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="mb-4">
        <h3 className="text-sm font-medium mb-2">
          投料槽 ({inputCardIds.length}/5)
        </h3>
        <div className="space-y-2">
          {inputCards.length === 0 ? (
            <div className="text-xs text-gray-500 text-center py-4 border border-dashed rounded">
              请从左侧选择1-5张卡片
            </div>
          ) : (
            inputCards.map(card => (
              <div
                key={card!.id}
                className="flex items-center justify-between bg-white border rounded p-2"
              >
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{card!.title}</h4>
                  <p className="text-xs text-gray-500 truncate">{card!.description}</p>
                </div>
                <button
                  onClick={() => removeInputCard(card!.id)}
                  className="ml-2 text-red-500 hover:text-red-700 text-xs"
                >
                  移除
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mb-4">
        <h3 className="text-sm font-medium mb-2">命运骰子</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-600 mb-1">模式</label>
            <select
              value={dice.mode}
              onChange={(e) => handleDiceChange('mode', e.target.value as DiceState['mode'])}
              className="w-full px-2 py-1 border rounded text-sm"
            >
              {Object.entries(modeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">运势</label>
            <select
              value={dice.luck}
              onChange={(e) => handleDiceChange('luck', e.target.value as DiceState['luck'])}
              className="w-full px-2 py-1 border rounded text-sm"
            >
              {Object.entries(luckLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-600 mb-1">
              随机性: {dice.randomness}
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={dice.randomness}
              onChange={(e) => handleDiceChange('randomness', parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      </div>

      <div className="mb-4">
        <button
          onClick={() => generatePreview('normal')}
          disabled={!activeNodeId || inputCardIds.length === 0 || isGenerating}
          className="w-full bg-blue-500 text-white py-2 rounded text-sm disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600"
        >
          {isGenerating ? '生成中...' : '生成故事'}
        </button>
      </div>

      {hasPreview && draftPreview && (
        <div className="mt-auto border-t pt-4">
          <h3 className="text-sm font-medium mb-3">预览结果</h3>
          <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-3">
            <div className="text-xs text-gray-500 mb-2">
              模式：{getProviderStatus(draftPreview.spec.provider)}
            </div>
            <h4 className="font-medium text-sm mb-1">{draftPreview.title}</h4>
            <p className="text-xs text-gray-600 mb-2">{draftPreview.summary}</p>
            <p className="text-xs text-gray-700">{draftPreview.content}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => generatePreview('regenerate')}
              className="bg-gray-500 text-white py-1 rounded text-xs hover:bg-gray-600"
            >
              重新生成
            </button>
            <button
              onClick={() => generatePreview('refine')}
              className="bg-purple-500 text-white py-1 rounded text-xs hover:bg-purple-600"
            >
              微调再生成
            </button>
            <button
              onClick={commitDraftAsNode}
              className="bg-green-500 text-white py-1 rounded text-xs hover:bg-green-600"
            >
              采纳落地
            </button>
            <button
              onClick={discardDraft}
              className="bg-red-500 text-white py-1 rounded text-xs hover:bg-red-600"
            >
              放弃预览
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
