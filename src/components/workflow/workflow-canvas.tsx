"use client";

import type React from "react";

import { forwardRef, useEffect, useRef, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import WorkflowNodeComponent from "./workflow-node";
import ConnectionHover from "./connections/connection-hover";
import SelectionRectangle, {
  type SelectionRect,
  isNodeInSelection,
} from "./selection/selection-rectangle";
import GroupSelectionBox from "./selection/group-selection-box";
import type { Node as WfNode, Connection, Position } from "@/types/workflow";
import {
  Z_INDEX,
  NODE_VARIANT_OFFSETS,
  getNodeDimensions,
  getWideNodeHeight,
  getDynamicNodeWidth,
} from "./constants";
import {
  generateBezierPath,
  getNodeWidth,
  getConnectionPointPosition,
} from "./connection-helpers";
import { Pause, Play } from "lucide-react";

interface WorkflowCanvasProps {
  nodes: WfNode[];
  connections: Connection[];
  zoom: number;
  pan: Position;
  onPanChange: (pan: Position) => void;
  onNodeSelect: (node: WfNode, event?: React.MouseEvent) => void;
  onNodeDoubleClick: (node: WfNode) => void;
  onCanvasClick: () => void;
  onNodePositionChange: (
    nodeId: string,
    position: { x: number; y: number }
  ) => void;
  selectedNodeId: string | null;
  selectedNodeIds: string[];
  onMultiSelect: (nodeIds: string[]) => void;
  isRunning: boolean;
  executingNodeId?: string | null;
  completedNodeIds?: Set<string>;
  activeConnectionId?: string | null;
  onCreateConnection?: (sourceNodeId: string, targetNodeId: string) => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetZoom?: () => void;
  minZoom?: number;
  maxZoom?: number;
  onExecute?: () => void;
  isExecuting?: boolean;
  hasNodes?: boolean;
  isReadOnly?: boolean;
}

const WorkflowCanvas = forwardRef<HTMLDivElement, WorkflowCanvasProps>(
  (
    {
      nodes,
      connections,
      zoom,
      pan,
      onPanChange,
      onNodeSelect,
      onNodeDoubleClick,
      onCanvasClick,
      onNodePositionChange,
      selectedNodeId,
      selectedNodeIds,
      onMultiSelect,
      isRunning,
      executingNodeId,
      completedNodeIds,
      activeConnectionId,
      onCreateConnection,
      onZoomIn,
      onZoomOut,
      onResetZoom,
      minZoom,
      maxZoom,
      onExecute,
      isExecuting,
      hasNodes,
      isReadOnly = false,
    },
    ref
  ) => {
    const svgRef = useRef<SVGSVGElement>(null);

    // Connection drag & drop state
    const [isDraggingConnection, setIsDraggingConnection] = useState(false);
    const [connectionDragStart, setConnectionDragStart] = useState<{
      nodeId: string;
      position: Position;
    } | null>(null);
    const [connectionDragEnd, setConnectionDragEnd] = useState<Position | null>(
      null
    );
    const [connectionTargetNodeId, setConnectionTargetNodeId] = useState<
      string | null
    >(null);

    const [localNodePositions, setLocalNodePositions] = useState<
      Record<string, Position>
    >({});
    const [isDragSelecting, setIsDragSelecting] = useState(false);
    const [dragSelectionCompleted, setDragSelectionCompleted] = useState(false);
    const [selectionRect, setSelectionRect] = useState<SelectionRect>({
      startX: 0,
      startY: 0,
      endX: 0,
      endY: 0,
    });
    const [dragStartPoint, setDragStartPoint] = useState<Position>({
      x: 0,
      y: 0,
    });
    const dragDistanceRef = useRef(0);
    const mouseUpTimeRef = useRef(0);
    const [showGroupBox, setShowGroupBox] = useState(false);
    const groupDragRef = useRef<{
      startX: number;
      startY: number;
      nodes: string[];
      initialPositions: Record<string, { x: number; y: number }>;
    }>({ startX: 0, startY: 0, nodes: [], initialPositions: {} });
    const dragAdditiveRef = useRef(false);
    const dragInitialSelectedIdsRef = useRef<string[]>([]);
    const dragPendingRef = useRef(false);
    const activeDragNodeRef = useRef<string | null>(null);
    const [isAnyNodeDragging, setIsAnyNodeDragging] = useState(false);

    const getNodePosition = useCallback(
      (nodeId: string): Position => {
        return (
          localNodePositions[nodeId] ||
          nodes.find((n) => n.id === nodeId)?.position || { x: 0, y: 0 }
        );
      },
      [localNodePositions, nodes]
    );

    useEffect(() => {
      setLocalNodePositions({});
    }, [nodes]);

    const generatePath = useCallback(
      (
        from: {
          x: number;
          y: number;
          variant?: string;
          connectionType?: "chat" | "memory" | "tool" | "none";
        },
        to: {
          x: number;
          y: number;
          variant?: string;
          connectionType?: "chat" | "memory" | "tool" | "none";
        }
      ) => generateBezierPath(from, to),
      []
    );

    const getCanvasCoordinates = useCallback(
      (clientX: number, clientY: number) => {
        const canvasEl = ref && "current" in ref ? ref.current : null;
        if (!canvasEl) return { x: 0, y: 0 };

        const rect = canvasEl.getBoundingClientRect();
        const canvasX = clientX - rect.left;
        const canvasY = clientY - rect.top;

        const innerX = canvasX / zoom - pan.x;
        const innerY = canvasY / zoom - pan.y;

        return { x: innerX, y: innerY };
      },
      [zoom, pan, ref]
    );

    const handleDragSelection = useCallback(
      (currentPos: Position) => {
        if (!isDragSelecting) return;

        const deltaX = Math.abs(currentPos.x - dragStartPoint.x);
        const deltaY = Math.abs(currentPos.y - dragStartPoint.y);
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        dragDistanceRef.current = distance;

        setSelectionRect({
          startX: dragStartPoint.x,
          startY: dragStartPoint.y,
          endX: currentPos.x,
          endY: currentPos.y,
        });
        const currentRect = {
          startX: dragStartPoint.x,
          startY: dragStartPoint.y,
          endX: currentPos.x,
          endY: currentPos.y,
        };

        const selectedNodes = nodes.filter((node) =>
          isNodeInSelection(node as any, currentRect, NODE_VARIANT_OFFSETS)
        );

        let nodeIds = selectedNodes.map((node) => node.id);
        if (dragAdditiveRef.current) {
          const merged = new Set<string>([
            ...dragInitialSelectedIdsRef.current,
            ...nodeIds,
          ]);
          nodeIds = Array.from(merged);
        }
        onMultiSelect(nodeIds);
      },
      [isDragSelecting, dragStartPoint, nodes, onMultiSelect]
    );

    const handleMouseDown = useCallback(
      (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        const isCanvasClick =
          (target === e.currentTarget || target.closest("svg") !== null) &&
          !target.closest("[data-node]");

        if (isCanvasClick) {
          if (dragSelectionCompleted) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }

          const canvasPos = getCanvasCoordinates(e.clientX, e.clientY);
          const isCtrlOrCmd = e.ctrlKey || e.metaKey;

          setShowGroupBox(false);
          dragDistanceRef.current = 0;
          setDragStartPoint(canvasPos);
          dragAdditiveRef.current = !!isCtrlOrCmd;
          dragInitialSelectedIdsRef.current = selectedNodeIds;
          dragPendingRef.current = true;

          if (!isCtrlOrCmd) {
            setIsDragSelecting(true);
            setSelectionRect({
              startX: canvasPos.x,
              startY: canvasPos.y,
              endX: canvasPos.x,
              endY: canvasPos.y,
            });
          } else {
            setSelectionRect({ startX: 0, startY: 0, endX: 0, endY: 0 });
          }

          e.preventDefault();
        }
      },
      [getCanvasCoordinates, dragSelectionCompleted, selectedNodeIds]
    );

    const handleCanvasClickEvent = useCallback(
      (e: React.MouseEvent) => {
        const now = Date.now();
        const timeSinceMouseUp = now - mouseUpTimeRef.current;

        if (dragSelectionCompleted || timeSinceMouseUp < 150) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }

        const pos = getCanvasCoordinates(e.clientX, e.clientY);
        const isOverNode = nodes.some((n) => {
          const type = n.type ?? "default";
          const offsets =
            NODE_VARIANT_OFFSETS[(n as any).variant ?? "default"] ??
            NODE_VARIANT_OFFSETS.default;
          let width = 140;
          let height = 64;
          switch (type) {
            case "trigger":
            case "app":
            case "logic":
            case "data":
            case "utility":
            case "tool":
              width = 140;
              height = 64;
              break;
            default:
              width = 140;
              height = 64;
          }
          return (
            pos.x >= n.position.x &&
            pos.x <= n.position.x + width &&
            pos.y >= n.position.y &&
            pos.y <= n.position.y + height
          );
        });
        if (isOverNode) {
          return;
        }

        const target = e.target as HTMLElement;
        const isCanvasClick =
          (target === e.currentTarget || target.closest("svg") !== null) &&
          !target.closest("[data-node]");

        if (isCanvasClick) {
          const isCtrlOrCmd = e.ctrlKey || e.metaKey;
          if (!isCtrlOrCmd) {
            setShowGroupBox(false);
            onCanvasClick();
          }
        }
      },
      [onCanvasClick, dragSelectionCompleted, getCanvasCoordinates, nodes]
    );

    const handleMouseMove = useCallback(
      (e: MouseEvent) => {
        if (isDragSelecting) {
          const canvasPos = getCanvasCoordinates(e.clientX, e.clientY);
          handleDragSelection(canvasPos);
        } else if (dragPendingRef.current) {
          const canvasPos = getCanvasCoordinates(e.clientX, e.clientY);
          const deltaX = Math.abs(canvasPos.x - dragStartPoint.x);
          const deltaY = Math.abs(canvasPos.y - dragStartPoint.y);
          const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
          dragDistanceRef.current = distance;
          if (distance > 5) {
            setIsDragSelecting(true);
            setSelectionRect({
              startX: dragStartPoint.x,
              startY: dragStartPoint.y,
              endX: canvasPos.x,
              endY: canvasPos.y,
            });
            handleDragSelection(canvasPos);
          }
        }
      },
      [
        isDragSelecting,
        getCanvasCoordinates,
        handleDragSelection,
        dragStartPoint,
      ]
    );

    const handleMouseUp = useCallback(
      (e?: MouseEvent) => {
        dragPendingRef.current = false;
        if (isDragSelecting) {
          // Perform final selection update with current mouse position
          if (e) {
            const canvasPos = getCanvasCoordinates(e.clientX, e.clientY);
            handleDragSelection(canvasPos);
          }

          const actuallyDragged = dragDistanceRef.current > 5;

          setIsDragSelecting(false);

          setSelectionRect({
            startX: 0,
            startY: 0,
            endX: 0,
            endY: 0,
          });

          if (actuallyDragged) {
            mouseUpTimeRef.current = Date.now();
            setDragSelectionCompleted(true);
            setShowGroupBox(true);
            setTimeout(() => {
              setDragSelectionCompleted(false);
            }, 200);
          } else {
            setShowGroupBox(false);
            if (e && (e.ctrlKey || e.metaKey)) {
            } else {
              onCanvasClick();
            }
          }
        }
      },
      [
        isDragSelecting,
        getCanvasCoordinates,
        handleDragSelection,
        onCanvasClick,
      ]
    );

    const handleNodeGroupDragStart = useCallback(
      (nodeId: string, clientX: number, clientY: number) => {
        setIsAnyNodeDragging(true);
        if (!selectedNodeIds.includes(nodeId) || selectedNodeIds.length <= 1) {
          activeDragNodeRef.current = null;
          return;
        }
        const initialPositions: Record<string, { x: number; y: number }> = {};
        const selectedSet = new Set(selectedNodeIds);
        nodes.forEach((n) => {
          if (selectedSet.has(n.id)) initialPositions[n.id] = { ...n.position };
        });
        groupDragRef.current = {
          startX: clientX,
          startY: clientY,
          nodes: [...selectedNodeIds],
          initialPositions,
        };
        activeDragNodeRef.current = nodeId;
      },
      [nodes, selectedNodeIds]
    );

    const handleNodeGroupDrag = useCallback(
      (nodeId: string, clientX: number, clientY: number) => {
        if (!activeDragNodeRef.current) return;
        const dxScreen = clientX - groupDragRef.current.startX;
        const dyScreen = clientY - groupDragRef.current.startY;
        const dxInner = dxScreen / zoom;
        const dyInner = dyScreen / zoom;

        const selectedIds = new Set(groupDragRef.current.nodes);
        nodes.forEach((n) => {
          if (!selectedIds.has(n.id)) return;
          if (n.id === nodeId) return;
          const init = groupDragRef.current.initialPositions[n.id];
          if (!init) return;
          const newInner = { x: init.x + dxInner, y: init.y + dyInner };
          onNodePositionChange(n.id, newInner);
        });
      },
      [nodes, onNodePositionChange, zoom]
    );

    const handleNodeGroupDragEnd = useCallback(() => {
      setIsAnyNodeDragging(false);
      activeDragNodeRef.current = null;
    }, []);

    useEffect(() => {
      if (isDragSelecting) {
        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);

        return () => {
          document.removeEventListener("mousemove", handleMouseMove);
          document.removeEventListener("mouseup", handleMouseUp);
        };
      }
    }, [isDragSelecting, handleMouseMove, handleMouseUp]);

    const handleNodePositionChange = (
      nodeId: string,
      position: { x: number; y: number }
    ) => {
      const adjustedPosition = {
        x: position.x / zoom - pan.x,
        y: position.y / zoom - pan.y,
      };

      setLocalNodePositions((prev) => ({
        ...prev,
        [nodeId]: adjustedPosition,
      }));

      onNodePositionChange(nodeId, adjustedPosition);
    };

    // Connection drag handlers
    const handleConnectionDragStart = useCallback(
      (nodeId: string, clientX: number, clientY: number) => {
        const node = nodes.find((n) => n.id === nodeId);
        if (!node) return;

        const nodePosition = getNodePosition(nodeId);
        const connectionPoint = getConnectionPointPosition(
          { ...node, position: nodePosition },
          "output"
        );

        const canvasPos = getCanvasCoordinates(clientX, clientY);

        setIsDraggingConnection(true);
        setConnectionDragStart({
          nodeId,
          position: connectionPoint,
        });
        setConnectionDragEnd(canvasPos);
      },
      [nodes, getCanvasCoordinates, getNodePosition]
    );

    const handleConnectionDragMove = useCallback(
      (clientX: number, clientY: number) => {
        if (!isDraggingConnection || !connectionDragStart) return;

        const canvasPos = getCanvasCoordinates(clientX, clientY);

        const sourceNode = nodes.find(
          (n) => n.id === connectionDragStart.nodeId
        );
        if (sourceNode) {
          const nodePosition = getNodePosition(connectionDragStart.nodeId);
          const connectionPoint = getConnectionPointPosition(
            { ...sourceNode, position: nodePosition },
            "output"
          );

          setConnectionDragStart({
            nodeId: connectionDragStart.nodeId,
            position: connectionPoint,
          });
        }

        let hoveredNodeId: string | null = null;
        let finalEndPosition = canvasPos;

        for (const node of nodes) {
          if (node.variant === "small") continue;

          const nodePosition = getNodePosition(node.id);
          const nodeRect = {
            left: nodePosition.x,
            top: nodePosition.y,
            right: nodePosition.x + getNodeDimensions(node.variant).width,
            bottom: nodePosition.y + getNodeDimensions(node.variant).height,
          };

          if (
            canvasPos.x >= nodeRect.left &&
            canvasPos.x <= nodeRect.right &&
            canvasPos.y >= nodeRect.top &&
            canvasPos.y <= nodeRect.bottom &&
            node.id !== connectionDragStart.nodeId
          ) {
            hoveredNodeId = node.id;
            const inputPoint = getConnectionPointPosition(
              { ...node, position: nodePosition },
              "input"
            );
            finalEndPosition = inputPoint;
            break;
          }
        }

        setConnectionTargetNodeId(hoveredNodeId);
        setConnectionDragEnd(finalEndPosition);
      },
      [
        isDraggingConnection,
        connectionDragStart,
        getCanvasCoordinates,
        nodes,
        getNodePosition,
      ]
    );

    const handleConnectionDragEnd = useCallback(
      (targetNodeId?: string) => {
        if (!isDraggingConnection || !connectionDragStart) return;

        if (targetNodeId && targetNodeId !== connectionDragStart.nodeId) {
          const targetNode = nodes.find((n) => n.id === targetNodeId);
          if (targetNode && targetNode.variant === "small") {
            setIsDraggingConnection(false);
            setConnectionDragStart(null);
            setConnectionDragEnd(null);
            setConnectionTargetNodeId(null);
            return;
          }

          onCreateConnection?.(connectionDragStart.nodeId, targetNodeId);
        }

        setIsDraggingConnection(false);
        setConnectionDragStart(null);
        setConnectionDragEnd(null);
        setConnectionTargetNodeId(null);
      },
      [isDraggingConnection, connectionDragStart, onCreateConnection, nodes]
    );

    const handleConnectionDragCancel = useCallback(() => {
      setIsDraggingConnection(false);
      setConnectionDragStart(null);
      setConnectionDragEnd(null);
      setConnectionTargetNodeId(null);
    }, []);

    // Global mouse listeners for connection drag
    useEffect(() => {
      if (!isDraggingConnection) return;

      const handleGlobalMouseMove = (e: MouseEvent) => {
        handleConnectionDragMove(e.clientX, e.clientY);
      };

      const handleGlobalMouseUp = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        const nodeElement = target.closest('[data-node="true"]');

        if (!nodeElement) {
          handleConnectionDragCancel();
        }
      };

      document.addEventListener("mousemove", handleGlobalMouseMove);
      document.addEventListener("mouseup", handleGlobalMouseUp);

      return () => {
        document.removeEventListener("mousemove", handleGlobalMouseMove);
        document.removeEventListener("mouseup", handleGlobalMouseUp);
      };
    }, [
      isDraggingConnection,
      handleConnectionDragMove,
      handleConnectionDragCancel,
    ]);

    return (
      <div
        ref={ref}
        className="w-full h-full workflow-canvas cursor-default relative overflow-hidden bg-slate-950"
        onMouseDown={handleMouseDown}
        onClick={handleCanvasClickEvent}
        onMouseLeave={() => handleMouseUp()}
      >
        <div
          className="absolute inset-0 origin-top-left"
          style={{
            transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
          }}
        >
          <svg
            ref={svgRef}
            className="absolute inset-0 w-full h-full overflow-visible"
            style={{
              zIndex: Z_INDEX.CONNECTIONS,
              overflow: "visible",
            }}
            onClick={(e) => {
              if (e.target === svgRef.current) {
                handleCanvasClickEvent(e);
              }
            }}
          >
            <defs>
              <marker
                id="rectend-default"
                markerWidth="5"
                markerHeight="6"
                refX="1"
                refY="3"
                orient="auto"
                markerUnits="strokeWidth"
              >
                <rect x="0" y="0" width="5" height="6" fill="#6b7280" />
              </marker>

              <marker
                id="rectend-hovered"
                markerWidth="5"
                markerHeight="6"
                refX="1"
                refY="3"
                orient="auto"
                markerUnits="strokeWidth"
              >
                <rect x="0" y="0" width="5" height="6" fill="#f87171" />
              </marker>

              <marker
                id="rectend-active"
                markerWidth="5"
                markerHeight="6"
                refX="1"
                refY="3"
                orient="auto"
                markerUnits="strokeWidth"
              >
                <rect x="0" y="0" width="5" height="6" fill="#ef4444" />
              </marker>

              <marker
                id="arrowhead-blue"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
                markerUnits="strokeWidth"
              >
                <polygon points="0,0 0,8 8,4" fill="#3b82f6" />
              </marker>
            </defs>
            {connections.map((conn) => {
              const source = nodes.find((n) => n.id === conn.sourceNode);
              const target = nodes.find((n) => n.id === conn.targetNode);
              if (!source || !target) return null;

              const isActive =
                activeConnectionId === conn.id ||
                executingNodeId === source.id ||
                executingNodeId === target.id;

              const sourcePosition = getNodePosition(source.id);
              const targetPosition = getNodePosition(target.id);

              const pathData = generatePath(
                {
                  ...sourcePosition,
                  variant: source.variant,
                  connectionType: source.connectionType,
                },
                {
                  ...targetPosition,
                  variant: target.variant,
                  connectionType: target.connectionType,
                }
              );

              return (
                <ConnectionHover
                  key={conn.id}
                  connection={conn}
                  pathData={pathData}
                  isActive={isActive}
                  isDragging={
                    isDragSelecting ||
                    dragPendingRef.current ||
                    isAnyNodeDragging
                  }
                  onAddNode={undefined}
                  onDeleteConnection={undefined}
                  isReadOnly={isReadOnly}
                />
              );
            })}

            {/* Connection preview during drag */}
            {isDraggingConnection &&
              connectionDragStart &&
              connectionDragEnd &&
              (() => {
                const sourceNode = nodes.find(
                  (n) => n.id === connectionDragStart.nodeId
                );
                if (!sourceNode) return null;

                const startX = connectionDragStart.position.x;
                const startY = connectionDragStart.position.y;
                const endX = connectionDragEnd.x;
                const endY = connectionDragEnd.y;

                const horizontalDistance = Math.abs(endX - startX);
                const controlPointOffset = Math.min(
                  horizontalDistance * 0.8,
                  120
                );
                const dir = Math.sign(endX - startX) || 1;

                const cp1X = startX + controlPointOffset * dir;
                const cp1Y = startY;
                const cp2X = endX - controlPointOffset * dir;
                const cp2Y = endY;

                const pathData = `M ${startX} ${startY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${endX} ${endY}`;

                return (
                  <path
                    d={pathData}
                    stroke="#3b82f6"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                    fill="none"
                    markerEnd="url(#arrowhead-blue)"
                    className="pointer-events-none"
                    style={{ pointerEvents: "none" }}
                  />
                );
              })()}
          </svg>

          <div className="relative" style={{ zIndex: Z_INDEX.NODES }}>
            {nodes.map((node) => (
              <WorkflowNodeComponent
                key={node.id}
                node={node}
                isSelected={selectedNodeIds.includes(node.id)}
                isMultiSelected={
                  selectedNodeIds.length > 1 &&
                  selectedNodeIds.includes(node.id)
                }
                isRunning={isRunning}
                isExecuting={executingNodeId === node.id}
                isCompleted={completedNodeIds?.has(node.id) || false}
                onClick={(event) => onNodeSelect(node, event)}
                onDoubleClick={
                  isReadOnly ? () => {} : () => onNodeDoubleClick(node)
                }
                onPositionChange={handleNodePositionChange}
                onDragStart={handleNodeGroupDragStart}
                onDrag={handleNodeGroupDrag}
                onDragEnd={handleNodeGroupDragEnd}
                allNodes={nodes}
                connections={connections}
                onConnectionDragStart={handleConnectionDragStart}
                onConnectionDragEnd={handleConnectionDragEnd}
                isDraggingConnection={isDraggingConnection}
                isConnectionSource={connectionDragStart?.nodeId === node.id}
                isConnectionTarget={
                  connectionTargetNodeId === node.id && node.variant !== "small"
                }
                executingNodeId={executingNodeId}
                isReadOnly={isReadOnly}
              />
            ))}
          </div>

          <SelectionRectangle rect={selectionRect} isActive={isDragSelecting} />

          {showGroupBox &&
            selectedNodeIds.length > 1 &&
            !isReadOnly &&
            (() => {
              const selected = nodes.filter((n) =>
                selectedNodeIds.includes(n.id)
              );
              if (selected.length === 0) return null;

              let minLeft = Infinity;
              let minTop = Infinity;
              let maxRight = -Infinity;
              let maxBottom = -Infinity;

              const getAdjustedWidth = (node: WfNode) => {
                const width = getDynamicNodeWidth(node, connections, nodes);
                let adjusted = width;
                if (node.variant === "wide") adjusted += 16;
                return adjusted;
              };

              for (const n of selected) {
                const height =
                  n.variant === "wide"
                    ? getWideNodeHeight(n, connections, nodes)
                    : getNodeDimensions(n.variant).height;

                const adjustedWidth = getAdjustedWidth(n);

                const left = n.position.x;
                const top = n.position.y;
                const right = left + adjustedWidth;
                const bottom = top + height;

                if (left < minLeft) minLeft = left;
                if (top < minTop) minTop = top;
                if (right > maxRight) maxRight = right;
                if (bottom > maxBottom) maxBottom = bottom;
              }

              const PAD_LEFT = 0;
              const PAD_RIGHT = 4;
              const PAD_TOP = 4;
              const PAD_BOTTOM = 40;
              const left = minLeft - PAD_LEFT;
              const top = minTop - PAD_TOP;

              const width = maxRight - minLeft + PAD_LEFT + PAD_RIGHT;
              const heightBox = maxBottom - minTop + PAD_TOP + PAD_BOTTOM;

              const handleGroupDragStart = (
                clientX: number,
                clientY: number
              ) => {
                const initialPositions: Record<
                  string,
                  { x: number; y: number }
                > = {};
                const selectedIds = new Set(selectedNodeIds);
                nodes.forEach((n) => {
                  if (selectedIds.has(n.id))
                    initialPositions[n.id] = { ...n.position };
                });
                groupDragRef.current = {
                  startX: clientX,
                  startY: clientY,
                  nodes: selectedNodeIds,
                  initialPositions,
                };
              };

              const handleGroupDrag = (clientX: number, clientY: number) => {
                const dx = (clientX - groupDragRef.current.startX) / zoom;
                const dy = (clientY - groupDragRef.current.startY) / zoom;
                const selectedIds = new Set(groupDragRef.current.nodes);
                nodes.forEach((n) => {
                  if (selectedIds.has(n.id)) {
                    const init = groupDragRef.current.initialPositions[n.id];
                    if (!init) return;
                    const newPos = { x: init.x + dx, y: init.y + dy };
                    onNodePositionChange(n.id, newPos);
                  }
                });
              };

              const handleGroupDragEnd = () => {};

              return (
                <>
                  <GroupSelectionBox
                    left={left}
                    top={top}
                    width={width}
                    height={heightBox}
                    onDragStart={handleGroupDragStart}
                    onDrag={handleGroupDrag}
                    onDragEnd={handleGroupDragEnd}
                  />
                </>
              );
            })()}
        </div>

        <div className="absolute bottom-4 left-4 flex items-center gap-2">
          <div className="bg-card border rounded-lg px-3 py-2 text-sm text-muted-foreground w-[120px] text-center">
            Zoom: {Math.round(zoom * 100)}%
          </div>

          <div className="bg-card border rounded-lg p-1 flex items-center gap-1">
            <button
              type="button"
              onClick={onZoomOut}
              disabled={minZoom ? zoom <= minZoom : false}
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed text-muted-foreground"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
                <path d="M8 11h6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={onZoomIn}
              disabled={maxZoom ? zoom >= maxZoom : false}
              className="h-7 w-7 flex items-center justify-center rounded hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed text-muted-foreground"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
                <path d="M11 8v6" />
                <path d="M8 11h6" />
              </svg>
            </button>
            {zoom !== 1 && onResetZoom && (
              <button
                type="button"
                onClick={onResetZoom}
                className="h-7 w-7 flex items-center justify-center rounded hover:bg-accent text-muted-foreground"
                title="Reset zoom to 100%"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                  <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                  <path d="M8 16H3v5" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {hasNodes && !isReadOnly && (
          <div className="absolute top-10 md:top-auto md:bottom-4 left-1/2 transform -translate-x-1/2 z-50">
            <button
              type="button"
              onClick={onExecute}
              disabled={!hasNodes}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg shadow-lg font-medium transition-all",
                isExecuting
                  ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  : "bg-primary text-primary-foreground hover:bg-primary/90",
                !hasNodes && "opacity-50 cursor-not-allowed"
              )}
            >
              {isExecuting ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Execute Workflow</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  }
);

WorkflowCanvas.displayName = "WorkflowCanvas";

export default WorkflowCanvas;
