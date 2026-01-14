'use client'

import React from 'react'
import { Plus } from 'lucide-react'

interface ConnectionLineWithButtonProps {
  startX: number
  startY: number
  endX: number
  endY: number
  controlPointOffset?: number
  onAddNode?: () => void
  buttonTitle?: string
  lineColor?: string
  lineWidth?: string
  showConnectionPoint?: boolean
  hideAddButton?: boolean
  isActive?: boolean
}

export default function ConnectionLineWithButton({
  startX,
  startY,
  endX,
  endY,
  controlPointOffset = 20,
  onAddNode,
  buttonTitle = 'Add new node',
  lineColor = '#6b7280',
  lineWidth = '1.5px',
  showConnectionPoint = true,
  hideAddButton = false,
  isActive = false
}: ConnectionLineWithButtonProps) {
  const cp1X = startX + controlPointOffset
  const cp1Y = startY
  const cp2X = endX - controlPointOffset
  const cp2Y = endY

  const pathData = `M ${startX} ${startY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${endX} ${endY}`

  const getLineColor = () => {
    if (isActive) return '#3b82f6'
    return lineColor
  }

  return (
    <g>
      <path
        d={pathData}
        stroke={getLineColor()}
        strokeWidth={lineWidth}
        fill="none"
        strokeDasharray={isActive ? '4,4' : 'none'}
        className="drop-shadow-sm"
        style={{ pointerEvents: 'none' }}
      >
        {isActive && (
          <animate
            attributeName="stroke-dashoffset"
            values="0;-8"
            dur="1s"
            repeatCount="indefinite"
          />
        )}
      </path>

      {showConnectionPoint && (
        <circle
          cx={endX}
          cy={endY}
          r="4"
          fill="#f3f4f6"
          stroke="#d1d5db"
          strokeWidth="1"
          className="drop-shadow-sm"
          style={{ pointerEvents: 'none' }}
        />
      )}

      {onAddNode && !hideAddButton && (
        <foreignObject x={endX - 10} y={endY - 10} width="20" height="20">
          <button
            style={{ pointerEvents: 'auto' }}
            type="button"
            className="w-5 h-5 rounded-sm bg-white border border-gray-500 flex items-center justify-center hover:bg-gray-50 hover:border-gray-400 transition-colors duration-200 shadow-sm group"
            onClick={e => {
              e.stopPropagation()
              onAddNode()
            }}
            title={buttonTitle}
          >
            <Plus className="w-3 h-3 text-gray-500 group-hover:text-gray-400" />
          </button>
        </foreignObject>
      )}
    </g>
  )
}
