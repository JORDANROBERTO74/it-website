'use client'

import { cn } from '@/lib/utils'
import {
  Z_INDEX,
  getNodeDimensions,
  getWideNodeWidth,
  getWideNodeHeight,
  getDynamicNodeWidth
} from '../constants'

export interface SelectionRect {
  startX: number
  startY: number
  endX: number
  endY: number
}

interface SelectionRectangleProps {
  rect: SelectionRect
  isActive: boolean
  className?: string
}

export default function SelectionRectangle({
  rect,
  isActive,
  className
}: SelectionRectangleProps) {
  if (!isActive) return null

  const left = Math.min(rect.startX, rect.endX)
  const top = Math.min(rect.startY, rect.endY)
  const width = Math.abs(rect.endX - rect.startX)
  const height = Math.abs(rect.endY - rect.startY)

  return (
    <div
      className={cn(
        'absolute pointer-events-none border-2 border-dashed border-blue-400 bg-blue-100/20 rounded-sm',
        'transition-opacity duration-150',
        className
      )}
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        zIndex: Z_INDEX.SELECTED
      }}
    />
  )
}

export function normalizeRect(rect: SelectionRect): {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
} {
  const left = Math.min(rect.startX, rect.endX)
  const top = Math.min(rect.startY, rect.endY)
  const right = Math.max(rect.startX, rect.endX)
  const bottom = Math.max(rect.startY, rect.endY)

  return {
    left,
    top,
    right,
    bottom,
    width: right - left,
    height: bottom - top
  }
}

export function isPointInRect(
  point: { x: number; y: number },
  rect: SelectionRect
): boolean {
  const normalized = normalizeRect(rect)
  return (
    point.x >= normalized.left &&
    point.x <= normalized.right &&
    point.y >= normalized.top &&
    point.y <= normalized.bottom
  )
}

export function doRectsIntersect(
  rect1: { left: number; top: number; right: number; bottom: number },
  rect2: { left: number; top: number; right: number; bottom: number }
): boolean {
  return !(
    rect1.right < rect2.left ||
    rect1.left > rect2.right ||
    rect1.bottom < rect2.top ||
    rect1.top > rect2.bottom
  )
}

export function getNodeRect(
  node: {
    id: string
    position: { x: number; y: number }
    variant?: string
    type?: string
  },
  nodeOffsets: Record<
    string,
    { outX: number; outY: number; inX: number; inY: number }
  >,
  defaultWidth: number = 192,
  defaultHeight: number = 80,
  connections?: Array<{ sourceNode: string; targetNode: string }>,
  allNodes?: Array<{ id: string; variant?: string }>
): { left: number; top: number; right: number; bottom: number } {
  const { x, y } = node.position

  let width: number
  let height: number

  if (node.variant === 'wide' && connections && allNodes) {
    width = getDynamicNodeWidth(node, connections, allNodes)
    height = getWideNodeHeight(node, connections, allNodes)
  } else if (connections && allNodes) {
    width = getDynamicNodeWidth(node, connections, allNodes)
    height = getNodeDimensions(node.variant).height
  } else {
    const dimensions = getNodeDimensions(node.variant)
    width = dimensions.width
    height = dimensions.height
  }

  return {
    left: x,
    top: y,
    right: x + width,
    bottom: y + height
  }
}

export function isNodeInSelection(
  node: {
    id: string
    position: { x: number; y: number }
    variant?: string
    type?: string
  },
  selectionRect: SelectionRect,
  nodeOffsets: Record<
    string,
    { outX: number; outY: number; inX: number; inY: number }
  >,
  connections?: Array<{ sourceNode: string; targetNode: string }>,
  allNodes?: Array<{ id: string; variant?: string }>
): boolean {
  const normalizedSelection = normalizeRect(selectionRect)
  const nodeRect = getNodeRect(
    node,
    nodeOffsets,
    undefined,
    undefined,
    connections,
    allNodes
  )

  return doRectsIntersect(normalizedSelection, nodeRect)
}
