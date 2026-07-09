import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { GraphData, GraphNode } from '../types';

interface TooltipState {
  x: number;
  y: number;
  lines: string[];
}

interface GraphCanvasProps {
  graph: GraphData;
  origin?: string;
  destination?: string;
  onNodeClick?: (id: string) => void;
  pathPure?: string[];
  pathSemantic?: string[];
  blockedEdgeIds?: string[];
  activeStepNode?: string;
  visitedNodes?: string[];
  compact?: boolean;
  accentLabel?: string;
}

const TYPE_COLOR: Record<string, string> = {
  distribution_center: 'var(--blue)',
  hub: 'var(--teal)',
  client_zone: 'var(--text-secondary)',
};

function hexagonPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
  }
  return pts.join(' ');
}

function edgeKey(source: string, target: string): string {
  return [source, target].sort().join('__');
}

function pathToEdgeKeys(path?: string[]): Set<string> {
  const set = new Set<string>();
  if (!path) return set;
  for (let i = 0; i < path.length - 1; i++) {
    set.add(edgeKey(path[i], path[i + 1]));
  }
  return set;
}

export default function GraphCanvas({
  graph,
  origin,
  destination,
  onNodeClick,
  pathPure,
  pathSemantic,
  blockedEdgeIds,
  activeStepNode,
  visitedNodes,
  compact,
  accentLabel,
}: GraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gRef = useRef<SVGGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const nodeById = useMemo(() => {
    const map = new Map<string, GraphNode>();
    graph.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [graph.nodes]);

  const pureEdgeKeys = useMemo(() => pathToEdgeKeys(pathPure), [pathPure]);
  const semanticEdgeKeys = useMemo(() => pathToEdgeKeys(pathSemantic), [pathSemantic]);
  const blockedSet = useMemo(() => new Set(blockedEdgeIds ?? []), [blockedEdgeIds]);
  const visitedSet = useMemo(() => new Set(visitedNodes ?? []), [visitedNodes]);

  useEffect(() => {
    if (!svgRef.current || !gRef.current) return;
    const svg = d3.select(svgRef.current);
    const g = d3.select(gRef.current);
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
      });
    svg.call(zoom);
    return () => {
      svg.on('.zoom', null);
    };
  }, []);

  const showTooltip = (evt: React.MouseEvent, lines: string[]) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setTooltip({ x: evt.clientX - rect.left + 12, y: evt.clientY - rect.top + 12, lines });
  };

  const nodeRadius = compact ? 11 : 14;
  const boxSize = compact ? 24 : 30;

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden" style={{ background: 'var(--bg-base)' }}>
      {accentLabel && (
        <div
          className="absolute top-2 left-2 z-10 rounded px-2 py-1 text-[10px] font-semibold tracking-wide uppercase mono"
          style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-bright)', color: 'var(--text-secondary)' }}
        >
          {accentLabel}
        </div>
      )}
      <svg ref={svgRef} className="h-full w-full">
        <g ref={gRef}>
          {/* Edges */}
          {graph.edges.map((e) => {
            const s = nodeById.get(e.source);
            const t = nodeById.get(e.target);
            if (!s || !t) return null;
            const key = edgeKey(e.source, e.target);
            const isBlocked = blockedSet.has(e.id);
            const isPure = pureEdgeKeys.has(key);
            const isSemantic = semanticEdgeKeys.has(key);

            let stroke = 'var(--border)';
            let strokeWidth = 1;
            let className = '';
            let opacity = 1;

            if (isBlocked) {
              stroke = 'var(--red)';
              strokeWidth = 1.5;
              className = 'edge-flow';
              opacity = 0.85;
            }
            if (isPure) {
              stroke = 'var(--blue)';
              strokeWidth = 2.5;
            }
            if (isSemantic) {
              stroke = 'var(--teal)';
              strokeWidth = 3;
              className = 'edge-flow';
            }

            return (
              <line
                key={e.id}
                x1={s.x}
                y1={s.y}
                x2={t.x}
                y2={t.y}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeOpacity={opacity}
                className={className}
                onMouseEnter={(evt) =>
                  showTooltip(evt, [
                    `${s.short} → ${t.short}`,
                    `dist: ${e.distance}km  tempo: ${e.time}min`,
                    `custo: R$${e.cost}  risco: ${e.risk}/10`,
                    e.tags.join(', '),
                  ])
                }
                onMouseMove={(evt) => tooltip && showTooltip(evt, tooltip.lines)}
                onMouseLeave={() => setTooltip(null)}
              />
            );
          })}

          {/* Nodes */}
          {graph.nodes.map((n) => {
            const isOrigin = n.id === origin;
            const isDestination = n.id === destination;
            const isSelected = isOrigin || isDestination;
            const isActiveStep = n.id === activeStepNode;
            const isVisited = visitedSet.has(n.id);
            const color = TYPE_COLOR[n.type] ?? 'var(--text-secondary)';

            const shape = (() => {
              if (n.type === 'distribution_center') {
                return (
                  <rect
                    x={n.x - boxSize / 2}
                    y={n.y - boxSize / 2}
                    width={boxSize}
                    height={boxSize}
                    fill="var(--bg-card)"
                    stroke={color}
                    strokeWidth={2}
                  />
                );
              }
              if (n.type === 'hub') {
                return (
                  <polygon
                    points={hexagonPoints(n.x, n.y, boxSize / 2)}
                    fill="var(--bg-card)"
                    stroke={color}
                    strokeWidth={1.5}
                  />
                );
              }
              return <circle cx={n.x} cy={n.y} r={nodeRadius} fill="var(--bg-card)" stroke={color} strokeWidth={1} />;
            })();

            return (
              <g
                key={n.id}
                style={{ cursor: onNodeClick ? 'pointer' : 'default' }}
                onClick={() => onNodeClick?.(n.id)}
                onMouseEnter={(evt) =>
                  showTooltip(evt, [n.label, n.type.replace('_', ' '), `${n.lat.toFixed(4)}, ${n.lng.toFixed(4)}`])
                }
                onMouseMove={(evt) => tooltip && showTooltip(evt, tooltip.lines)}
                onMouseLeave={() => setTooltip(null)}
              >
                {isSelected && (
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={boxSize / 2 + 8}
                    fill="none"
                    stroke={isOrigin ? 'var(--blue)' : 'var(--teal)'}
                    strokeWidth={2}
                    strokeDasharray="4 3"
                    className="node-glow"
                  />
                )}
                {isActiveStep && (
                  <circle cx={n.x} cy={n.y} r={boxSize / 2 + 5} fill="none" stroke="var(--amber)" strokeWidth={2} className="pulse-dot" />
                )}
                {shape}
                {isVisited && !isSelected && (
                  <circle cx={n.x} cy={n.y} r={3} fill="var(--amber)" />
                )}
                <text
                  x={n.x}
                  y={n.y + boxSize / 2 + (compact ? 11 : 14)}
                  textAnchor="middle"
                  fontSize={compact ? 9 : 11}
                  fontFamily="var(--font-display)"
                  fill="var(--text-primary)"
                >
                  {n.short}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {tooltip && (
        <div
          className="pointer-events-none absolute z-20 rounded px-3 py-2 text-xs"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            background: 'var(--bg-panel)',
            border: '1px solid var(--border-bright)',
            color: 'var(--text-primary)',
            maxWidth: 220,
          }}
        >
          {tooltip.lines.map((line, i) => (
            <div key={i} className={i === 0 ? 'font-semibold' : 'mono text-[11px]'} style={{ color: i === 0 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
              {line}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
