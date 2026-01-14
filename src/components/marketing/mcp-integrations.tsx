"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Network, Zap, ArrowRight, CheckCircle2 } from "lucide-react";
import WorkflowCanvas from "@/components/workflow/workflow-canvas";
import { mockMcpWorkflow } from "@/data/mock-workflow";
import type { Workflow, Node as WfNode, Position } from "@/types/workflow";
import { ZOOM_LIMITS } from "@/components/workflow/constants";

export function McpIntegrations() {
  const [workflow, setWorkflow] = useState<Workflow>(mockMcpWorkflow);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const [zoom, setZoom] = useState(workflow.uiState.zoom);
  const [pan, setPan] = useState<Position>(workflow.uiState.pan);
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleNodeSelect = useCallback((node: WfNode, event?: React.MouseEvent) => {
    if (event?.ctrlKey || event?.metaKey) {
      setSelectedNodeIds(prev => 
        prev.includes(node.id) 
          ? prev.filter(id => id !== node.id)
          : [...prev, node.id]
      );
    } else {
      setSelectedNodeId(node.id);
      setSelectedNodeIds([node.id]);
    }
  }, []);

  const handleNodeDoubleClick = useCallback((node: WfNode) => {
    // Read-only mode - no action
  }, []);

  const handleCanvasClick = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedNodeIds([]);
  }, []);

  const handleNodePositionChange = useCallback((nodeId: string, position: { x: number; y: number }) => {
    setWorkflow(prev => ({
      ...prev,
      nodes: prev.nodes.map(node => 
        node.id === nodeId ? { ...node, position } : node
      )
    }));
  }, []);

  const handlePanChange = useCallback((newPan: Position) => {
    setPan(newPan);
    setWorkflow(prev => ({
      ...prev,
      uiState: { ...prev.uiState, pan: newPan }
    }));
  }, []);

  const handleMultiSelect = useCallback((nodeIds: string[]) => {
    setSelectedNodeIds(nodeIds);
    setSelectedNodeId(nodeIds.length === 1 ? nodeIds[0] : null);
  }, []);

  const handleZoomIn = useCallback(() => {
    const newZoom = Math.min(zoom + ZOOM_LIMITS.STEP, ZOOM_LIMITS.MAX);
    setZoom(newZoom);
    setWorkflow(prev => ({
      ...prev,
      uiState: { ...prev.uiState, zoom: newZoom }
    }));
  }, [zoom]);

  const handleZoomOut = useCallback(() => {
    const newZoom = Math.max(zoom - ZOOM_LIMITS.STEP, ZOOM_LIMITS.MIN);
    setZoom(newZoom);
    setWorkflow(prev => ({
      ...prev,
      uiState: { ...prev.uiState, zoom: newZoom }
    }));
  }, [zoom]);

  const handleResetZoom = useCallback(() => {
    setZoom(ZOOM_LIMITS.DEFAULT);
  }, []);

  // No-op handlers for read-only mode

  return (
    <section id="integrations" className="py-24 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/50 to-slate-950" />
      
      <div className="container relative z-10 mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="inline-block mb-4"
          >
            <div className="p-3 rounded-full bg-cyan-500/10 border border-cyan-500/20">
              <Network className="h-8 w-8 text-cyan-400" />
            </div>
          </motion.div>
          <h2 className="mb-4 text-4xl font-bold tracking-tight text-white md:text-5xl">
            Built on the Model Context Protocol (MCP)
          </h2>
          <p className="text-xl text-muted-foreground">
            Connect to any system. Read from Airbyte, think with Gemini, act via API.
          </p>
        </motion.div>

        {/* Workflow Canvas Container */}
        <div className="relative mx-auto h-[700px] max-w-5xl rounded-lg border border-cyan-500/20 bg-slate-900/50 backdrop-blur-sm overflow-hidden">
          <WorkflowCanvas
            ref={canvasRef}
            nodes={workflow.nodes}
            connections={workflow.connections}
            zoom={zoom}
            pan={pan}
            onPanChange={handlePanChange}
            onNodeSelect={handleNodeSelect}
            onNodeDoubleClick={handleNodeDoubleClick}
            onCanvasClick={handleCanvasClick}
            onNodePositionChange={handleNodePositionChange}
            selectedNodeId={selectedNodeId}
            selectedNodeIds={selectedNodeIds}
            onMultiSelect={handleMultiSelect}
            isRunning={false}
            executingNodeId={null}
            completedNodeIds={new Set()}
            activeConnectionId={null}
            onCreateConnection={undefined}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onResetZoom={handleResetZoom}
            minZoom={ZOOM_LIMITS.MIN}
            maxZoom={ZOOM_LIMITS.MAX}
            onExecute={undefined}
            isExecuting={false}
            hasNodes={workflow.nodes.length > 0}
            isReadOnly={true}
          />
        </div>

        {/* Feature highlights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
        >
          {[
            { icon: ArrowRight, title: "Universal Protocol", desc: "Works with any system" },
            { icon: Zap, title: "Real-time Sync", desc: "Instant data updates" },
            { icon: CheckCircle2, title: "Enterprise Ready", desc: "Production-grade reliability" },
          ].map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="text-center p-6 rounded-lg border border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all"
              >
                <div className="inline-flex p-3 rounded-full bg-cyan-500/10 mb-4">
                  <Icon className="h-6 w-6 text-cyan-400" />
                </div>
                <h4 className="font-semibold text-white mb-2">{feature.title}</h4>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
