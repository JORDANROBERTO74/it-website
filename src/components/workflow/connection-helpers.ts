'use client'

import type {
  Node as WfNode,
  Position,
  Workflow,
  Connection
} from '@/types/workflow'
import {
  NODE_VARIANT_OFFSETS,
  CONNECTION_CONSTANTS,
  getNodeDimensions
} from './constants'

export function getNodeWidth(variant?: string): number {
  return getNodeDimensions(variant).width
}

export function getAnchorOffsetsByVariant(
  variant?: string,
  targetVariant?: string,
  connectionType?: 'chat' | 'memory' | 'tool' | 'none'
) {
  const key = variant ?? 'default'

  // Special case: wide nodes connecting to small nodes with specific connection types
  if (
    key === 'wide' &&
    targetVariant === 'small' &&
    connectionType &&
    connectionType !== 'none'
  ) {
    const specificKey =
      `wide-to-${connectionType}` as keyof typeof NODE_VARIANT_OFFSETS
    return NODE_VARIANT_OFFSETS[specificKey] ?? NODE_VARIANT_OFFSETS.wide
  }

  return NODE_VARIANT_OFFSETS[key] ?? NODE_VARIANT_OFFSETS.default
}

export function generateBezierPath(
  from: {
    x: number
    y: number
    variant?: string
    connectionType?: 'chat' | 'memory' | 'tool' | 'none'
  },
  to: {
    x: number
    y: number
    variant?: string
    connectionType?: 'chat' | 'memory' | 'tool' | 'none'
  }
): string {
  const fromOffsets = getAnchorOffsetsByVariant(
    from.variant,
    to.variant,
    to.connectionType
  )
  const toOffsets = getAnchorOffsetsByVariant(
    to.variant,
    from.variant,
    from.connectionType
  )

  const startX = from.x + fromOffsets.outX
  const startY = from.y + fromOffsets.outY
  const endX = to.x + toOffsets.inX
  const endY = to.y + toOffsets.inY

  const horizontalDistance = Math.abs(endX - startX)
  const verticalDistance = Math.abs(endY - startY)
  const deltaX = endX - startX
  const dir = Math.sign(deltaX) || 1
  const involvesSmall = to.variant === 'small' || from.variant === 'small'
  const SNAP_EPSILON = 4
  if (involvesSmall && horizontalDistance <= SNAP_EPSILON) {
    return `M ${startX} ${startY} L ${startX} ${endY} L ${endX} ${endY}`
  }

  let cp1X, cp1Y, cp2X, cp2Y

  if (to.variant === 'small') {
    const controlPointOffset = Math.min(
      verticalDistance * 0.8,
      CONNECTION_CONSTANTS.CONTROL_OFFSET
    )
    const verticalDir = Math.sign(endY - startY) || 1

    cp1X = startX
    cp1Y = startY + controlPointOffset * verticalDir
    cp2X = endX
    cp2Y = endY - controlPointOffset * verticalDir
  } else if (from.variant === 'small') {
    const controlPointOffset = Math.min(
      verticalDistance * 0.8,
      CONNECTION_CONSTANTS.CONTROL_OFFSET
    )
    const verticalDir = Math.sign(endY - startY) || 1

    cp1X = startX
    cp1Y = startY + controlPointOffset * verticalDir
    cp2X = endX
    cp2Y = endY - controlPointOffset * verticalDir
  } else {
    const controlPointOffset = Math.min(
      horizontalDistance * 0.8,
      CONNECTION_CONSTANTS.CONTROL_OFFSET
    )
    cp1X = startX + controlPointOffset * dir
    cp1Y = startY
    cp2X = endX - controlPointOffset * dir
    cp2Y = endY
  }

  return `M ${startX} ${startY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${endX} ${endY}`
}

export function getInsertPositionAfterSource(sourceNode: WfNode): Position {
  const offsets = getAnchorOffsetsByVariant(sourceNode.variant)
  const offsetRight = offsets.outX + CONNECTION_CONSTANTS.LINE_EXTENSION
  return {
    x: sourceNode.position.x + offsetRight,
    y: sourceNode.position.y
  }
}

export function shiftNodesRightOf(
  workflow: Workflow,
  referenceX: number,
  amount: number
): Workflow {
  return {
    ...workflow,
    nodes: workflow.nodes.map(node => {
      if (node.position.x > referenceX) {
        return {
          ...node,
          position: { x: node.position.x + amount, y: node.position.y }
        }
      }
      return node
    })
  }
}

// Get connection point position for a node
export function getConnectionPointPosition(
  node: WfNode,
  point: 'output' | 'input'
): Position {
  const offsets = getAnchorOffsetsByVariant(node.variant)

  if (point === 'output') {
    return {
      x: node.position.x + offsets.outX,
      y: node.position.y + offsets.outY
    }
  } else {
    return {
      x: node.position.x + offsets.inX,
      y: node.position.y + offsets.inY
    }
  }
}

// Helper functions for optional bottom nodes
export function hasOptionalBottomNodes(
  node: WfNode,
  connections: Connection[],
  allNodes: WfNode[]
): boolean {
  if (node.variant !== 'wide') return false

  const outgoingConnections = connections.filter(
    conn => conn.sourceNode === node.id
  )

  return outgoingConnections.some(conn => {
    const targetNode = allNodes.find(n => n.id === conn.targetNode)
    return targetNode && targetNode.variant === 'small'
  })
}

export function getOptionalBottomNodes(
  node: WfNode,
  connections: Connection[],
  allNodes: WfNode[]
): WfNode[] {
  if (node.variant !== 'wide') return []

  const outgoingConnections = connections.filter(
    conn => conn.sourceNode === node.id
  )

  return outgoingConnections
    .map(conn => allNodes.find(n => n.id === conn.targetNode))
    .filter(
      (targetNode): targetNode is WfNode =>
        targetNode !== undefined && targetNode.variant === 'small'
    )
}

export function getOptionalBottomNodeTypes(
  node: WfNode,
  connections: Connection[],
  allNodes: WfNode[]
): {
  hasChat: boolean
  hasMemory: boolean
  hasTool: boolean
  chatNodes: WfNode[]
  memoryNodes: WfNode[]
  toolNodes: WfNode[]
} {
  if (node.variant !== 'wide') {
    return {
      hasChat: false,
      hasMemory: false,
      hasTool: false,
      chatNodes: [],
      memoryNodes: [],
      toolNodes: []
    }
  }

  const optionalNodes = getOptionalBottomNodes(node, connections, allNodes)

  // Categorize nodes by connectionType
  const chatNodes = optionalNodes.filter(n => n.connectionType === 'chat')
  const memoryNodes = optionalNodes.filter(n => n.connectionType === 'memory')
  const toolNodes = optionalNodes.filter(n => n.connectionType === 'tool')

  return {
    hasChat: chatNodes.length > 0,
    hasMemory: memoryNodes.length > 0,
    hasTool: toolNodes.length > 0,
    chatNodes,
    memoryNodes,
    toolNodes
  }
}
