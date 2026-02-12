export interface User {
  id: string;
  email: string;
  name: string;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export type SessionStatus = 'INTERVIEWING' | 'GENERATING' | 'COMPLETED';
export type MessageRole = 'USER' | 'ASSISTANT' | 'SYSTEM';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  sessionId: string;
  createdAt: string;
}

export interface DesignSession {
  id: string;
  title: string;
  description?: string;
  status: SessionStatus;
  userId: string;
  messages: Message[];
  design?: Design | null;
  createdAt: string;
  updatedAt: string;
  _count?: { messages: number };
}

export interface DesignComponent {
  name: string;
  type: string;
  description: string;
  technology: string;
  responsibilities: string[];
  communicatesWith: string[];
  scalingApproach?: string;
  failureMode?: string;
}

export interface DesignDiagrams {
  architecture: string;
  sequence: string;
  dataFlow: string;
}

export interface DatabaseInfo {
  name: string;
  type: string;
  purpose: string;
  schema: string;
  scalingStrategy: string;
  backupStrategy?: string;
}

export interface DatabaseDesign {
  recommendation: string;
  databases: DatabaseInfo[];
}

export interface ApiContract {
  endpoint: string;
  method: string;
  description: string;
  service: string;
  authentication?: string;
  requestBody: string;
  responseBody: string;
  errorCases?: string;
}

export interface ScalingNotes {
  strategy: string;
  bottlenecks: string[];
  caching: string;
  loadBalancing: string;
  estimatedCapacity: string;
  growthPath?: string;
}

export interface Tradeoff {
  decision: string;
  alternatives: string[];
  reasoning: string;
  risks: string;
  reversibility?: string;
}

export interface TechStack {
  frontend: string;
  backend: string;
  databases: string;
  infrastructure: string;
  monitoring: string;
  security?: string;
  cicd?: string;
  reasoning: string;
}

export interface Design {
  id: string;
  sessionId: string;
  summary: string;
  components: DesignComponent[];
  diagrams: DesignDiagrams;
  databaseDesign: DatabaseDesign;
  apiContracts: ApiContract[];
  scalingNotes: ScalingNotes;
  tradeoffs: Tradeoff[];
  techStack: TechStack;
  createdAt: string;
  updatedAt: string;
}

// ─── Templates ───────────────────────────────────────────────────────

export interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  icon?: string;
  difficulty: string;
  tags: string[];
  designJson?: Design;
  isFeatured?: boolean;
  usageCount: number;
  createdAt: string;
}

// ─── Design Scoring ──────────────────────────────────────────────────

export interface DesignScore {
  id: string;
  designId: string;
  overallScore: number;
  reliability: number;
  scalability: number;
  security: number;
  costEfficiency: number;
  maintainability: number;
  performance: number;
  feedback: Record<string, string>;
  recommendations: string[];
  createdAt: string;
}

// ─── Design Versioning ───────────────────────────────────────────────

export interface DesignVersion {
  id: string;
  version: number;
  label?: string;
  designJson?: Design;
  changeNote?: string;
  createdAt: string;
}

// ─── Public Gallery ──────────────────────────────────────────────────

export interface PublishedDesign {
  id: string;
  sessionId: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  designJson: Design;
  viewCount: number;
  forkCount: number;
  likeCount: number;
  slug: string;
  author?: { name: string };
  createdAt: string;
  updatedAt: string;
}

// ─── Export ──────────────────────────────────────────────────────────

export type ExportFormat = 'docker-compose' | 'terraform' | 'kubernetes' | 'github-actions';

export interface ExportResult {
  format: ExportFormat;
  code: string;
  filename: string;
}
