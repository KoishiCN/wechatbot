import { useState, useMemo } from 'react'
import { useStore } from '../store/useStore'
import { WorldCardType, WorldCard } from '../types'

const typeLabels: Record<WorldCardType, string> = {
  character: '角色',
  location: '地点',
  event: '事件',
  item: '物品'
}

export function Inventory() {
  const { cards, inputCardIds, addInputCard, removeInputCard, addCard } = useStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState<WorldCardType | 'all'>('all')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newCard, setNewCard] = useState<Partial<WorldCard>>({
    type: 'character',
    title: '',
    description: '',
    tags: []
  })

  const filteredCards = useMemo(() => {
    return cards.filter(card => {
      const matchesSearch = card.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           card.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           card.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      
      const matchesType = selectedType === 'all' || card.type === selectedType
      
      return matchesSearch && matchesType
    })
  }, [cards, searchTerm, selectedType])

  const isCardSelected = (cardId: string) => inputCardIds.includes(cardId)
  const canAddMoreCards = inputCardIds.length < 5

  const handleCardClick = (cardId: string) => {
    if (isCardSelected(cardId)) {
      removeInputCard(cardId)
    } else if (canAddMoreCards) {
      addInputCard(cardId)
    }
  }

  const handleCreateCard = () => {
    if (!newCard.title || !newCard.description) return
    
    const card: WorldCard = {
      id: `card-${Date.now()}`,
      type: newCard.type as WorldCardType,
      title: newCard.title,
      description: newCard.description,
      tags: newCard.tags || [],
      attributes: {},
      createdAt: Date.now()
    }
    
    addCard(card)
    setNewCard({
      type: 'character',
      title: '',
      description: '',
      tags: []
    })
    setShowCreateForm(false)
  }

  const handleTagInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
      const tag = e.currentTarget.value.trim()
      setNewCard(prev => ({
        ...prev,
        tags: [...(prev.tags || []), tag]
      }))
      e.currentTarget.value = ''
    }
  }

  const removeTag = (index: number) => {
    setNewCard(prev => ({
      ...prev,
      tags: (prev.tags || []).filter((_, i) => i !== index)
    }))
  }

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-lg font-semibold mb-4">资源库</h2>
      
      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="搜索卡片..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-3 py-2 border rounded text-sm"
          />
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-3 py-2 bg-green-500 text-white rounded text-sm hover:bg-green-600"
          >
            {showCreateForm ? '取消' : '新建'}
          </button>
        </div>
        
        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-2 py-1 text-xs rounded ${
              selectedType === 'all' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            全部
          </button>
          {Object.entries(typeLabels).map(([type, label]) => (
            <button
              key={type}
              onClick={() => setSelectedType(type as WorldCardType)}
              className={`px-2 py-1 text-xs rounded ${
                selectedType === type 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {showCreateForm && (
        <div className="bg-white border rounded p-3 mb-4 space-y-3">
          <h3 className="font-medium text-sm">新建卡片</h3>
          
          <div className="space-y-2">
            <select
              value={newCard.type}
              onChange={(e) => setNewCard({...newCard, type: e.target.value as WorldCardType})}
              className="w-full px-2 py-1 border rounded text-sm"
            >
              {Object.entries(typeLabels).map(([type, label]) => (
                <option key={type} value={type}>{label}</option>
              ))}
            </select>
            
            <input
              type="text"
              placeholder="标题*"
              value={newCard.title || ''}
              onChange={(e) => setNewCard({...newCard, title: e.target.value})}
              className="w-full px-2 py-1 border rounded text-sm"
            />
            
            <textarea
              placeholder="描述*"
              value={newCard.description || ''}
              onChange={(e) => setNewCard({...newCard, description: e.target.value})}
              rows={2}
              className="w-full px-2 py-1 border rounded text-sm resize-none"
            />
            
            <div className="space-y-1">
              <input
                type="text"
                placeholder="输入标签后按回车添加"
                onKeyDown={handleTagInput}
                className="w-full px-2 py-1 border rounded text-sm"
              />
              <div className="flex flex-wrap gap-1">
                {newCard.tags?.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
                  >
                    {tag}
                    <button
                      onClick={() => removeTag(index)}
                      className="ml-1 text-gray-400 hover:text-gray-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleCreateCard}
              disabled={!newCard.title || !newCard.description}
              className="flex-1 px-3 py-1 bg-blue-500 text-white rounded text-sm disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              创建
            </button>
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-3 py-1 bg-gray-300 text-gray-700 rounded text-sm"
            >
              取消
            </button>
          </div>
        </div>
      )}

      <div className="text-xs text-gray-500 mb-2">
        已选择: {inputCardIds.length}/5 张卡片
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {filteredCards.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            {searchTerm || selectedType !== 'all' ? '没有找到匹配的卡片' : '暂无卡片'}
          </div>
        ) : (
          filteredCards.map(card => {
            const isSelected = isCardSelected(card.id)
            const isDisabled = !isSelected && !canAddMoreCards
            
            return (
              <div
                key={card.id}
                onClick={() => handleCardClick(card.id)}
                className={`p-3 border rounded cursor-pointer transition-colors ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : isDisabled
                    ? 'border-gray-300 bg-gray-100 cursor-not-allowed opacity-60'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <h3 className="font-medium text-sm">{card.title}</h3>
                  <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                    {typeLabels[card.type]}
                  </span>
                </div>
                
                <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                  {card.description}
                </p>
                
                <div className="flex flex-wrap gap-1">
                  {card.tags.slice(0, 3).map(tag => (
                    <span
                      key={tag}
                      className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                  {card.tags.length > 3 && (
                    <span className="text-xs text-gray-400">
                      +{card.tags.length - 3}
                    </span>
                  )}
                </div>
                
                {isDisabled && !isSelected && (
                  <div className="text-xs text-red-500 mt-1">
                    最多只能选择 5 张卡片
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}