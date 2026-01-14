'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import ConnectionButtons from './connection-buttons'
import type { Connection } from '@/types/workflow'

interface ConnectionHoverProps {
  connection: Connection
  pathData: string
  isActive: boolean
  isDragging?: boolean
  onAddNode?: (connectionId: string) => void
  onDeleteConnection?: (connectionId: string) => void
  isReadOnly?: boolean
}

export default function ConnectionHover({
  connection,
  pathData,
  isActive,
  isDragging = false,
  onAddNode,
  onDeleteConnection,
  isReadOnly = false
}: ConnectionHoverProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [showButtons, setShowButtons] = useState(false)
  const pathRef = useRef<SVGPathElement>(null)
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const calculateButtonPosition = useCallback(() => {
    if (pathRef.current) {
      const pathLength = pathRef.current.getTotalLength()
      const midPoint = pathRef.current.getPointAtLength(pathLength / 2)
      return { x: midPoint.x, y: midPoint.y }
    }
    return { x: 0, y: 0 }
  }, [])

  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current)
      }
    }
  }, [])

  const handleMouseEnter = useCallback(() => {
    if (isDragging) return

    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
      hideTimeoutRef.current = null
    }

    setIsHovered(true)
    setShowButtons(true)
  }, [isDragging])

  const handleMouseLeave = useCallback((e: React.MouseEvent) => {
    const target = e.relatedTarget as Element
    if (!target || !target.closest('[data-connection-buttons]')) {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current)
      }

      hideTimeoutRef.current = setTimeout(() => {
        setIsHovered(false)
        setShowButtons(false)
        hideTimeoutRef.current = null
      }, 500)
    }
  }, [])

  const handleButtonMouseEnter = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
      hideTimeoutRef.current = null
    }

    setIsHovered(true)
    setShowButtons(true)
  }, [])

  const handleButtonMouseLeave = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
    }

    hideTimeoutRef.current = setTimeout(() => {
      setIsHovered(false)
      setShowButtons(false)
      hideTimeoutRef.current = null
    }, 500)
  }, [])

  return (
    <>
      <path
        ref={pathRef}
        d={pathData}
        stroke="transparent"
        strokeWidth="40px"
        fill="none"
        className="pointer-events-auto cursor-pointer"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      />

      <path
        d={pathData}
        stroke={isActive ? '#ef4444' : isHovered ? '#f87171' : '#6b7280'}
        strokeWidth={isHovered ? '2px' : '1.5px'}
        fill="none"
        strokeDasharray={isActive ? '4,4' : 'none'}
        markerEnd={`url(#rectend-${
          isActive ? 'active' : isHovered ? 'hovered' : 'default'
        })`}
        className={`drop-shadow-sm pointer-events-none`}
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

      {showButtons && (
        <ConnectionButtons
          connectionId={connection.id}
          position={calculateButtonPosition()}
          isVisible={true}
          onMouseEnter={handleButtonMouseEnter}
          onMouseLeave={handleButtonMouseLeave}
          onAddNode={onAddNode}
          onDeleteConnection={onDeleteConnection}
          isReadOnly={isReadOnly}
        />
      )}
    </>
  )
}
