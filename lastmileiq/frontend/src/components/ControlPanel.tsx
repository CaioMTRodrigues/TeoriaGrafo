import type { DemoScenario, GraphData, GraphNode, NodeType, RouteQuery } from '../types';

const NODE_TYPE_ORDER: NodeType[] = ['distribution_center', 'hub', 'client_zone'];
const NODE_TYPE_LABEL: Record<NodeType, string> = {
  distribution_center: 'Centros de Distribuição',
  hub: 'Hubs',
  client_zone: 'Zonas Cliente',
};

function groupNodesByType(nodes: GraphNode[]) {
  return NODE_TYPE_ORDER.map((type) => ({
    type,
    label: NODE_TYPE_LABEL[type],
    nodes: nodes.filter((n) => n.type === type),
  })).filter((g) => g.nodes.length > 0);
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    label: '🌡️ Vacina Urgente',
    desc: 'Máximo de restrições — mostra o poder da ontologia',
    query: {
      origin: 'CD_RECIFE', destination: 'BOA_VIAGEM',
      product_type: 'perishable', priority: 'express',
      client_profile: 'priority', weight_function: 'time',
    },
  },
  {
    label: '📦 Entrega Econômica',
    desc: 'Minimização de custo, evitar pedágios',
    query: {
      origin: 'CD_CARUARU', destination: 'RECIFE_ANTIGO',
      product_type: 'standard', priority: 'economy',
      client_profile: 'budget', weight_function: 'cost',
    },
  },
  {
    label: '⚠️ Zona de Risco',
    desc: 'Produto frágil + cliente prioritário',
    query: {
      origin: 'CD_RECIFE', destination: 'PRAZERES',
      product_type: 'fragile', priority: 'standard',
      client_profile: 'priority', weight_function: 'composite',
    },
  },
  {
    label: '🚀 Longa Distância',
    desc: 'Caruaru → Petrolina: rota interestadual',
    query: {
      origin: 'CD_CARUARU', destination: 'NORTE_PETROLINA',
      product_type: 'standard', priority: 'standard',
      client_profile: 'standard', weight_function: 'distance',
    },
  },
];

interface ControlPanelProps {
  graph: GraphData | null;
  query: RouteQuery;
  onChange: (q: RouteQuery) => void;
  onCalculate: () => void;
  onSelectScenario: (q: RouteQuery) => void;
  calculating: boolean;
  showOntology: boolean;
  onToggleOntology: () => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </span>
      {children}
    </label>
  );
}

const selectClass =
  'w-full rounded border px-2 py-1.5 text-sm outline-none';
const selectStyle = {
  background: 'var(--bg-card)',
  borderColor: 'var(--border)',
  color: 'var(--text-primary)',
};

export default function ControlPanel({
  graph,
  query,
  onChange,
  onCalculate,
  onSelectScenario,
  calculating,
  showOntology,
  onToggleOntology,
}: ControlPanelProps) {
  const nodes = graph?.nodes ?? [];
  const nodeGroups = groupNodesByType(nodes);
  const canCalculate = !!query.origin && !!query.destination && query.origin !== query.destination;

  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-y-auto p-4" style={{ background: 'var(--bg-panel)', borderRight: '1px solid var(--border)' }}>
      <h2 className="display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
        Controles da Rota
      </h2>

      <Field label="Origem">
        <select className={selectClass} style={selectStyle} value={query.origin} onChange={(e) => onChange({ ...query, origin: e.target.value })}>
          <option value="">Selecione no grafo…</option>
          {nodeGroups.map((g) => (
            <optgroup key={g.type} label={g.label}>
              {g.nodes.map((n) => (
                <option key={n.id} value={n.id}>{n.label}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>

      <Field label="Destino">
        <select className={selectClass} style={selectStyle} value={query.destination} onChange={(e) => onChange({ ...query, destination: e.target.value })}>
          <option value="">Selecione no grafo…</option>
          {nodeGroups.map((g) => (
            <optgroup key={g.type} label={g.label}>
              {g.nodes.map((n) => (
                <option key={n.id} value={n.id}>{n.label}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>

      <Field label="Tipo de Produto">
        <select className={selectClass} style={selectStyle} value={query.product_type} onChange={(e) => onChange({ ...query, product_type: e.target.value as RouteQuery['product_type'] })}>
          <option value="standard">Padrão</option>
          <option value="perishable">Perecível</option>
          <option value="fragile">Frágil</option>
          <option value="bulky">Volumoso</option>
        </select>
      </Field>

      <Field label="Prioridade">
        <select className={selectClass} style={selectStyle} value={query.priority} onChange={(e) => onChange({ ...query, priority: e.target.value as RouteQuery['priority'] })}>
          <option value="standard">Padrão</option>
          <option value="express">Expressa</option>
          <option value="economy">Econômica</option>
        </select>
      </Field>

      <Field label="Perfil do Cliente">
        <select className={selectClass} style={selectStyle} value={query.client_profile} onChange={(e) => onChange({ ...query, client_profile: e.target.value as RouteQuery['client_profile'] })}>
          <option value="standard">Padrão</option>
          <option value="priority">Prioritário</option>
          <option value="budget">Econômico</option>
        </select>
      </Field>

      <Field label="Janela de Horário">
        <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-primary)' }}>
          <input
            type="checkbox"
            checked={!!query.time_window}
            onChange={(e) => onChange({ ...query, time_window: e.target.checked ? { start: 6, end: 22 } : null })}
          />
          Restringir horário (06h–22h)
        </label>
      </Field>

      <Field label="Função de Peso">
        <select className={selectClass} style={selectStyle} value={query.weight_function} onChange={(e) => onChange({ ...query, weight_function: e.target.value as RouteQuery['weight_function'] })}>
          <option value="distance">Distância</option>
          <option value="time">Tempo</option>
          <option value="cost">Custo</option>
          <option value="composite">Composta</option>
        </select>
      </Field>

      <button
        onClick={onToggleOntology}
        aria-pressed={showOntology}
        className="flex items-center gap-3 rounded-lg border-2 px-3.5 py-3 text-left transition-colors"
        style={{
          borderColor: showOntology ? 'var(--teal)' : 'var(--border)',
          background: showOntology ? 'color-mix(in srgb, var(--teal) 12%, var(--bg-card))' : 'var(--bg-card)',
          boxShadow: showOntology ? '0 0 0 1px var(--teal), 0 0 16px -4px var(--teal)' : 'none',
        }}
      >
        <span
          className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors"
          style={{ background: showOntology ? 'var(--teal)' : 'var(--text-muted)' }}
        >
          <span
            className="inline-block h-4.5 w-4.5 transform rounded-full bg-white transition-transform"
            style={{ transform: showOntology ? 'translateX(22px)' : 'translateX(3px)', width: 18, height: 18 }}
          />
        </span>
        <span className="flex flex-col">
          <span className="display text-sm font-bold" style={{ color: showOntology ? 'var(--teal)' : 'var(--text-primary)' }}>
            Raciocínio Ontológico
          </span>
          <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {showOntology ? 'Ativo — regras semânticas aplicadas' : 'Inativo — Dijkstra puro'}
          </span>
        </span>
      </button>

      <button
        onClick={onCalculate}
        disabled={!canCalculate || calculating}
        className="display rounded px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
        style={{ background: 'var(--blue)', color: '#031125' }}
      >
        {calculating ? 'Calculando…' : 'Calcular Rota'}
      </button>

      <div className="mt-2 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
        <h3 className="mb-2 text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
          Cenários de Demonstração
        </h3>
        <div className="flex flex-col gap-2">
          {DEMO_SCENARIOS.map((s) => (
            <button
              key={s.label}
              onClick={() => onSelectScenario(s.query)}
              className="rounded border px-2.5 py-2 text-left text-xs transition-colors hover:border-[var(--border-bright)]"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}
            >
              <div className="font-medium" style={{ color: 'var(--text-primary)' }}>{s.label}</div>
              <div style={{ color: 'var(--text-secondary)' }}>{s.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
