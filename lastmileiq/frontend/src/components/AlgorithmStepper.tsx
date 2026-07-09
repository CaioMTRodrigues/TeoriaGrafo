import { useEffect, useRef, useState } from 'react';
import type { AlgorithmStep, GraphNode } from '../types';

interface AlgorithmStepperProps {
  steps: AlgorithmStep[];
  nodeById: Map<string, GraphNode>;
  onStepChange: (step: AlgorithmStep | null) => void;
  onClose: () => void;
}

export default function AlgorithmStepper({ steps, nodeById, onStepChange, onClose }: AlgorithmStepperProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    onStepChange(steps[index] ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, steps]);

  useEffect(() => {
    setIndex(0);
  }, [steps]);

  useEffect(() => {
    if (!playing) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = window.setInterval(() => {
      setIndex((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speed);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [playing, speed, steps.length]);

  if (steps.length === 0) return null;
  const step = steps[index];
  const label = (id: string) => nodeById.get(id)?.short ?? id;

  return (
    <div className="flex h-full w-full flex-col gap-3 overflow-y-auto p-4" style={{ background: 'var(--bg-panel)', borderTop: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between">
        <h2 className="display text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          Passo {step.step} / {steps.length} — Visitando: <span style={{ color: 'var(--amber)' }}>{label(step.visiting)}</span>
        </h2>
        <button onClick={onClose} className="text-xs" style={{ color: 'var(--text-secondary)' }}>Fechar ✕</button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <h3 className="mb-1 text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            Distâncias Atuais
          </h3>
          <div className="mono flex flex-col gap-0.5 text-xs" style={{ color: 'var(--text-primary)' }}>
            {Object.entries(step.distances).map(([id, d]) => (
              <div key={id} className="flex justify-between">
                <span style={{ color: id === step.visiting ? 'var(--amber)' : 'var(--text-primary)' }}>{label(id)}</span>
                <span>{d}{id === step.visiting ? ' ← atual' : ''}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-1 text-[11px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            Fila de Prioridade
          </h3>
          <div className="mono flex flex-col gap-0.5 text-xs" style={{ color: 'var(--text-primary)' }}>
            {step.frontier
              .slice()
              .sort((a, b) => a[0] - b[0])
              .map(([d, id]) => (
                <div key={id} className="flex justify-between rounded px-1" style={{ background: 'var(--bg-card)' }}>
                  <span>{label(id)}</span>
                  <span>{d}</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <button
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="rounded border px-2.5 py-1 text-xs disabled:opacity-40"
          style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
        >
          ← Anterior
        </button>
        <button
          onClick={() => setPlaying((p) => !p)}
          className="rounded px-3 py-1 text-xs font-semibold"
          style={{ background: 'var(--blue)', color: '#031125' }}
        >
          {playing ? '⏸ Pausar' : '▶ Play'}
        </button>
        <button
          onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))}
          disabled={index === steps.length - 1}
          className="rounded border px-2.5 py-1 text-xs disabled:opacity-40"
          style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
        >
          Próximo →
        </button>
        <label className="ml-auto flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          Velocidade
          <input
            type="range"
            min={200}
            max={1500}
            step={100}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          />
          <span className="mono">{speed}ms</span>
        </label>
      </div>
    </div>
  );
}
