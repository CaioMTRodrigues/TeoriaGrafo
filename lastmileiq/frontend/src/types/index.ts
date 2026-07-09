export type NodeType = 'distribution_center' | 'hub' | 'client_zone';

export interface GraphNode {
  id: string;
  label: string;
  short: string;
  type: NodeType;
  x: number;
  y: number;
  lat: number;
  lng: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  distance: number;
  time: number;
  cost: number;
  risk: number;
  bidir: boolean;
  tags: string[];
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export type ProductType = 'perishable' | 'fragile' | 'bulky' | 'standard';
export type Priority = 'express' | 'standard' | 'economy';
export type ClientProfile = 'priority' | 'standard' | 'budget';
export type WeightFunction = 'distance' | 'time' | 'cost' | 'composite';

export interface RouteQuery {
  origin: string;
  destination: string;
  product_type: ProductType;
  priority: Priority;
  client_profile: ClientProfile;
  weight_function: WeightFunction;
  time_window?: { start: number; end: number } | null;
}

export interface RouteMetrics {
  distance: number;
  time: number;
  cost: number;
  risk: number;
}

export interface ActiveRule {
  id: string;
  impact: 'high' | 'medium' | 'low';
  name: string;
  owl: string;
  description: string;
  blocked_count: number;
}

export interface InferredTriple {
  subject: string;
  predicate: string;
  object: string;
}

export interface AlgorithmStep {
  step: number;
  visiting: string;
  distances: Record<string, number>;
  previous: Record<string, string>;
  visited: string[];
  frontier: [number, string][];
}

export interface RouteResult {
  path: string[];
  total_weight: number;
  metrics: RouteMetrics;
  semantic_reasons: string[];
  blocked_edges: string[];
  weight_overrides: Record<string, number>;
  active_rules: ActiveRule[];
  inferred_triples: InferredTriple[];
  algorithm_steps: AlgorithmStep[];
  error?: string;
}

export interface GraphAnalytics {
  num_nodes: number;
  num_edges: number;
  is_connected: boolean;
  density: number;
  degree_centrality: Record<string, number>;
  betweenness_centrality: Record<string, number>;
}

export interface CompareResult {
  pure: RouteResult;
  semantic: RouteResult;
  diff: RouteMetrics;
  analytics: GraphAnalytics;
}

export interface OntologyClass {
  class: string;
  parent: string | null;
  label: string | null;
}

export interface OntologyProperty {
  property: string;
  domain: string | null;
  range: string | null;
  label: string | null;
}

export interface DemoScenario {
  label: string;
  desc: string;
  query: RouteQuery;
}
