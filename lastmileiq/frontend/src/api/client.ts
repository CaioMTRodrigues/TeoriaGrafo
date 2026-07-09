import axios from 'axios';
import type {
  GraphData,
  RouteQuery,
  RouteResult,
  CompareResult,
  OntologyClass,
  OntologyProperty,
} from '../types';

const api = axios.create({ baseURL: 'http://localhost:8002' });

export const fetchGraph = (): Promise<GraphData> =>
  api.get('/graph').then((r) => r.data);

export const fetchClasses = (): Promise<OntologyClass[]> =>
  api.get('/ontology/classes').then((r) => r.data);

export const fetchProperties = (): Promise<OntologyProperty[]> =>
  api.get('/ontology/properties').then((r) => r.data);

export const routePure = (query: RouteQuery): Promise<RouteResult> =>
  api.post('/route/pure', query).then((r) => r.data);

export const routeSemantic = (query: RouteQuery): Promise<RouteResult> =>
  api.post('/route/semantic', query).then((r) => r.data);

export const routeCompare = (query: RouteQuery): Promise<CompareResult> =>
  api.post('/route/compare', query).then((r) => r.data);
