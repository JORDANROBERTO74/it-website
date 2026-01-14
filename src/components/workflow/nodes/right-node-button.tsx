"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  Loader2,
  Check,
} from "lucide-react";

interface DefaultNodeButtonProps {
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
  onConnectionDragStart?: (e: React.MouseEvent) => void;
  isDraggingConnection?: boolean;
  isConnectionSource?: boolean;
  isConnectionTarget?: boolean;
  hasChatNode?: boolean;
  hasMemoryNode?: boolean;
  hasToolNode?: boolean;
  executingNodeId?: string | null;
  connectedNodeIds?: string[];
  isReadOnly?: boolean;
}

export default function RightNodeButton({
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
  onConnectionDragStart,
  isDraggingConnection = false,
  isConnectionSource = false,
  isConnectionTarget = false,
  isReadOnly = false,
}: DefaultNodeButtonProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center pointer-events-auto w-[140px] gap-1.5 group",
        className
      )}
      style={{ pointerEvents: "none" }}
    >
      <div
        data-node="true"
        className={cn(
          "relative bg-white border-2 shadow-sm hover:shadow-md drag-handle",
          isDragging ? "cursor-grabbing" : "cursor-pointer",
          "w-16 h-16 rounded-md",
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
          className="absolute inset-0 flex items-center justify-center"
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

          {(isExecuting || isCompleted) && (
            <div className="absolute bottom-1 right-1">
              {isExecuting ? (
                <Loader2 className="w-3 h-3 animate-spin text-blue-500" />
              ) : isCompleted ? (
                <Check className="w-3 h-3 text-green-500" />
              ) : null}
            </div>
          )}
        </div>
        {!isReadOnly && (
          <div
            className={cn(
              "absolute -right-[4px] top-[30px] -translate-y-1/2 w-[8px] h-[8px] rounded-full transition-all duration-200",
              isDraggingConnection && isConnectionSource
                ? "bg-blue-500 scale-125 cursor-grabbing"
                : "bg-gray-500 hover:bg-blue-400 hover:scale-110 cursor-crosshair"
            )}
            onMouseDown={onConnectionDragStart}
            title="Drag to connect to another node"
          />
        )}
      </div>


      <span className="text-gray-700 font-medium text-center no-drag cursor-default text-xs">
        {label}
      </span>
    </div>
  );
}
