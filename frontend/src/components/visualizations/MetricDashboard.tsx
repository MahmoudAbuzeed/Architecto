import { memo, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  BarChart,
  AreaChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import type { MetricDashboardConfig, MetricChart } from './types';
import { useSimulation } from './shared/useSimulation';
import { ControlPanel } from './controls/ControlPanel';
import { MetricGauge } from './shared/MetricGauge';

// ─── FORMULA EVALUATOR ──────────────────────────────────────────────────────

/**
 * Safe formula evaluator.
 * Supports simple math expressions with variable substitution.
 * Example formulas: "rps / capacity * 100", "min(rps, capacity)", "rps * 0.001"
 */
function evaluateFormula(formula: string, vars: Record<string, number>): number {
  try {
    // Replace variable names with their values
    let expr = formula;
    for (const [name, value] of Object.entries(vars)) {
      expr = expr.replace(new RegExp(`\\b${name}\\b`, 'g'), String(value));
    }

    // Support min/max/round/floor/ceil
    expr = expr.replace(/\bmin\b/g, 'Math.min');
    expr = expr.replace(/\bmax\b/g, 'Math.max');
    expr = expr.replace(/\bround\b/g, 'Math.round');
    expr = expr.replace(/\bfloor\b/g, 'Math.floor');
    expr = expr.replace(/\bceil\b/g, 'Math.ceil');
    expr = expr.replace(/\babs\b/g, 'Math.abs');

    // Validate: only allow numbers, operators, parentheses, dots, Math.*
    if (!/^[\d\s+\-*/().,%Math\w]+$/.test(expr)) {
      return 0;
    }

    const fn = new Function(`return (${expr})`);
    const result = fn();
    return typeof result === 'number' && isFinite(result) ? result : 0;
  } catch {
    return 0;
  }
}

// ─── GENERATE CHART DATA ────────────────────────────────────────────────────

function generateChartData(
  charts: MetricChart[],
  vars: Record<string, number>,
  xParam: string,
  xMin: number,
  xMax: number,
  xStep: number,
) {
  const data = [];
  for (let x = xMin; x <= xMax; x += xStep) {
    const point: Record<string, number> = { [xParam]: x };
    const localVars = { ...vars, [xParam]: x };

    for (const chart of charts) {
      point[chart.id] = evaluateFormula(chart.formula, localVars);
    }

    data.push(point);
  }
  return data;
}

// ─── CHART RENDERER ─────────────────────────────────────────────────────────

function ChartRenderer({
  chart,
  data,
  xKey,
}: {
  chart: MetricChart;
  data: Record<string, number>[];
  xKey: string;
}) {
  const commonProps = {
    data,
    margin: { top: 5, right: 10, left: 0, bottom: 5 },
  };

  const gridStroke = 'hsl(var(--border))';
  const axisStyle = { fontSize: 10, fill: 'hsl(var(--muted-foreground))' };

  return (
    <div className="flex-1 min-w-[200px]">
      <div className="flex items-center gap-1.5 mb-1.5">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: chart.color }} />
        <span className="text-[10px] font-medium text-muted-foreground">{chart.label}</span>
        {chart.yAxis && (
          <span className="text-[9px] text-muted-foreground/60">({chart.yAxis})</span>
        )}
      </div>
      <div className="h-[140px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          {chart.type === 'bar' ? (
            <BarChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} strokeOpacity={0.3} />
              <XAxis dataKey={xKey} tick={axisStyle} />
              <YAxis tick={axisStyle} width={40} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 8,
                  fontSize: 11,
                }}
              />
              <Bar dataKey={chart.id} fill={chart.color} fillOpacity={0.7} radius={[2, 2, 0, 0]} />
            </BarChart>
          ) : chart.type === 'area' ? (
            <AreaChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} strokeOpacity={0.3} />
              <XAxis dataKey={xKey} tick={axisStyle} />
              <YAxis tick={axisStyle} width={40} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 8,
                  fontSize: 11,
                }}
              />
              <Area
                dataKey={chart.id}
                stroke={chart.color}
                fill={chart.color}
                fillOpacity={0.15}
                strokeWidth={2}
              />
            </AreaChart>
          ) : (
            <LineChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} strokeOpacity={0.3} />
              <XAxis dataKey={xKey} tick={axisStyle} />
              <YAxis tick={axisStyle} width={40} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 8,
                  fontSize: 11,
                }}
              />
              <Line
                dataKey={chart.id}
                stroke={chart.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: chart.color }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

interface MetricDashboardProps {
  config: MetricDashboardConfig;
}

function MetricDashboard({ config }: MetricDashboardProps) {
  const { charts, controls, params } = config;
  const allControls = useMemo(() => [...(params || []), ...controls], [params, controls]);

  const sim = useSimulation({ controls: allControls, totalSteps: 0 });

  // Build variable map from all slider values
  const vars = useMemo(() => {
    const v: Record<string, number> = {};
    for (const c of allControls) {
      if (c.type === 'slider') {
        v[c.id] = (sim.values[c.id] as number) ?? c.default;
      }
    }
    return v;
  }, [allControls, sim.values]);

  // Find the primary X axis parameter (first slider in params)
  const xParam = params?.find((p) => p.type === 'slider');

  const chartData = useMemo(() => {
    if (!xParam || xParam.type !== 'slider') return [];
    return generateChartData(charts, vars, xParam.id, xParam.min, xParam.max, xParam.step);
  }, [charts, vars, xParam]);

  // Current values for metric gauges
  const currentMetrics = useMemo(() => {
    return charts.map((chart) => ({
      ...chart,
      value: Math.round(evaluateFormula(chart.formula, vars) * 100) / 100,
    }));
  }, [charts, vars]);

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* Current metric values */}
      <div className="flex flex-wrap gap-2">
        {currentMetrics.map((metric) => (
          <MetricGauge
            key={metric.id}
            label={metric.label}
            value={metric.value}
            unit={metric.yAxis}
            color={metric.color}
          />
        ))}
      </div>

      {/* Charts */}
      {chartData.length > 0 && (
        <div className="bg-background/50 rounded-lg border border-border/20 p-3">
          <div className="flex flex-wrap gap-4">
            {charts.map((chart) => (
              <ChartRenderer
                key={chart.id}
                chart={chart}
                data={chartData}
                xKey={xParam!.id}
              />
            ))}
          </div>

          {/* Current X value indicator */}
          {xParam && xParam.type === 'slider' && (
            <div className="mt-2 text-center">
              <span className="text-[10px] text-muted-foreground">
                Current {xParam.label}:{' '}
                <span className="font-mono font-bold text-foreground">
                  {vars[xParam.id]}
                  {xParam.unit ? ` ${xParam.unit}` : ''}
                </span>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Controls */}
      <ControlPanel
        controls={allControls}
        values={sim.values}
        onChange={sim.updateValue}
      />
    </div>
  );
}

export default memo(MetricDashboard);
