"use client";

import type { Node as WfNode, Connection } from "@/types/workflow";
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import TriggerNodeButton from "./nodes/trigger-node-button";
import CircularNodeButton from "./nodes/circular-node-button";
import SmallNodeButton from "./nodes/small-node-button";
import LeftNodeButton from "./nodes/left-node-button";
import RightNodeButton from "./nodes/right-node-button";
import WideNodeButton from "./nodes/wide-node-button";
import { Z_INDEX } from "./constants";
import { getOptionalBottomNodeTypes } from "./connection-helpers";

interface WorkflowNodeProps {
  node: WfNode;
  isSelected: boolean;
  isRunning: boolean;
  isExecuting?: boolean;
  isCompleted?: boolean;
  onClick: (event?: React.MouseEvent) => void;
  onDoubleClick: () => void;
  onPositionChange: (
    nodeId: string,
    position: { x: number; y: number }
  ) => void;
  isMultiSelected?: boolean;
  onDragStart?: (nodeId: string, clientX: number, clientY: number) => void;
  onDrag?: (nodeId: string, clientX: number, clientY: number) => void;
  onDragEnd?: () => void;
  allNodes?: WfNode[];
  connections?: Connection[];
  onConnectionDragStart?: (
    nodeId: string,
    clientX: number,
    clientY: number
  ) => void;
  onConnectionDragEnd?: (targetNodeId: string) => void;
  isDraggingConnection?: boolean;
  isConnectionSource?: boolean;
  isConnectionTarget?: boolean;
  executingNodeId?: string | null;
  isReadOnly?: boolean;
}

const getNodeComponent = (variant?: string) => {
  switch (variant) {
    case "trigger":
      return TriggerNodeButton;
    case "circular":
      return CircularNodeButton;
    case "small":
      return SmallNodeButton;
    case "wide":
      return WideNodeButton;
    case "left":
      return LeftNodeButton;
    case "right":
      return RightNodeButton;
    default:
      return RightNodeButton;
  }
};

export default function WorkflowNodeComponent({
  node,
  isSelected,
  isRunning,
  isExecuting = false,
  isCompleted = false,
  onClick,
  onDoubleClick,
  onPositionChange,
  isMultiSelected = false,
  onDragStart,
  onDrag,
  onDragEnd,
  allNodes = [],
  connections = [],
  onConnectionDragStart,
  onConnectionDragEnd,
  isDraggingConnection = false,
  isConnectionSource = false,
  isConnectionTarget = false,
  executingNodeId = null,
  isReadOnly = false,
}: WorkflowNodeProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const nodeRef = useRef<HTMLDivElement>(null);
  const lastDragEndTimeRef = useRef(0);
  const dragStartClientRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const DRAG_THRESHOLD_PX = 5;

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHasMoved(false);

    const target = e.target as HTMLElement;
    const isDragHandle = target.closest(".drag-handle") !== null;
    const isNoDrag = target.closest(".no-drag") !== null;

    if (isNoDrag) {
      return;
    }

    const canStartDragHere = isSelected || isDragHandle;
    if (!canStartDragHere) {
      return;
    }

    e.preventDefault();
    setIsMouseDown(true);

    const rect = nodeRef.current?.getBoundingClientRect();
    if (rect) {
      setDragStart({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
    dragStartClientRef.current = { x: e.clientX, y: e.clientY };

    onDragStart?.(node.id, e.clientX, e.clientY);
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isMouseDown) return;

      const deltaClientX = e.clientX - dragStartClientRef.current.x;
      const deltaClientY = e.clientY - dragStartClientRef.current.y;
      const distance = Math.hypot(deltaClientX, deltaClientY);

      if (!isDragging) {
        if (distance > DRAG_THRESHOLD_PX) {
          setIsDragging(true);
          setHasMoved(true);
        } else {
          return;
        }
      }

      const canvasContainer = nodeRef.current?.closest(".workflow-canvas");
      if (!canvasContainer) return;

      const canvasRect = canvasContainer.getBoundingClientRect();
      const newPosition = {
        x: e.clientX - canvasRect.left - dragStart.x,
        y: e.clientY - canvasRect.top - dragStart.y,
      };

      onPositionChange(node.id, newPosition);
      onDrag?.(node.id, e.clientX, e.clientY);
    },
    [isMouseDown, isDragging, dragStart, onPositionChange, node.id, onDrag]
  );

  const handleMouseUp = useCallback(() => {
    setIsMouseDown(false);
    const wasDragging = isDragging;
    setIsDragging(false);
    if (wasDragging) {
      lastDragEndTimeRef.current = Date.now();
    }
    setTimeout(() => {
      setHasMoved(false);
    }, 10);
    onDragEnd?.();
  }, [onDragEnd, isDragging]);

  useEffect(() => {
    if (isMouseDown) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isMouseDown, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    if (isDragging) {
      document.body.style.cursor = "grabbing";
      document.body.style.userSelect = "none";
    } else {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }

    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isDragging]);

  const handleSelectClick = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      if (isDragging || hasMoved) return;
      const now = Date.now();
      if (now - lastDragEndTimeRef.current < 250) return;
      onClick(e);
    },
    [isDragging, hasMoved, onClick]
  );

  const handleConnectionPointMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      onConnectionDragStart?.(node.id, e.clientX, e.clientY);
    },
    [node.id, onConnectionDragStart]
  );

  const handleNodeMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (isDraggingConnection && !isConnectionSource) {
        e.stopPropagation();
        onConnectionDragEnd?.(node.id);
      }
    },
    [isDraggingConnection, isConnectionSource, node.id, onConnectionDragEnd]
  );

  const NodeComponent = getNodeComponent(node.variant);

  const getIconColor = (): string => {
    return "text-gray-600";
  };

  const getOptionalNodeInfo = () => {
    if (node.variant !== "wide") {
      return { hasChatNode: false, hasMemoryNode: false, hasToolNode: false };
    }

    const optionalNodeTypes = getOptionalBottomNodeTypes(
      node,
      connections,
      allNodes
    );
    return {
      hasChatNode: optionalNodeTypes.hasChat,
      hasMemoryNode: optionalNodeTypes.hasMemory,
      hasToolNode: optionalNodeTypes.hasTool,
    };
  };

  const optionalNodeInfo = getOptionalNodeInfo();

  const connectedNodesExecuting = useMemo(() => {
    if (node.variant !== "wide" || !executingNodeId) return false;

    const connectedNodeIds = connections
      .filter((conn) => conn.sourceNode === node.id)
      .map((conn) => conn.targetNode);

    return connectedNodeIds.includes(executingNodeId);
  }, [node.variant, node.id, connections, executingNodeId]);

  const connectedNodeIds = useMemo(() => {
    if (node.variant !== "wide") return [];
    return connections
      .filter((conn) => conn.sourceNode === node.id)
      .map((conn) => conn.targetNode);
  }, [node.variant, node.id, connections]);

  const shouldShowConnectionPoint = node.variant !== "small";

  return (
    <div
      ref={nodeRef}
      data-node="true"
      className="absolute"
      style={{
        left: node.position.x,
        top: node.position.y,
        zIndex: isDragging
          ? Z_INDEX.DRAGGING
          : isSelected
          ? Z_INDEX.SELECTED
          : Z_INDEX.DEFAULT,
        pointerEvents: "none",
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onDoubleClick();
      }}
      onMouseUp={handleNodeMouseUp}
    >
      <NodeComponent
        onClick={handleSelectClick}
        onDoubleClick={onDoubleClick}
        label={node.name}
        icon={node.icon}
        iconColor={getIconColor()}
        isSelected={isSelected}
        isRunning={isRunning}
        isExecuting={isExecuting}
        isCompleted={isCompleted}
        isDragging={isDragging}
        isMultiSelected={isMultiSelected}
        disableClick={isDragging}
        hasChatNode={optionalNodeInfo.hasChatNode}
        hasMemoryNode={optionalNodeInfo.hasMemoryNode}
        onConnectionDragStart={
          shouldShowConnectionPoint ? handleConnectionPointMouseDown : undefined
        }
        isDraggingConnection={isDraggingConnection}
        isConnectionSource={isConnectionSource}
        isConnectionTarget={isConnectionTarget}
        executingNodeId={executingNodeId}
        connectedNodeIds={connectedNodeIds}
        isReadOnly={isReadOnly}
      />
    </div>
  );
}
