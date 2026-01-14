'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Z_INDEX } from '../constants'
import type { Position } from '@/types/workflow'

interface EmptyNodeButtonProps {
  onClick: () => void
  initialPosition?: Position
  className?: string
  text?: string
  onPositionChange?: (position: Position) => void
}

export default function EmptyNodeButton({
  onClick,
  initialPosition = { x: 0, y: 0 },
  className,
  text = 'Add first step...',
  onPositionChange
}: EmptyNodeButtonProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [hasMoved, setHasMoved] = useState(false)
  const [isMouseDown, setIsMouseDown] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const dragStartClientRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const DRAG_THRESHOLD_PX = 5

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    setHasMoved(false)
    setIsMouseDown(true)

    const rect = buttonRef.current?.getBoundingClientRect()
    if (rect) {
      setDragStart({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      })
    }
    dragStartClientRef.current = { x: e.clientX, y: e.clientY }
  }

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isMouseDown) return

      const deltaClientX = e.clientX - dragStartClientRef.current.x
      const deltaClientY = e.clientY - dragStartClientRef.current.y
      const distance = Math.hypot(deltaClientX, deltaClientY)

      if (!isDragging) {
        if (distance > DRAG_THRESHOLD_PX) {
          setIsDragging(true)
          setHasMoved(true)
        } else {
          return
        }
      }

      const canvasContainer = buttonRef.current?.closest('.workflow-canvas')
      if (!canvasContainer) return

      const canvasRect = canvasContainer.getBoundingClientRect()
      const newPosition = {
        x: e.clientX - canvasRect.left - dragStart.x,
        y: e.clientY - canvasRect.top - dragStart.y
      }

      onPositionChange?.(newPosition)
    },
    [isMouseDown, isDragging, dragStart, onPositionChange]
  )

  const handleMouseUp = useCallback(() => {
    setIsMouseDown(false)
    const wasDragging = isDragging
    setIsDragging(false)
    if (wasDragging) {
    }
    setTimeout(() => {
      setHasMoved(false)
    }, 10)
  }, [isDragging])

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isDragging && !hasMoved) {
      onClick()
    }
  }

  useEffect(() => {
    if (isMouseDown) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isMouseDown, handleMouseMove, handleMouseUp])

  useEffect(() => {
    if (isDragging) {
      document.body.style.cursor = 'grabbing'
      document.body.style.userSelect = 'none'
    } else {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    return () => {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
  }, [isDragging])

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      className={cn(
        'flex flex-col items-center gap-2 w-[88px] pointer-events-auto absolute',
        isDragging ? 'cursor-grabbing' : 'cursor-pointer',
        className
      )}
      style={{
        left: initialPosition.x,
        top: initialPosition.y,
        zIndex: isDragging ? Z_INDEX.DRAGGING : Z_INDEX.DEFAULT
      }}
    >
      <div className="rounded-lg border-2 border-dashed border-gray-300 grid place-items-center bg-white shadow-sm hover:shadow-md w-16 h-16">
        <Plus className="w-6 h-6 text-gray-400" />
      </div>
      <span className="text-xs text-gray-500">{text}</span>
    </button>
  )
}
