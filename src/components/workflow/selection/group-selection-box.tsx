'use client'

import { cn } from '@/lib/utils'
import { useState } from 'react'
import { Z_INDEX } from '../constants'

interface GroupSelectionBoxProps {
  left: number
  top: number
  width: number
  height: number
  className?: string
  onDragStart?: (clientX: number, clientY: number) => void
  onDrag?: (clientX: number, clientY: number) => void
  onDragEnd?: () => void
}

export default function GroupSelectionBox({
  left,
  top,
  width,
  height,
  className,
  onDragStart,
  onDrag,
  onDragEnd
}: GroupSelectionBoxProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
    onDragStart?.(e.clientX, e.clientY)

    const handleMove = (ev: MouseEvent) => {
      onDrag?.(ev.clientX, ev.clientY)
    }
    const handleUp = () => {
      setIsDragging(false)
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseup', handleUp)
      onDragEnd?.()
    }
    document.addEventListener('mousemove', handleMove, { passive: true })
    document.addEventListener('mouseup', handleUp)
  }

  return (
    <div
      className={cn(
        'absolute pointer-events-auto',
        isDragging ? 'cursor-grabbing' : 'cursor-grab',
        className
      )}
      style={{ left, top, width, height, zIndex: Z_INDEX.SELECTED }}
      onMouseDown={handleMouseDown}
    >
      <div
        className={cn(
          'absolute inset-0 rounded-md border-2 border-dashed',
          'border-blue-300 bg-blue-50/10 shadow-[0_0_0_4px_rgba(59,130,246,0.05)_inset]'
        )}
      />
    </div>
  )
}
