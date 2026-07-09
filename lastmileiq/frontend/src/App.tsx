import { useMemo, useState } from 'react';
import GraphCanvas from './components/GraphCanvas';
import ControlPanel from './components/ControlPanel';
import ResultPanel from './components/ResultPanel';
import OntologyViewer from './components/OntologyViewer';
import AlgorithmStepper from './components/AlgorithmStepper';
import CompareView from './components/CompareView';
import { useGraph } from './hooks/useGraph';
import { useOntology } from './hooks/useOntology';
import type { AlgorithmStep, RouteQuery } from './types';

type ViewMode = 'graph' | 'compare';

export default function App() {
  const { graph, loadingGraph, query, setQuery, selectNode, calculate, calculating, result, error } = useGraph();
  const { classes, properties } = useOntology();

  const [showOntology, setShowOntology] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('graph');
  const [showStepper, setShowStepper] = useState(false);
  const [bottomCollapsed, setBottomCollapsed] = useState(false);
  const [stepperStep, setStepperStep] = useState<AlgorithmStep | null>(null);

  const nodeById = useMemo(() => {
    const map = new Map(graph?.nodes.map((n) => [n.id, n]) ?? []);
    return map;
  }, [graph]);

  const activeResult = showOntology ? result?.semantic ?? null : result?.pure ?? null;
  const steps = activeResult?.algorithm_steps ?? [];

  const runCalculate = (q: RouteQuery = query) => {
    setQuery(q);
    calculate(q);
  };

  const handleScenario = (q: RouteQuery) => {
    setQuery(q);
    calculate(q);
    setViewMode('graph');
  };

  return (
    <div className="flex h-screen w-screen flex-col" style={{ background: 'var(--bg-base)' }}>
      <header className="flex items-center gap-4 border-b px-4 py-2.5" style={{ borderColor: 'var(--border)', background: 'var(--bg-panel)' }}>
        <h1 className="display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          LastMileIQ
        </h1>
        <span className="mono text-xs" style={{ color: 'var(--text-secondary)' }}>Recife, PE</span>
        <div className="ml-auto flex gap-1">
          <button
            onClick={() => setViewMode('graph')}
            className="rounded px-3 py-1.5 text-xs font-medium"
            style={{ background: viewMode === 'graph' ? 'var(--bg-card)' : 'transparent', color: viewMode === 'graph' ? 'var(--blue)' : 'var(--text-secondary)', border: '1px solid ' + (viewMode === 'graph' ? 'var(--border-bright)' : 'var(--border)') }}
          >
            Grafo
          </button>
          <button
            onClick={() => setViewMode('compare')}
            disabled={!result}
            className="rounded px-3 py-1.5 text-xs font-medium disabled:opacity-30"
            style={{ background: viewMode === 'compare' ? 'var(--bg-card)' : 'transparent', color: viewMode === 'compare' ? 'var(--blue)' : 'var(--text-secondary)', border: '1px solid ' + (viewMode === 'compare' ? 'var(--border-bright)' : 'var(--border)') }}
          >
            Comparar
          </button>
          <button
            onClick={() => setShowStepper((s) => !s)}
            disabled={steps.length === 0}
            className="rounded px-3 py-1.5 text-xs font-medium disabled:opacity-30"
            style={{ background: showStepper ? 'var(--bg-card)' : 'transparent', color: showStepper ? 'var(--blue)' : 'var(--text-secondary)', border: '1px solid ' + (showStepper ? 'var(--border-bright)' : 'var(--border)') }}
          >
            Stepper
          </button>
        </div>
      </header>

      {error && (
        <div className="px-4 py-1.5 text-xs" style={{ background: 'var(--red)', color: '#1a0000' }}>
          {error}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <div className="w-[300px] shrink-0">
          <ControlPanel
            graph={graph}
            query={query}
            onChange={setQuery}
            onCalculate={() => runCalculate()}
            onSelectScenario={handleScenario}
            calculating={calculating}
            showOntology={showOntology}
            onToggleOntology={() => setShowOntology((s) => !s)}
          />
        </div>

        <div className="relative flex-1">
          {loadingGraph && (
            <div className="flex h-full w-full items-center justify-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              Carregando grafo…
            </div>
          )}
          {!loadingGraph && !graph && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-8 text-center">
              <span className="text-2xl">⚠️</span>
              <h2 className="display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                Não foi possível carregar o grafo
              </h2>
              <p className="max-w-sm text-sm" style={{ color: 'var(--text-secondary)' }}>
                Verifique se o backend está rodando em <span className="mono">http://localhost:8001</span> e
                recarregue a página.
              </p>
            </div>
          )}
          {!loadingGraph && graph && viewMode === 'graph' && (
            <GraphCanvas
              graph={graph}
              origin={query.origin}
              destination={query.destination}
              onNodeClick={selectNode}
              pathPure={!showOntology ? activeResult?.path : undefined}
              pathSemantic={showOntology ? activeResult?.path : undefined}
              blockedEdgeIds={showOntology ? activeResult?.blocked_edges : undefined}
              activeStepNode={showStepper ? stepperStep?.visiting : undefined}
              visitedNodes={showStepper ? stepperStep?.visited : undefined}
            />
          )}
          {!loadingGraph && graph && viewMode === 'compare' && result && (
            <CompareView graph={graph} result={result} origin={query.origin} destination={query.destination} />
          )}
        </div>

        <div className="w-[320px] shrink-0">
          <ResultPanel result={activeResult} nodeById={nodeById} showOntology={showOntology} loading={calculating} />
        </div>
      </div>

      <div className="shrink-0 border-t" style={{ borderColor: 'var(--border)', height: bottomCollapsed ? 32 : (showStepper ? 220 : 260) }}>
        <div className="flex items-center justify-between px-3 py-1" style={{ background: 'var(--bg-panel)' }}>
          <span className="text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            {showStepper ? 'Algoritmo de Dijkstra — Passo a Passo' : 'Ontologia e Análise do Grafo'}
          </span>
          <button onClick={() => setBottomCollapsed((c) => !c)} className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {bottomCollapsed ? '▲ Expandir' : '▼ Recolher'}
          </button>
        </div>
        {!bottomCollapsed && (
          <div style={{ height: 'calc(100% - 28px)' }}>
            {showStepper && steps.length > 0 ? (
              <AlgorithmStepper
                steps={steps}
                nodeById={nodeById}
                onStepChange={setStepperStep}
                onClose={() => setShowStepper(false)}
              />
            ) : (
              <OntologyViewer
                classes={classes}
                properties={properties}
                inferredTriples={activeResult?.inferred_triples ?? []}
                analytics={result?.analytics ?? null}
                query={query}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
