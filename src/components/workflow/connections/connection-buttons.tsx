'use client'

import React from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ConnectionButtonsProps {
  connectionId: string
  position: { x: number; y: number }
  isVisible: boolean
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  onAddNode?: (connectionId: string) => void
  onDeleteConnection?: (connectionId: string) => void
  isReadOnly?: boolean
}

export default function ConnectionButtons({
  connectionId,
  position,
  isVisible,
  onMouseEnter,
  onMouseLeave,
  onAddNode,
  onDeleteConnection,
  isReadOnly = false
}: ConnectionButtonsProps) {
  if (!isVisible) return null

  const buttonWidth = 24
  const gap = 8
  const padding = 4

  const hasAddButton = !isReadOnly
  const containerWidth = hasAddButton
    ? buttonWidth * 2 + gap + padding
    : buttonWidth + padding

  const containerX = position.x - containerWidth / 2

  return (
    <foreignObject
      x={containerX}
      y={position.y - 15}
      width={containerWidth}
      height="30"
      className="pointer-events-auto"
      data-connection-buttons="true"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="flex items-center gap-2 p-1">
        {!isReadOnly && (
          <button
            onClick={e => {
              e.stopPropagation()
              onAddNode?.(connectionId)
            }}
            className={cn(
              'w-6 h-6 rounded-md flex items-center justify-center',
              'bg-white border border-gray-300 hover:border-red-400',
              'transition-colors duration-200',
              'group'
            )}
            title="Add new node"
          >
            <Plus className="w-3 h-3 text-gray-500 group-hover:text-red-400" />
          </button>
        )}

        {!isReadOnly && (
          <button
            onClick={e => {
              e.stopPropagation()
              onDeleteConnection?.(connectionId)
            }}
            className={cn(
              'w-6 h-6 rounded-md flex items-center justify-center',
              'bg-white border border-gray-300 hover:border-red-400',
              'transition-colors duration-200',
              'group'
            )}
            title="Delete connection"
          >
            <Trash2 className="w-3 h-3 text-gray-500 group-hover:text-red-400" />
          </button>
        )}
      </div>
    </foreignObject>
  )
}
