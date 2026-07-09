import { useMemo, useState } from 'react';
import type { GraphAnalytics, InferredTriple, OntologyClass, OntologyProperty, RouteQuery } from '../types';

interface OntologyViewerProps {
  classes: OntologyClass[];
  properties: OntologyProperty[];
  inferredTriples: InferredTriple[];
  analytics: GraphAnalytics | null;
  query: RouteQuery;
}

type Tab = 'classes' | 'triples' | 'properties' | 'analytics';

const TABS: { id: Tab; label: string }[] = [
  { id: 'classes', label: 'Classes OWL' },
  { id: 'triples', label: 'Triplas Inferidas' },
  { id: 'properties', label: 'Propriedades' },
  { id: 'analytics', label: 'Analytics NetworkX' },
];

const PRODUCT_CLASS: Record<string, string> = {
  perishable: 'ProdutoPerecivel',
  fragile: 'ProdutoFragil',
  bulky: 'ProdutoVolumouso',
  standard: 'ProdutoPadrao',
};
const PRIORITY_CLASS: Record<string, string> = {
  express: 'EntregaExpressa',
  standard: 'EntregaPadrao',
  economy: 'EntregaEconomica',
};
const CLIENT_CLASS: Record<string, string> = {
  priority: 'ClientePrioritario',
  standard: 'ClientePadrao',
  budget: 'ClienteEconomico',
};

function ClassTree({ classes, activeClasses }: { classes: OntologyClass[]; activeClasses: Set<string> }) {
  const roots = classes.filter((c) => !c.parent);
  const childrenOf = (name: string) => classes.filter((c) => c.parent === name);

  const renderNode = (c: OntologyClass, depth: number) => {
    const active = activeClasses.has(c.class);
    return (
      <div key={c.class}>
        <div className="flex items-center gap-1.5 py-0.5" style={{ paddingLeft: depth * 16 }}>
          {active && <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full" style={{ background: 'var(--blue)' }} />}
          <span className="mono text-xs" style={{ color: active ? 'var(--blue)' : 'var(--text-primary)' }}>
            :{c.class}
          </span>
          {c.label && <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>({c.label})</span>}
        </div>
        {childrenOf(c.class).map((child) => renderNode(child, depth + 1))}
      </div>
    );
  };

  return <div>{roots.map((r) => renderNode(r, 0))}</div>;
}

export default function OntologyViewer({ classes, properties, inferredTriples, analytics, query }: OntologyViewerProps) {
  const [tab, setTab] = useState<Tab>('classes');

  const activeClasses = useMemo(() => {
    const set = new Set<string>();
    if (query.product_type) set.add(PRODUCT_CLASS[query.product_type]);
    if (query.priority) set.add(PRIORITY_CLASS[query.priority]);
    if (query.client_profile) set.add(CLIENT_CLASS[query.client_profile]);
    return set;
  }, [query]);

  return (
    <div className="flex h-full w-full flex-col" style={{ background: 'var(--bg-panel)', borderTop: '1px solid var(--border)' }}>
      <div className="flex gap-1 border-b px-3 pt-2" style={{ borderColor: 'var(--border)' }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="rounded-t px-3 py-1.5 text-xs font-medium"
            style={{
              color: tab === t.id ? 'var(--teal)' : 'var(--text-secondary)',
              borderBottom: tab === t.id ? '2px solid var(--teal)' : '2px solid transparent',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {tab === 'classes' && <ClassTree classes={classes} activeClasses={activeClasses} />}

        {tab === 'triples' && (
          inferredTriples.length === 0 ? (
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Calcule uma rota semântica para ver as triplas inferidas.</div>
          ) : (
            <table className="mono w-full text-xs">
              <thead>
                <tr style={{ color: 'var(--text-secondary)' }}>
                  <th className="px-2 py-1 text-left font-medium">sujeito</th>
                  <th className="px-2 py-1 text-left font-medium">predicado</th>
                  <th className="px-2 py-1 text-left font-medium">objeto</th>
                </tr>
              </thead>
              <tbody>
                {inferredTriples.map((t, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? 'var(--bg-card)' : 'transparent' }}>
                    <td className="px-2 py-1" style={{ color: 'var(--blue)' }}>{t.subject}</td>
                    <td className="px-2 py-1" style={{ color: 'var(--text-secondary)' }}>{t.predicate}</td>
                    <td className="px-2 py-1" style={{ color: 'var(--teal)' }}>{t.object}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}

        {tab === 'properties' && (
          <table className="mono w-full text-xs">
            <thead>
              <tr style={{ color: 'var(--text-secondary)' }}>
                <th className="px-2 py-1 text-left font-medium">propriedade</th>
                <th className="px-2 py-1 text-left font-medium">domain</th>
                <th className="px-2 py-1 text-left font-medium">range</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((p, i) => (
                <tr key={p.property} style={{ background: i % 2 === 0 ? 'var(--bg-card)' : 'transparent' }}>
                  <td className="px-2 py-1" style={{ color: 'var(--purple)' }}>{p.property}</td>
                  <td className="px-2 py-1" style={{ color: 'var(--text-primary)' }}>{p.domain ?? '—'}</td>
                  <td className="px-2 py-1" style={{ color: 'var(--text-primary)' }}>{p.range ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'analytics' && (
          analytics ? (
            <div className="flex flex-col gap-3">
              <div className="mono flex gap-6 text-xs" style={{ color: 'var(--text-primary)' }}>
                <span>Nós: {analytics.num_nodes}</span>
                <span>Arestas: {analytics.num_edges}</span>
                <span>Conectado: {analytics.is_connected ? '✓' : '✗'}</span>
                <span>Densidade: {analytics.density}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="mb-1 text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                    Top 5 Degree Centrality
                  </h4>
                  <div className="mono flex flex-col gap-0.5 text-xs" style={{ color: 'var(--text-primary)' }}>
                    {Object.entries(analytics.degree_centrality).map(([id, v], i) => (
                      <div key={id} className="flex justify-between">
                        <span>{i + 1}. {id}</span>
                        <span>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="mb-1 text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                    Top 5 Betweenness Centrality
                  </h4>
                  <div className="mono flex flex-col gap-0.5 text-xs" style={{ color: 'var(--text-primary)' }}>
                    {Object.entries(analytics.betweenness_centrality).map(([id, v], i) => (
                      <div key={id} className="flex justify-between">
                        <span>{i + 1}. {id}</span>
                        <span>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Calcule uma rota para ver as métricas do grafo.</div>
          )
        )}
      </div>
    </div>
  );
}
