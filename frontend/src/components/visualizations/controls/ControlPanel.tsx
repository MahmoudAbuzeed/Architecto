import { memo } from 'react';
import type { ControlConfig, ControlValues } from '../types';

interface ControlPanelProps {
  controls: ControlConfig[];
  values: ControlValues;
  onChange: (id: string, value: number | boolean | string) => void;
  onAction?: (action: string) => void;
}

export const ControlPanel = memo(function ControlPanel({
  controls,
  values,
  onChange,
  onAction,
}: ControlPanelProps) {
  if (controls.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-4 p-3 bg-muted/30 rounded-lg border border-border/40">
      {controls.map((control) => {
        switch (control.type) {
          case 'slider':
            return (
              <div key={control.id} className="flex flex-col gap-1.5 min-w-[140px] flex-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-muted-foreground">
                    {control.label}
                  </label>
                  <span className="text-xs font-mono text-foreground tabular-nums">
                    {values[control.id] as number}
                    {control.unit ? ` ${control.unit}` : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={control.min}
                  max={control.max}
                  step={control.step}
                  value={values[control.id] as number}
                  onChange={(e) => onChange(control.id, parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-border rounded-full appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground/60">
                  <span>{control.min}{control.unit || ''}</span>
                  <span>{control.max}{control.unit || ''}</span>
                </div>
              </div>
            );

          case 'toggle':
            return (
              <div key={control.id} className="flex items-center gap-2">
                <button
                  onClick={() => onChange(control.id, !(values[control.id] as boolean))}
                  className={`
                    relative w-9 h-5 rounded-full transition-colors duration-200
                    ${values[control.id] ? 'bg-primary' : 'bg-border'}
                  `}
                >
                  <span
                    className={`
                      absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm
                      transition-transform duration-200
                      ${values[control.id] ? 'translate-x-4' : 'translate-x-0'}
                    `}
                  />
                </button>
                <label className="text-xs font-medium text-muted-foreground">
                  {control.label}
                </label>
              </div>
            );

          case 'select':
            return (
              <div key={control.id} className="flex flex-col gap-1 min-w-[120px]">
                <label className="text-xs font-medium text-muted-foreground">
                  {control.label}
                </label>
                <select
                  value={values[control.id] as string}
                  onChange={(e) => onChange(control.id, e.target.value)}
                  className="text-xs bg-background border border-border rounded-md px-2 py-1.5 text-foreground"
                >
                  {control.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            );

          case 'button':
            return (
              <button
                key={control.id}
                onClick={() => onAction?.(control.action)}
                className="px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary rounded-md hover:bg-primary/20 transition-colors"
              >
                {control.label}
              </button>
            );

          default:
            return null;
        }
      })}
    </div>
  );
});
