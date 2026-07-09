import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import GraphCanvas from './GraphCanvas';
import type { CompareResult, GraphData } from '../types';

interface CompareViewProps {
  graph: GraphData;
  result: CompareResult;
  origin: string;
  destination: string;
}

export default function CompareView({ graph, result, origin, destination }: CompareViewProps) {
  const chartData = [
    { metric: 'Distância (km)', Puro: result.pure.metrics.distance, Ontológico: result.semantic.metrics.distance },
    { metric: 'Tempo (min)', Puro: result.pure.metrics.time, Ontológico: result.semantic.metrics.time },
    { metric: 'Custo (R$)', Puro: result.pure.metrics.cost, Ontológico: result.semantic.metrics.cost },
    { metric: 'Risco (/10)', Puro: result.pure.metrics.risk, Ontológico: result.semantic.metrics.risk },
  ];

  return (
    <div className="flex h-full w-full flex-col">
      <div className="relative flex flex-1 divide-x" style={{ borderColor: 'var(--border)' }}>
        <div className="relative flex-1">
          <GraphCanvas
            graph={graph}
            origin={origin}
            destination={destination}
            pathPure={result.pure.path}
            compact
            accentLabel="Grafo Puro — Dijkstra Clássico"
          />
          {!result.pure.error && (
            <div
              className="mono absolute bottom-2 left-2 right-2 flex justify-around rounded border px-2 py-1.5 text-xs"
              style={{ background: 'var(--bg-panel)', borderColor: 'var(--border-bright)', color: 'var(--blue)' }}
            >
              <span>{result.pure.metrics.distance}km</span>
              <span>{result.pure.metrics.time}min</span>
              <span>R${result.pure.metrics.cost}</span>
              <span>Risco {result.pure.metrics.risk}</span>
            </div>
          )}
        </div>
        <div
          className="absolute left-1/2 top-1/2 z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold"
          style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)' }}
        >
          VS
        </div>
        <div className="relative flex-1">
          <GraphCanvas
            graph={graph}
            origin={origin}
            destination={destination}
            pathSemantic={result.semantic.path}
            blockedEdgeIds={result.semantic.blocked_edges}
            compact
            accentLabel="+ Ontologia — Raciocínio Semântico"
          />
          {!result.semantic.error && (
            <div
              className="mono absolute bottom-2 left-2 right-2 flex justify-around rounded border px-2 py-1.5 text-xs"
              style={{ background: 'var(--bg-panel)', borderColor: 'var(--border-bright)', color: 'var(--teal)' }}
            >
              <span>{result.semantic.metrics.distance}km</span>
              <span>{result.semantic.metrics.time}min</span>
              <span>R${result.semantic.metrics.cost}</span>
              <span>Risco {result.semantic.metrics.risk}</span>
            </div>
          )}
          {result.semantic.error && (
            <div
              className="absolute bottom-2 left-2 right-2 rounded border px-2 py-1.5 text-center text-xs"
              style={{ background: 'var(--bg-panel)', borderColor: 'var(--red)', color: 'var(--red)' }}
            >
              {result.semantic.error}
            </div>
          )}
        </div>
      </div>

      <div className="h-48 border-t px-4 py-2" style={{ borderColor: 'var(--border)', background: 'var(--bg-panel)' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="metric" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
            <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-bright)', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Puro" fill="var(--blue)" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Ontológico" fill="var(--teal)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
