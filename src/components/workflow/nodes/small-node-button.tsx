'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import {
  Loader2,
  Check
} from 'lucide-react'

interface SmallNodeButtonProps {
  onClick?: (event?: React.MouseEvent) => void
  onDoubleClick?: () => void
  label: string
  icon?: React.ReactNode
  iconColor?: string
  isSelected?: boolean
  isRunning?: boolean
  isExecuting?: boolean
  isCompleted?: boolean
  isDragging?: boolean
  isMultiSelected?: boolean
  className?: string
  disableClick?: boolean
  onConnectionDragStart?: (e: React.MouseEvent) => void
  isDraggingConnection?: boolean
  isConnectionSource?: boolean
  isConnectionTarget?: boolean
  hasChatNode?: boolean
  hasMemoryNode?: boolean
  hasToolNode?: boolean
  executingNodeId?: string | null
  connectedNodeIds?: string[]
  isReadOnly?: boolean
}

export default function SmallNodeButton({
  onClick,
  onDoubleClick,
  label,
  icon,
  iconColor = 'text-gray-600',
  isSelected = false,
  isRunning = false,
  isExecuting = false,
  isCompleted = false,
  isDragging = false,
  isMultiSelected = false,
  className,
  disableClick = false,
  isReadOnly = false
}: SmallNodeButtonProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center pointer-events-auto w-[100px] gap-1 group',
        className
      )}
      style={{ pointerEvents: 'none' }}
    >
      <div
        data-node="true"
        className={cn(
          'relative bg-white border-2 shadow-sm hover:shadow-md drag-handle',
          isDragging ? 'cursor-grabbing' : 'cursor-pointer',
          'w-12 h-12 rounded-full',
          isExecuting && 'border-blue-500',
          !isExecuting && !isCompleted && 'border-gray-300',
          isSelected &&
            'border-gray-400 shadow-md ring-2 ring-gray-200 ring-offset-1',
          isMultiSelected && 'ring-2 ring-gray-200 ring-offset-1',
          isRunning && 'animate-pulse'
        )}
        style={{ pointerEvents: 'auto' }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          data-icon-area="true"
          onClick={e => {
            e.stopPropagation()
            if (disableClick) return
            onClick?.(e)
          }}
          onDoubleClick={e => {
            e.stopPropagation()
            onDoubleClick?.()
          }}
        >
          <div
            className={cn(
              iconColor,
              'w-4 h-4 flex items-center justify-center'
            )}
          >
            {React.cloneElement(icon as React.ReactElement, {
              width: 16,
              height: 16,
              className: iconColor
            })}
          </div>

          {(isExecuting || isCompleted) && (
            <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2">
              {isExecuting ? (
                <Loader2 className="w-2.5 h-2.5 animate-spin text-blue-500" />
              ) : isCompleted ? (
                <Check className="w-2.5 h-2.5 text-green-500" />
              ) : null}
            </div>
          )}
        </div>
      </div>


      <span className="text-gray-700 font-medium text-center no-drag cursor-default text-xs">
        {label}
      </span>
    </div>
  )
}
