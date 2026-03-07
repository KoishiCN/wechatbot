import React, { useCallback, useMemo, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  NodeTypes,
  NodeProps,
  NodeChange
} from 'reactflow'
import { useStore } from '../store/useStore'
import { ContextMenu } from './ContextMenu'

const CustomNode: React.FC<NodeProps> = ({ data, selected }) => {
  const setAnchor = useStore(state => state.setAnchor)
  
  const handleClick = useCallback(() => {
    setAnchor(data.id)
  }, [data.id, setAnchor])
  
  return (
    <div
      className={`px-3 py-2 rounded border shadow-sm cursor-pointer min-w-[120px] ${
        selected
          ? 'border-blue-400 bg-blue-50'
          : 'border-gray-300 bg-white hover:bg-gray-50'
      } ${data.isPruned ? 'opacity-50 grayscale' : ''}`}
      onClick={handleClick}
    >
      <div className="font-medium text-sm truncate">{data.title}</div>
      <div className="text-xs text-gray-500 mt-1 line-clamp-2">{data.summary}</div>
    </div>
  )
}

const nodeTypes: NodeTypes = {
  custom: CustomNode
}

interface CanvasProps {
  className?: string
}

export const Canvas: React.FC<CanvasProps> = ({ className = '' }) => {
  const [contextMenu, setContextMenu] = useState<{
    nodeId: string
    isPruned: boolean
    x: number
    y: number
  } | null>(null)
  
  const storyNodes = useStore(state => state.nodes)
  const nodeUI = useStore(state => state.nodeUI)
  const activeNodeId = useStore(state => state.activeNodeId)
  const updateNodeUI = useStore(state => state.updateNodeUI)
  
  const flowNodes = useMemo<Node[]>(() => {
    return storyNodes.map(storyNode => {
      const uiState = nodeUI[storyNode.id]
      const position = uiState ? { x: uiState.x, y: uiState.y } : { x: 0, y: 0 }
      
      return {
        id: storyNode.id,
        type: 'custom',
        position,
        data: {
          id: storyNode.id,
          title: storyNode.title,
          summary: storyNode.summary,
          isPruned: storyNode.isPruned
        },
        selected: activeNodeId === storyNode.id
      }
    })
  }, [storyNodes, nodeUI, activeNodeId])
  
  const handleNodeContextMenu = useCallback((event: React.MouseEvent, node: Node) => {
    event.preventDefault()
    event.stopPropagation()
    const storyNode = storyNodes.find(n => n.id === node.id)
    if (storyNode) {
      setContextMenu({
        nodeId: node.id,
        isPruned: storyNode.isPruned,
        x: event.clientX,
        y: event.clientY
      })
    }
  }, [storyNodes])
  
  const closeContextMenu = useCallback(() => {
    setContextMenu(null)
  }, [])
  
  const flowEdges = useMemo<Edge[]>(() => {
    return storyNodes
      .filter(node => node.parentId !== null)
      .map(node => ({
        id: `${node.parentId}-${node.id}`,
        source: node.parentId!,
        target: node.id,
        type: 'smoothstep'
      }))
  }, [storyNodes])
  
  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      changes.forEach(change => {
        if (change.type === 'position' && change.position && change.dragging === false) {
          updateNodeUI(change.id, {
            x: change.position.x,
            y: change.position.y
          })
        }
      })
    },
    [updateNodeUI]
  )
  
  return (
    <div 
      className={`h-full ${className}`} 
      onClick={closeContextMenu}
      onContextMenu={closeContextMenu}
    >
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeContextMenu={handleNodeContextMenu}
        fitView
        minZoom={0.1}
        maxZoom={2}
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
      
      {contextMenu && (
        <ContextMenu
          nodeId={contextMenu.nodeId}
          isPruned={contextMenu.isPruned}
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={closeContextMenu}
        />
      )}
    </div>
  )
}
