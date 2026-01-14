// Workflow data model for visual automation (n8n-like)
// All comments and names are in English, per project conventions.

export type NodeCategory =
  | "trigger"
  | "app"
  | "logic"
  | "data"
  | "utility"
  | "tool"
  | "human";

export type ExecutionMode = "sequential" | "parallel";

export interface Position {
  x: number;
  y: number;
}

export interface InputPort {
  name: string;
  type: string;
}

export interface OutputPort {
  name: string;
  type: string;
}

export interface Node {
  id: string;
  name: string;
  type: NodeCategory;
  subtype: string;
  parameters: Record<string, any>;
  position: Position;
  inputs: InputPort[];
  outputs: OutputPort[];
  icon?: React.ReactNode;
  variant?:
    | "default"
    | "trigger"
    | "circular"
    | "small"
    | "wide"
    | "left"
    | "right";
  connectionType?: "chat" | "memory" | "tool" | "none";
  parentNode?: string;
  parentGroup?: string[];
}

export interface Connection {
  id: string;
  sourceNode: string;
  sourceOutput: string;
  targetNode: string;
  targetInput: string;
}

export interface WorkflowSettings {
  executionMode: ExecutionMode;
  retryOnFail: boolean;
  maxRetries: number;
}

export interface UiState {
  zoom: number;
  pan: Position;
  selectedNode: string | null;
  selectedNodeIds: string[]; // Multiple selection support
  pendingConnection?: {
    connectionId: string;
    sourceNodeId: string;
    targetNodeId: string;
    insertionType: "connection" | "after-node"; // Type of insertion
  }; // Pending connection for adding node after connection
  pendingBottomNode?: {
    nodeId: string;
    connectionType: "chat" | "memory" | "tool";
    position: Position;
  }; // Pending bottom node for wide nodes
}

export interface WorkflowOwner {
  name: string;
  initials: string;
}

export interface WorkflowPerformance {
  views: number;
  uses: number;
  rating: number;
  prodExecutions: number;
  failedExecutions: number;
  timeSaved: number;
  avgRunTime: number;
}

export interface Workflow {
  id: string;
  name: string;
  active: boolean;
  nodes: Node[];
  connections: Connection[];
  settings: WorkflowSettings;
  uiState: UiState;
  title: string;
  description: string;
  status: "Published" | "Draft" | "Archived";
  createdAt: string;
  lastModified: string;
  industry: string;
  targetAudience: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  tags: string[];
  instances: number;
  apps: string[];
  owner: WorkflowOwner;
  performance: WorkflowPerformance;
}

export interface Execution {
  id: string;
  executionTimesTamp: Date;
  executionStatus: "success" | "error" | "running";
  executionDuration: number;
  messageErrorExecution?: string;
  name: string;
  active: boolean;
  nodes: Node[];
  connections: Connection[];
  settings: WorkflowSettings;
  uiState: UiState;
  title: string;
  description: string;
  status: "Published" | "Draft" | "Archived";
  createdAt: string;
  lastModified: string;
  industry: string;
  targetAudience: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  tags: string[];
  instances: number;
  apps: string[];
  owner: WorkflowOwner;
  performance: WorkflowPerformance;
}

export type NodeId = string;
export type ConnectionId = string;
