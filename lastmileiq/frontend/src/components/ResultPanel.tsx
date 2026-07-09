import type { GraphNode, RouteResult } from '../types';
import AnimatedNumber from './AnimatedNumber';

interface ResultPanelProps {
  result: RouteResult | null;
  nodeById: Map<string, GraphNode>;
  showOntology: boolean;
  loading: boolean;
}

const IMPACT_COLOR: Record<string, string> = {
  high: 'var(--red)',
  medium: 'var(--amber)',
  low: 'var(--teal)',
};

const IMPACT_LABEL: Record<string, string> = {
  high: 'ALTA',
  medium: 'MÉDIA',
  low: 'BAIXA',
};

function MetricCard({ icon, value, unit, label, decimals }: { icon: string; value: number | null; unit: string; label: string; decimals?: number }) {
  return (
    <div className="rounded border p-2.5" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
      <div className="metric text-lg font-medium" style={{ color: value === null ? 'var(--text-muted)' : 'var(--text-primary)' }}>
        {icon} {value === null ? '--' : <><AnimatedNumber value={value} decimals={decimals} />{unit}</>}
      </div>
      <div className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>{label}</div>
    </div>
  );
}

export default function ResultPanel({ result, nodeById, showOntology, loading }: ResultPanelProps) {
  const metrics = result && !result.error ? result.metrics : null;

  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-y-auto p-4" style={{ background: 'var(--bg-panel)', borderLeft: '1px solid var(--border)' }}>
      <h2 className="display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
        Resultado
      </h2>

      <div className="grid grid-cols-2 gap-2">
        <MetricCard icon="🛣️" value={metrics?.distance ?? null} unit=" km" label="Distância" />
        <MetricCard icon="⏱️" value={metrics?.time ?? null} unit=" min" label="Tempo" />
        <MetricCard icon="💰" value={metrics?.cost ?? null} unit="" label="Custo (R$)" decimals={0} />
        <MetricCard icon="⚠️" value={metrics?.risk ?? null} unit="/10" label="Risco" />
      </div>

      {loading && <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Calculando rota…</div>}

      {!loading && !result && (
        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Selecione origem e destino no grafo (ou nos controles) e clique em "Calcular Rota".
        </div>
      )}

      {!loading && result?.error && (
        <div className="rounded border p-3 text-sm" style={{ borderColor: 'var(--red)', color: 'var(--red)', background: 'var(--bg-card)' }}>
          {result.error}
        </div>
      )}

      {!loading && result && !result.error && (
        <>
          <div>
            <h3 className="mb-1.5 text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
              Trajeto
            </h3>
            <div className="flex flex-wrap items-center gap-1 text-xs">
              {result.path.map((id, i) => (
                <span key={id} className="flex items-center gap-1">
                  <span className="rounded border px-1.5 py-0.5 mono" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)' }}>
                    {nodeById.get(id)?.short ?? id}
                  </span>
                  {i < result.path.length - 1 && <span style={{ color: 'var(--text-muted)' }}>→</span>}
                </span>
              ))}
            </div>
          </div>

          {showOntology && (
            <>
              <div>
                <h3 className="mb-1.5 text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                  Regras Ontológicas Ativas
                </h3>
                {result.active_rules.length === 0 && (
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Nenhuma regra aplicada para esta query.</div>
                )}
                <div className="flex flex-col gap-2">
                  {result.active_rules.map((rule) => (
                    <div key={rule.id} className="rounded border p-2" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                      <div className="mb-1 flex items-center gap-2">
                        <span
                          className="rounded px-1.5 py-0.5 text-[9px] font-bold"
                          style={{ background: IMPACT_COLOR[rule.impact] + '30', color: IMPACT_COLOR[rule.impact] }}
                        >
                          {IMPACT_LABEL[rule.impact]}
                        </span>
                        <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{rule.name}</span>
                      </div>
                      <div className="mono mb-1 text-[11px]" style={{ color: 'var(--purple)' }}>{rule.owl}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {rule.description} {rule.blocked_count > 0 && `(${rule.blocked_count} arestas afetadas)`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-1.5 text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                  Triplas RDF Inferidas
                </h3>
                {result.inferred_triples.length === 0 ? (
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Nenhuma tripla inferida.</div>
                ) : (
                  <div className="overflow-hidden rounded border" style={{ borderColor: 'var(--border)' }}>
                    <table className="mono w-full text-[11px]">
                      <tbody>
                        {result.inferred_triples.map((t, i) => (
                          <tr key={i} style={{ background: 'var(--bg-card)', borderTop: i > 0 ? '1px solid var(--border)' : undefined }}>
                            <td className="px-2 py-1" style={{ color: 'var(--blue)' }}>{t.subject}</td>
                            <td className="px-2 py-1" style={{ color: 'var(--text-secondary)' }}>{t.predicate}</td>
                            <td className="px-2 py-1" style={{ color: 'var(--teal)' }}>{t.object}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
