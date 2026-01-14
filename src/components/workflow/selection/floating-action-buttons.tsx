'use client'

import { cn } from '@/lib/utils'
import { Play, Power, Trash2, MoreHorizontal } from 'lucide-react'
import { Z_INDEX } from '../constants'

interface FloatingActionButtonsProps {
  left: number
  top: number
  width: number
  onPlay?: () => void
  onToggle?: () => void
  onDelete?: () => void
  onMore?: () => void
  className?: string
}

export default function FloatingActionButtons({
  left,
  top,
  width,
  onPlay,
  onToggle,
  onDelete,
  onMore,
  className
}: FloatingActionButtonsProps) {
  const buttonsLeft = left + width - 75
  const buttonsTop = top - 25

  const buttonStyle = 'text-gray-500 hover:text-red-400 cursor-pointer'
  const iconStyle = 'w-3 h-3'

  const buttons = [
    {
      id: 'play',
      icon: Play,
      onClick: onPlay,
      tooltip: 'Play'
    },
    {
      id: 'toggle',
      icon: Power,
      onClick: onToggle,
      tooltip: 'Power'
    },
    {
      id: 'delete',
      icon: Trash2,
      onClick: onDelete,
      tooltip: 'Delete'
    },
    {
      id: 'more',
      icon: MoreHorizontal,
      onClick: onMore,
      tooltip: 'More options'
    }
  ]

  return (
    <div
      className={cn(
        'absolute pointer-events-auto flex items-center gap-2',
        className
      )}
      style={{
        left: buttonsLeft,
        top: buttonsTop,
        zIndex: Z_INDEX.FLOATING_BUTTONS
      }}
    >
      <div
        className="bg-white rounded-md p-1 flex gap-2 pointer-events-auto"
        onMouseDown={e => {
          e.stopPropagation()
        }}
      >
        {buttons.map(button => {
          const Icon = button.icon
          return (
            <button
              key={button.id}
              onClick={e => {
                e.stopPropagation()
                e.preventDefault()
                button.onClick?.()
              }}
              onMouseDown={e => {
                e.stopPropagation()
              }}
              className={buttonStyle}
              title={button.tooltip}
            >
              <Icon className={iconStyle} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
