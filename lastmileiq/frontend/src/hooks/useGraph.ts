import { useCallback, useEffect, useState } from 'react';
import { fetchGraph, routeCompare } from '../api/client';
import type { GraphData, RouteQuery, CompareResult } from '../types';

const DEFAULT_QUERY: RouteQuery = {
  origin: '',
  destination: '',
  product_type: 'standard',
  priority: 'standard',
  client_profile: 'standard',
  weight_function: 'distance',
  time_window: null,
};

export function useGraph() {
  const [graph, setGraph] = useState<GraphData | null>(null);
  const [loadingGraph, setLoadingGraph] = useState(true);
  const [query, setQuery] = useState<RouteQuery>(DEFAULT_QUERY);
  const [result, setResult] = useState<CompareResult | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchGraph()
      .then(setGraph)
      .catch(() => setError('Não foi possível carregar o grafo. O backend está rodando?'))
      .finally(() => setLoadingGraph(false));
  }, []);

  const selectNode = useCallback((nodeId: string) => {
    setQuery((prev) => {
      if (!prev.origin || (prev.origin && prev.destination)) {
        return { ...prev, origin: nodeId, destination: '' };
      }
      if (nodeId === prev.origin) return prev;
      return { ...prev, destination: nodeId };
    });
  }, []);

  const calculate = useCallback(async (q: RouteQuery) => {
    setCalculating(true);
    setError(null);
    try {
      const data = await routeCompare(q);
      setResult(data);
    } catch (e) {
      setError('Erro ao calcular rota. Verifique o backend.');
    } finally {
      setCalculating(false);
    }
  }, []);

  const reset = useCallback(() => {
    setQuery(DEFAULT_QUERY);
    setResult(null);
  }, []);

  return {
    graph,
    loadingGraph,
    query,
    setQuery,
    selectNode,
    calculate,
    calculating,
    result,
    error,
    reset,
  };
}
