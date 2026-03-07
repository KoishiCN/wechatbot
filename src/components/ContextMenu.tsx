import React, { useCallback } from 'react'
import { useStore } from '../store/useStore'

interface ContextMenuProps {
  nodeId: string
  isPruned: boolean
  x: number
  y: number
  onClose: () => void
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  nodeId,
  isPruned,
  x,
  y,
  onClose
}) => {
  const {
    setAnchor,
    pruneNode,
    restoreNode
  } = useStore(state => ({
    setAnchor: state.setAnchor,
    pruneNode: state.pruneNode,
    restoreNode: state.restoreNode
  }))

  const handleSetAnchor = useCallback(() => {
    setAnchor(nodeId)
    onClose()
  }, [nodeId, setAnchor, onClose])

  const handlePrune = useCallback(() => {
    pruneNode(nodeId)
    onClose()
  }, [nodeId, pruneNode, onClose])

  const handleRestore = useCallback(() => {
    restoreNode(nodeId)
    onClose()
  }, [nodeId, restoreNode, onClose])

  return (
    <div
      className="fixed z-50 bg-white border border-gray-200 rounded shadow-lg py-1"
      style={{ left: x, top: y }}
    >
      <button
        className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm"
        onClick={handleSetAnchor}
      >
        设为此处锚点
      </button>
      
      {isPruned ? (
        <button
          className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm"
          onClick={handleRestore}
        >
          恢复分支
        </button>
      ) : (
        <button
          className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm"
          onClick={handlePrune}
        >
          剪枝
        </button>
      )}
    </div>
  )
}