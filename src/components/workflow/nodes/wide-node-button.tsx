"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface WideNodeButtonProps {
  onClick?: (event?: React.MouseEvent) => void;
  onDoubleClick?: () => void;
  label: string;
  icon?: React.ReactNode;
  iconColor?: string;
  isSelected?: boolean;
  isRunning?: boolean;
  isExecuting?: boolean;
  isCompleted?: boolean;
  isDragging?: boolean;
  isMultiSelected?: boolean;
  className?: string;
  disableClick?: boolean;
  hasChatNode?: boolean;
  hasMemoryNode?: boolean;
  hasToolNode?: boolean;
  onConnectionDragStart?: (e: React.MouseEvent) => void;
  isDraggingConnection?: boolean;
  isConnectionSource?: boolean;
  isConnectionTarget?: boolean;
  connectedNodesExecuting?: boolean;
  executingNodeId?: string | null;
  connectedNodeIds?: string[];
  isReadOnly?: boolean;
}

export default function WideNodeButton({
  onClick,
  onDoubleClick,
  label,
  icon,
  iconColor = "text-gray-600",
  isSelected = false,
  isRunning = false,
  isExecuting = false,
  isCompleted = false,
  isDragging = false,
  isMultiSelected = false,
  className,
  disableClick = false,
  isConnectionTarget = false,
  executingNodeId = null,
  connectedNodeIds = [],
}: WideNodeButtonProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center pointer-events-auto w-[204px]",
        className
      )}
      style={{ pointerEvents: "none" }}
    >
      <div className="flex flex-col items-center group">
        <div
          data-node="true"
          className={cn(
            "relative bg-white border-2 shadow-sm hover:shadow-md drag-handle",
            isDragging ? "cursor-grabbing" : "cursor-pointer",
            "w-32 h-16 rounded-md",
            isExecuting && "border-blue-500",
            !isExecuting && !isCompleted && "border-gray-300",
            isSelected &&
              "border-gray-400 shadow-md ring-2 ring-gray-200 ring-offset-1",
            isMultiSelected && "ring-2 ring-gray-200 ring-offset-1",
            isRunning && "animate-pulse",
            isConnectionTarget &&
              "border-gray-300 shadow-md ring-2 ring-gray-200 ring-offset-1"
          )}
          style={{ pointerEvents: "auto" }}
        >
          <div
            className="absolute inset-0 flex p-2 justify-between items-center gap-2"
            data-icon-area="true"
            onClick={(e) => {
              e.stopPropagation();
              if (disableClick) return;
              onClick?.(e);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onDoubleClick?.();
            }}
          >
            <div className={cn(iconColor, "w-5 h-5")}>{icon}</div>
            <div className="text-gray-700 font-medium text-xs flex-1">
              {label}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
