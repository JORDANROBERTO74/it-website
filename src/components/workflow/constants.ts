export const Z_INDEX = {
  CONNECTIONS: 1,
  NODES: 1,
  CONNECTION_POINTS: 3,
  DRAGGING: 50,
  SELECTED: 10,
  FLOATING_BUTTONS: 11,
  DEFAULT: 1,
} as const;

export const NODE_VARIANT_OFFSETS: Record<
  string,
  { outX: number; outY: number; inX: number; inY: number }
> = {
  default: { outX: 100, outY: 32, inX: 35, inY: 32 },
  left: { outX: 38, outY: 32, inX: 35, inY: 32 },
  right: { outX: 100, outY: 32, inX: 35, inY: 32 },
  trigger: { outX: 100, outY: 32, inX: 35, inY: 32 },
  circular: { outX: 100, outY: 32, inX: 35, inY: 32 },
  small: { outX: 50, outY: 24, inX: 50, inY: 0 },
  wide: { outX: 164, outY: 32, inX: 100, inY: 32 },
  // Specific positions for each optional node type (synchronized with OPTIONAL_NODE_POSITIONS)
  "wide-to-chat": { outX: 58, outY: 64, inX: 35, inY: 32 },
  "wide-to-memory": { outX: 118, outY: 64, inX: 35, inY: 32 },
  "wide-to-tool": { outX: 146, outY: 64, inX: 35, inY: 32 },
};

export const ZOOM_LIMITS = {
  MIN: 0.1,
  MAX: 2,
  DEFAULT: 1,
  STEP: 0.1,
} as const;

export const CONNECTION_CONSTANTS = {
  LINE_EXTENSION: 60,
  CONTROL_OFFSET: 120,
} as const;

export const STACK_OFFSETS = {
  Y: 90, // Vertical distance between stacked tools
  X: 60, // Horizontal offset for each new tool
} as const;

export const STANDARD_DISPLACEMENT = 160; // Standard displacement for node insertion

export const NODE_DIMENSIONS = {
  default: { width: 140, height: 64 },
  left: { width: 140, height: 64 },
  right: { width: 140, height: 64 },
  trigger: { width: 140, height: 64 },
  circular: { width: 140, height: 64 },
  small: { width: 100, height: 48 },
  wide: { width: 204, height: 64 },
} as const;

export function getNodeDimensions(variant?: string) {
  const key = variant ?? "default";
  return (
    NODE_DIMENSIONS[key as keyof typeof NODE_DIMENSIONS] ??
    NODE_DIMENSIONS.default
  );
}

export function getWideNodeWidth(
  node: { id: string; variant?: string },
  connections: Array<{ sourceNode: string; targetNode: string }>,
  allNodes: Array<{ id: string; variant?: string }>
): number {
  if (node.variant !== "wide") {
    return getNodeDimensions(node.variant).width;
  }

  // Check if this wide node is connected to another main node (not small)
  const outgoingConnections = connections.filter(
    (conn) => conn.sourceNode === node.id
  );

  const hasMainNodeConnection = outgoingConnections.some((conn) => {
    const targetNode = allNodes.find((n) => n.id === conn.targetNode);
    return targetNode && targetNode.variant !== "small";
  });

  // Return 150 if connected to main node, 208 if not connected
  return hasMainNodeConnection ? 150 : 208;
}

export function getWideNodeHeight(
  node: { id: string; variant?: string },
  connections: Array<{ sourceNode: string; targetNode: string }>,
  allNodes: Array<{ id: string; variant?: string }>
): number {
  if (node.variant !== "wide") {
    return getNodeDimensions(node.variant).height;
  }

  // Check if this wide node has optional bottom nodes (small nodes)
  const outgoingConnections = connections.filter(
    (conn) => conn.sourceNode === node.id
  );

  const hasOptionalNodes = outgoingConnections.some((conn) => {
    const targetNode = allNodes.find((n) => n.id === conn.targetNode);
    return targetNode && targetNode.variant === "small";
  });

  // Return 94 if no optional nodes, 64 if has optional nodes
  return hasOptionalNodes ? 64 : 94;
}

export function getMainNodeWidth(
  node: { id: string; variant?: string },
  connections: Array<{ sourceNode: string; targetNode: string }>,
  allNodes: Array<{ id: string; variant?: string }>
): number {
  // Only apply dynamic width to main nodes (not wide or small)
  if (node.variant === "wide" || node.variant === "small") {
    return getNodeDimensions(node.variant).width;
  }

  // Check if this main node is connected to another main node
  const outgoingConnections = connections.filter(
    (conn) => conn.sourceNode === node.id
  );

  const hasMainNodeConnection = outgoingConnections.some((conn) => {
    const targetNode = allNodes.find((n) => n.id === conn.targetNode);
    return targetNode && targetNode.variant !== "small";
  });

  // Return 140 if connected to main node, 160 if not connected
  return hasMainNodeConnection ? 140 : 160;
}

export function getDynamicNodeWidth(
  node: { id: string; variant?: string },
  connections: Array<{ sourceNode: string; targetNode: string }>,
  allNodes: Array<{ id: string; variant?: string }>
): number {
  // Use specific dynamic width functions based on variant
  if (node.variant === "wide") {
    return getWideNodeWidth(node, connections, allNodes);
  } else if (node.variant === "small") {
    return getNodeDimensions(node.variant).width; // Small nodes don't change
  } else {
    return getMainNodeWidth(node, connections, allNodes);
  }
}

// Centralized positions for optional node buttons and connections
export const OPTIONAL_NODE_POSITIONS = {
  chat: {
    buttonX: 20,
    buttonY: 0,
    endX: 20,
    endY: 40,
    offsetX: -60,
    offsetY: 130,
  },
  memory: {
    buttonX: 80,
    buttonY: 0,
    endX: 80,
    endY: 40,
    offsetX: 40,
    offsetY: 130,
  },
  tool: {
    buttonX: 108,
    buttonY: 0,
    endX: 108,
    endY: 40,
    offsetX: 140,
    offsetY: 130,
  },
} as const;

// Helper function to get position for optional bottom nodes based on connection type
export function getPositionForConnectionType(
  sourceNode: { position: { x: number; y: number }; variant?: string },
  connectionType: "chat" | "memory" | "tool"
): { x: number; y: number } {
  if (sourceNode.variant !== "wide") {
    // Fallback for non-wide nodes
    return {
      x: sourceNode.position.x + 160,
      y: sourceNode.position.y,
    };
  }

  // Use centralized positions
  const position = OPTIONAL_NODE_POSITIONS[connectionType];
  return {
    x: sourceNode.position.x + position.offsetX,
    y: sourceNode.position.y + position.offsetY,
  };
}

// Helper function to validate if a node is compatible with a connection type
export function isNodeCompatibleWithConnectionType(
  nodeName: string,
  nodeSubtype: string,
  connectionType: "chat" | "memory" | "tool",
  nodeConnectionType?: "chat" | "memory" | "tool" | "none"
): boolean {
  // Only allow nodes with explicit connectionType that matches the requested type
  if (nodeConnectionType && nodeConnectionType !== "none") {
    return nodeConnectionType === connectionType;
  }

  // If no explicit connectionType, reject the node
  // This ensures only intentionally designed optional nodes appear
  return false;
}
