import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Cpu,
  FlaskConical,
  HardDrive,
  Image as ImageIcon,
  Info,
  Play,
  RotateCcw,
  TrendingDown,
  TrendingUp,
  Minus,
  Wifi,
} from 'lucide-react';
import Button from '../ui/Button';
import {
  CPU_PROFILES,
  DEFAULT_SIMULATION_CONFIG,
  NETWORK_PROFILES,
  SIMULATION_PRESETS,
  runPerformanceSimulation,
} from '../../simulation';
import { formatBytes, formatDuration } from '../../lib/utils';

function safeDuration(ms) {
  return typeof ms === 'number' && Number.isFinite(ms) ? formatDuration(ms) : 'Unavailable';
}

function safeBytes(bytes) {
  return typeof bytes === 'number' && Number.isFinite(bytes) ? formatBytes(bytes) : 'Unavailable';
}

function getDeltaColor(status) {
  if (status === 'improved') return 'var(--success)';
  if (status === 'slower') return 'var(--error)';
  return 'var(--text-muted)';
}

export function SimulationPanel({ metrics = null, resources = [] }) {
  const [draftConfig, setDraftConfig] = useState(DEFAULT_SIMULATION_CONFIG);
  const [appliedConfig, setAppliedConfig] = useState({
    network: 'slow-4g',
    cpu: '2x',
    cacheEnabled: false,
    lazyImages: true,
  });
  const [runCount, setRunCount] = useState(0);

  // Sync draft initially with the preview scenario so users see a meaningful modeled comparison right away,
  // while clicking "Simulate" applies any edits to draftConfig with crisp transition feedback.
  const [hasEditedDraft, setHasEditedDraft] = useState(false);
  const effectiveDraft = hasEditedDraft ? draftConfig : appliedConfig;

  const projection = useMemo(
    () => runPerformanceSimulation(metrics, resources, appliedConfig),
    [metrics, resources, appliedConfig]
  );

  const isDirty =
    effectiveDraft.network !== appliedConfig.network ||
    effectiveDraft.cpu !== appliedConfig.cpu ||
    effectiveDraft.cacheEnabled !== appliedConfig.cacheEnabled ||
    effectiveDraft.lazyImages !== appliedConfig.lazyImages;

  const updateDraft = (patch) => {
    setHasEditedDraft(true);
    setDraftConfig({ ...effectiveDraft, ...patch });
  };

  const handleSimulate = (e) => {
    e?.preventDefault();
    setAppliedConfig(effectiveDraft);
    setRunCount((c) => c + 1);
  };

  const handlePreset = (presetConfig) => {
    setHasEditedDraft(true);
    setDraftConfig(presetConfig);
    setAppliedConfig(presetConfig);
    setRunCount((c) => c + 1);
  };

  const maxLcpBarMs = Math.max(
    2500,
    projection.current.lcp || 0,
    projection.simulated.lcp || 0
  );

  const metricRows = [
    {
      id: 'ttfb',
      label: 'TTFB',
      current: safeDuration(projection.current.ttfb),
      simulated: safeDuration(projection.simulated.ttfb),
      delta: projection.deltas.ttfb,
    },
    {
      id: 'fcp',
      label: 'FCP',
      current: safeDuration(projection.current.fcp),
      simulated: safeDuration(projection.simulated.fcp),
      delta: projection.deltas.fcp,
    },
    {
      id: 'lcp',
      label: 'LCP',
      current: safeDuration(projection.current.lcp),
      simulated: safeDuration(projection.simulated.lcp),
      delta: projection.deltas.lcp,
    },
    {
      id: 'load',
      label: 'Window Load',
      current: safeDuration(projection.current.load),
      simulated: safeDuration(projection.simulated.load),
      delta: projection.deltas.load,
    },
    {
      id: 'transfer',
      label: 'Initial Transfer',
      current: safeBytes(projection.current.transferBytes),
      simulated: safeBytes(projection.simulated.transferBytes),
      delta: projection.deltas.transferBytes,
    },
    {
      id: 'requests',
      label: 'Initial Requests',
      current: String(projection.current.initialRequests),
      simulated: String(projection.simulated.initialRequests),
      delta: projection.deltas.initialRequests,
    },
  ];

  const lcpDeltaColor = getDeltaColor(projection.deltas.lcp.status);

  return (
    <div className="space-y-4">
      {/* Explicit Modeling vs Measurement Disclaimer */}
      <div
        className="rounded-lg border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono"
        style={{
          borderColor: 'color-mix(in srgb, var(--warning) 40%, transparent)',
          backgroundColor: 'color-mix(in srgb, var(--warning) 10%, var(--surface))',
        }}
      >
        <div className="flex items-start sm:items-center gap-2 text-text-secondary">
          <FlaskConical className="h-4 w-4 text-status-warning shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong className="text-text-primary">Modeled Simulation</strong> — estimates how network, CPU, caching, and lazy loading shift your measured metrics. These are mathematical projections, not live browser measurements.
          </span>
        </div>
      </div>

      {/* Main 2-Column Layout: Controls | Modeled Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Controls Card */}
        <form
          onSubmit={handleSimulate}
          className="lg:col-span-5 rounded-lg border border-border bg-surface p-5 space-y-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
            <div className="space-y-0.5">
              <h3 className="text-sm font-semibold text-text-primary">
                Simulation Conditions
              </h3>
              <p className="text-xs text-text-muted">
                Adjust environment parameters and run a modeled projection.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handlePreset(DEFAULT_SIMULATION_CONFIG)}
              title="Reset to baseline"
              className="p-1.5 rounded border border-border bg-background hover:bg-surface-hover text-text-muted hover:text-text-primary transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Quick Scenario Presets */}
          <div className="space-y-1.5">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-text-muted">
              Quick Scenarios
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SIMULATION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePreset(preset.config)}
                  className="px-2 py-1 rounded-sm border border-border bg-background hover:bg-surface-hover hover:border-border-focus text-[11px] font-mono text-text-secondary hover:text-text-primary transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Network Select */}
          <label className="block space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-mono text-text-secondary">
              <Wifi className="h-3.5 w-3.5 text-status-info" />
              Network
            </span>
            <select
              value={effectiveDraft.network}
              onChange={(e) => updateDraft({ network: e.target.value })}
              className="w-full h-9 rounded-md border border-border bg-background px-3 text-xs font-mono text-text-primary focus:outline-none focus:border-border-focus"
            >
              {NETWORK_PROFILES.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.label}
                </option>
              ))}
            </select>
          </label>

          {/* CPU Select */}
          <label className="block space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-mono text-text-secondary">
              <Cpu className="h-3.5 w-3.5 text-resource-js" />
              CPU
            </span>
            <select
              value={effectiveDraft.cpu}
              onChange={(e) => updateDraft({ cpu: e.target.value })}
              className="w-full h-9 rounded-md border border-border bg-background px-3 text-xs font-mono text-text-primary focus:outline-none focus:border-border-focus"
            >
              {CPU_PROFILES.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.label}
                </option>
              ))}
            </select>
          </label>

          {/* Toggle Switches: Cache & Lazy Loading Images */}
          <div className="space-y-2.5 pt-1">
            <label className="flex items-center justify-between gap-3 p-3 rounded-md border border-border bg-background cursor-pointer hover:border-border-focus transition-colors">
              <div className="flex items-center gap-2.5 min-w-0">
                <HardDrive className="h-4 w-4 text-status-success shrink-0" />
                <div>
                  <span className="block text-xs font-mono font-medium text-text-primary">
                    Cache
                  </span>
                  <span className="block text-[11px] text-text-muted">
                    {effectiveDraft.cacheEnabled ? 'Enabled (repeat visit)' : 'Disabled (cold cache)'}
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={effectiveDraft.cacheEnabled}
                onChange={(e) => updateDraft({ cacheEnabled: e.target.checked })}
                className="h-4 w-4 accent-status-info cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-md border border-border bg-background cursor-pointer hover:border-border-focus transition-colors">
              <div className="flex items-center gap-2.5 min-w-0">
                <ImageIcon className="h-4 w-4 text-resource-image shrink-0" />
                <div>
                  <span className="block text-xs font-mono font-medium text-text-primary">
                    Images
                  </span>
                  <span className="block text-[11px] text-text-muted">
                    {effectiveDraft.lazyImages ? 'Lazy loading enabled' : 'Load all images eagerly'}
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={effectiveDraft.lazyImages}
                onChange={(e) => updateDraft({ lazyImages: e.target.checked })}
                className="h-4 w-4 accent-status-info cursor-pointer"
              />
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            leftIcon={<Play className="h-3.5 w-3.5 fill-current" />}
            className="w-full font-mono text-xs"
          >
            {isDirty ? 'Simulate Changes' : 'Simulate'}
          </Button>
        </form>

        {/* Modeled Comparison Results Card */}
        <motion.div
          key={runCount}
          initial={{ opacity: 0.7, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="lg:col-span-7 space-y-4"
        >
          {/* Hero LCP Spotlight (CURRENT vs SIMULATED) */}
          <div className="rounded-lg border border-border bg-surface p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
                Modeled LCP Impact
              </span>
              <span
                className="px-2 py-0.5 rounded-sm border text-[11px] font-mono font-semibold font-mono-numbers"
                style={{
                  color: lcpDeltaColor,
                  borderColor: `color-mix(in srgb, ${lcpDeltaColor} 40%, transparent)`,
                  backgroundColor: `color-mix(in srgb, ${lcpDeltaColor} 12%, transparent)`,
                }}
              >
                {projection.deltas.lcp.unavailable
                  ? 'No LCP baseline'
                  : `${projection.deltas.lcp.diffFormatted} (${projection.deltas.lcp.pctFormatted})`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
              {/* Current */}
              <div className="rounded-md border border-border bg-background p-4 space-y-2">
                <span className="text-[10px] uppercase tracking-wider text-text-muted block">
                  Current (Measured)
                </span>
                <span className="text-2xl font-bold font-mono-numbers text-text-primary block">
                  {safeDuration(projection.current.lcp)}
                </span>
                <div className="h-2 rounded-full bg-surface-elevated overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(100, ((projection.current.lcp || 0) / maxLcpBarMs) * 100)}%`,
                    }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="h-full rounded-full bg-status-info"
                  />
                </div>
              </div>

              {/* Simulated */}
              <div
                className="rounded-md border p-4 space-y-2"
                style={{
                  borderColor: `color-mix(in srgb, ${lcpDeltaColor} 45%, var(--border))`,
                  backgroundColor: 'var(--background)',
                }}
              >
                <span className="text-[10px] uppercase tracking-wider text-status-warning block">
                  Simulated (Modeled)
                </span>
                <span
                  className="text-2xl font-bold font-mono-numbers block"
                  style={{ color: lcpDeltaColor === 'var(--text-muted)' ? 'var(--text-primary)' : lcpDeltaColor }}
                >
                  {safeDuration(projection.simulated.lcp)}
                </span>
                <div className="h-2 rounded-full bg-surface-elevated overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(100, ((projection.simulated.lcp || 0) / maxLcpBarMs) * 100)}%`,
                    }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{
                      backgroundColor:
                        lcpDeltaColor === 'var(--text-muted)' ? 'var(--warning)' : lcpDeltaColor,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Full Metric Comparison Table */}
          <div className="rounded-lg border border-border bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface-elevated text-[11px] text-text-muted uppercase">
                    <th className="p-3.5">Metric</th>
                    <th className="p-3.5 text-right">Current</th>
                    <th className="p-3.5 text-right">Simulated</th>
                    <th className="p-3.5 text-right">Modeled Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {metricRows.map((row) => {
                    const color = getDeltaColor(row.delta.status);
                    const TrendIcon =
                      row.delta.status === 'improved'
                        ? TrendingDown
                        : row.delta.status === 'slower'
                          ? TrendingUp
                          : Minus;
                    return (
                      <tr key={row.id} className="hover:bg-surface-elevated transition-colors">
                        <td className="p-3.5 font-semibold text-text-primary">{row.label}</td>
                        <td className="p-3.5 text-right font-mono-numbers text-text-secondary">
                          {row.current}
                        </td>
                        <td className="p-3.5 text-right font-mono-numbers font-semibold text-text-primary">
                          {row.simulated}
                        </td>
                        <td className="p-3.5 text-right">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border text-[11px] font-mono-numbers"
                            style={{
                              color,
                              borderColor: `color-mix(in srgb, ${color} 35%, transparent)`,
                              backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
                            }}
                          >
                            <TrendIcon className="h-3 w-3" />
                            {row.delta.diffFormatted}
                            {!row.delta.unavailable && row.delta.pctFormatted !== '0%'
                              ? ` (${row.delta.pctFormatted})`
                              : ''}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Transparent Modeling Factors */}
          <div className="rounded-lg border border-border bg-surface p-4 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-text-muted">
              <Info className="h-3.5 w-3.5 text-status-info" />
              <span>Model Assumptions Applied</span>
            </div>
            <ul className="space-y-1.5 text-xs text-text-secondary">
              {projection.factors.map((factor, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-status-info shrink-0" />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default SimulationPanel;
