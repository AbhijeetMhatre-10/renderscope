import { formatBytes, formatDuration } from '../lib/utils';

export const NETWORK_PROFILES = [
  {
    id: 'fast',
    label: 'Fast (Broadband / Wi-Fi)',
    shortLabel: 'Fast',
    rttDeltaMs: 0,
    transferFactor: 1.0,
    description: 'Baseline broadband latency and throughput',
  },
  {
    id: 'fast-4g',
    label: 'Fast 4G',
    shortLabel: 'Fast 4G',
    rttDeltaMs: 90,
    transferFactor: 1.35,
    description: '+90ms RTT, ~1.35x transfer duration',
  },
  {
    id: 'slow-4g',
    label: 'Slow 4G',
    shortLabel: 'Slow 4G',
    rttDeltaMs: 240,
    transferFactor: 2.1,
    description: '+240ms RTT, ~2.1x transfer duration',
  },
  {
    id: '3g',
    label: '3G Cellular',
    shortLabel: '3G',
    rttDeltaMs: 420,
    transferFactor: 3.4,
    description: '+420ms RTT, ~3.4x transfer duration',
  },
];

export const CPU_PROFILES = [
  {
    id: 'normal',
    label: 'Normal (1x)',
    shortLabel: 'Normal',
    multiplier: 1,
    description: 'Baseline desktop/modern CPU execution speed',
  },
  {
    id: '2x',
    label: '2x Slowdown',
    shortLabel: '2x CPU',
    multiplier: 2,
    description: 'Mid-tier laptop or modern budget phone',
  },
  {
    id: '4x',
    label: '4x Slowdown',
    shortLabel: '4x CPU',
    multiplier: 4,
    description: 'Typical mid-tier mobile hardware',
  },
  {
    id: '6x',
    label: '6x Slowdown',
    shortLabel: '6x CPU',
    multiplier: 6,
    description: 'Constrained low-end mobile device',
  },
];

export const DEFAULT_SIMULATION_CONFIG = {
  network: 'fast',
  cpu: 'normal',
  cacheEnabled: false,
  lazyImages: false,
};

export const SIMULATION_PRESETS = [
  {
    id: 'slow-mobile',
    label: 'Slow 4G + 4x CPU',
    config: { network: 'slow-4g', cpu: '4x', cacheEnabled: false, lazyImages: false },
  },
  {
    id: 'repeat-visit',
    label: 'Repeat Visit (Cached)',
    config: { network: 'fast', cpu: 'normal', cacheEnabled: true, lazyImages: true },
  },
  {
    id: 'optimized-4g',
    label: 'Fast 4G + Lazy Images',
    config: { network: 'fast-4g', cpu: '2x', cacheEnabled: true, lazyImages: true },
  },
  {
    id: 'baseline',
    label: 'Reset Baseline',
    config: DEFAULT_SIMULATION_CONFIG,
  },
];

function validNum(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function summarizeAssets(resources = []) {
  const images = resources.filter((r) => String(r.type || '').toLowerCase() === 'image');
  const staticCacheable = resources.filter((r) =>
    ['css', 'js', 'image', 'font'].includes(String(r.type || '').toLowerCase())
  );

  // Treat the earliest image (or largest early image) as the eager LCP candidate;
  // subsequent images are modeled as deferrable below-the-fold images.
  const sortedImages = [...images].sort((a, b) => (a.startTime || 0) - (b.startTime || 0));
  const deferredImages = sortedImages.slice(1);
  const deferredImageBytes = deferredImages.reduce(
    (sum, img) => sum + (validNum(img.transferred) ?? validNum(img.decodedSize) ?? 0),
    0
  );

  const staticBytes = staticCacheable.reduce(
    (sum, res) => sum + (validNum(res.transferred) ?? validNum(res.decodedSize) ?? 0),
    0
  );

  const totalBytes = resources.reduce(
    (sum, res) => sum + (validNum(res.transferred) ?? validNum(res.decodedSize) ?? 0),
    0
  );

  return {
    totalResources: resources.length,
    totalBytes,
    staticCount: staticCacheable.length,
    staticBytes,
    deferredImageCount: deferredImages.length,
    deferredImageBytes,
  };
}

function buildDelta(currentVal, simulatedVal, formatAbs) {
  if (currentVal === null || simulatedVal === null) {
    return {
      unavailable: true,
      diffFormatted: '—',
      pctFormatted: '—',
      status: 'neutral',
    };
  }

  const diff = simulatedVal - currentVal;
  const pct = currentVal > 0 ? Math.round((diff / currentVal) * 100) : 0;
  const isNeutral = Math.abs(diff) < 1;

  const sign = diff > 0 ? '+' : diff < 0 ? '-' : '';
  return {
    unavailable: false,
    diff,
    diffFormatted: isNeutral ? '0' : `${sign}${formatAbs(Math.abs(diff))}`,
    pctFormatted: isNeutral ? '0%' : `${diff > 0 ? '+' : ''}${pct}%`,
    status: isNeutral ? 'neutral' : diff < 0 ? 'improved' : 'slower',
  };
}

/**
 * Computes a deterministic modeled performance projection from real measured
 * telemetry and user-selected network, CPU, cache, and image lazy-loading settings.
 */
export function runPerformanceSimulation(metrics = {}, resources = [], rawConfig = {}) {
  const config = { ...DEFAULT_SIMULATION_CONFIG, ...rawConfig };
  const network = NETWORK_PROFILES.find((p) => p.id === config.network) || NETWORK_PROFILES[0];
  const cpu = CPU_PROFILES.find((p) => p.id === config.cpu) || CPU_PROFILES[0];

  const assets = summarizeAssets(resources);

  const currentTtfb = validNum(metrics?.ttfb);
  const currentFcp = validNum(metrics?.fcp);
  const currentLcp = validNum(metrics?.lcp);
  const currentLoad = validNum(metrics?.load);
  const currentTransfer = validNum(metrics?.transferredBytes) ?? (assets.totalBytes > 0 ? assets.totalBytes : null);
  const currentRequests = validNum(metrics?.totalRequests) ?? resources.length;
  const jsBytes = validNum(metrics?.jsSize) ?? 0;

  // 1. CPU penalty: proportional to measured JS payload size when CPU is throttled
  // ~0.45ms parse/eval per KB of JS per extra CPU slowdown unit (capped reasonably)
  const jsKb = jsBytes / 1024;
  const extraCpuFactor = Math.max(0, cpu.multiplier - 1);
  const cpuJsPenaltyMs = Math.round(Math.min(4500, jsKb * 0.45 * extraCpuFactor));

  // 2. Cache savings: warm cache avoids re-downloading cacheable static assets
  const staticShare =
    assets.totalBytes > 0 ? Math.min(0.85, assets.staticBytes / assets.totalBytes) : 0.55;
  const cacheTransferFactor = config.cacheEnabled ? 1 - staticShare * 0.85 : 1;
  const cacheTimingFactor = config.cacheEnabled ? 1 - staticShare * 0.38 : 1;

  // 3. Image lazy-loading savings: defers non-hero images out of the initial load window
  const lazyTransferSavedBytes = config.lazyImages ? assets.deferredImageBytes : 0;
  const lazyRequestsSaved = config.lazyImages ? assets.deferredImageCount : 0;
  const lazyContentionReductionMs =
    config.lazyImages && assets.deferredImageBytes > 0
      ? Math.round(Math.min(900, (assets.deferredImageBytes / (1024 * 120)) * 95 * network.transferFactor))
      : 0;

  // Model TTFB (primarily RTT-bound; warm cache slightly reduces edge round-trip variance)
  const simTtfb =
    currentTtfb !== null
      ? Math.max(
          20,
          Math.round((currentTtfb + network.rttDeltaMs) * (config.cacheEnabled ? 0.92 : 1))
        )
      : null;

  // Model FCP (TTFB + critical asset download scaling + ~40% of JS CPU penalty)
  const simFcp =
    currentFcp !== null
      ? Math.max(
          simTtfb ?? 50,
          Math.round(
            (currentFcp * (0.45 + 0.55 * network.transferFactor) + network.rttDeltaMs * 1.1) *
              cacheTimingFactor +
              cpuJsPenaltyMs * 0.35
          )
        )
      : null;

  // Model LCP (scales with network + RTT + ~75% JS main-thread delay - lazy contention reduction)
  const simLcp =
    currentLcp !== null
      ? Math.max(
          simFcp ?? 80,
          Math.round(
            (currentLcp * (0.35 + 0.65 * network.transferFactor) + network.rttDeltaMs * 1.4) *
              cacheTimingFactor +
              cpuJsPenaltyMs * 0.75 -
              lazyContentionReductionMs * 0.45
          )
        )
      : null;

  // Model Window Load (full waterfall scaling + CPU - cache & lazy-loaded images)
  const simLoad =
    currentLoad !== null
      ? Math.max(
          simLcp ?? 100,
          Math.round(
            (currentLoad * (0.3 + 0.7 * network.transferFactor) + network.rttDeltaMs * 1.6) *
              cacheTimingFactor +
              cpuJsPenaltyMs -
              lazyContentionReductionMs
          )
        )
      : null;

  // Model Initial Transfer Size & Initial Request Count
  const simTransfer =
    currentTransfer !== null
      ? Math.max(0, Math.round(Math.max(0, currentTransfer - lazyTransferSavedBytes) * cacheTransferFactor))
      : null;

  const cachedRequestsSkipped = config.cacheEnabled ? Math.round(assets.staticCount * 0.75) : 0;
  const simRequests = Math.max(
    1,
    currentRequests - lazyRequestsSaved - cachedRequestsSkipped
  );

  // Transparent modeling breakdown explaining how estimates were derived
  const factors = [];
  if (network.id !== 'fast') {
    factors.push(
      `Network (${network.shortLabel}): +${network.rttDeltaMs}ms base RTT and ${network.transferFactor}x transfer scaling.`
    );
  } else {
    factors.push('Network (Fast): Baseline measured latency and throughput (1.0x).');
  }

  if (cpu.multiplier > 1) {
    factors.push(
      `CPU (${cpu.label}): +${formatDuration(cpuJsPenaltyMs)} modeled main-thread delay across ${formatBytes(jsBytes)} of JavaScript.`
    );
  } else {
    factors.push('CPU (Normal 1x): No artificial main-thread slowdown applied.');
  }

  if (config.cacheEnabled) {
    factors.push(
      `Browser Cache (Enabled): Models warm repeat visit skipping ~${Math.round(staticShare * 85)}% of static asset bytes (${assets.staticCount} cacheable files).`
    );
  } else {
    factors.push('Browser Cache (Disabled): Cold-cache first visit with full asset transfer.');
  }

  if (config.lazyImages) {
    factors.push(
      assets.deferredImageCount > 0
        ? `Image Lazy Loading (Enabled): Defers ${assets.deferredImageCount} non-hero image${assets.deferredImageCount === 1 ? '' : 's'} (${formatBytes(assets.deferredImageBytes)}) from initial load contention.`
        : 'Image Lazy Loading (Enabled): No secondary below-the-fold images found to defer.'
    );
  } else {
    factors.push('Image Lazy Loading (Disabled): All page images compete during initial load.');
  }

  return {
    config,
    network,
    cpu,
    current: {
      ttfb: currentTtfb,
      fcp: currentFcp,
      lcp: currentLcp,
      load: currentLoad,
      transferBytes: currentTransfer,
      initialRequests: currentRequests,
    },
    simulated: {
      ttfb: simTtfb,
      fcp: simFcp,
      lcp: simLcp,
      load: simLoad,
      transferBytes: simTransfer,
      initialRequests: simRequests,
    },
    deltas: {
      ttfb: buildDelta(currentTtfb, simTtfb, formatDuration),
      fcp: buildDelta(currentFcp, simFcp, formatDuration),
      lcp: buildDelta(currentLcp, simLcp, formatDuration),
      load: buildDelta(currentLoad, simLoad, formatDuration),
      transferBytes: buildDelta(currentTransfer, simTransfer, formatBytes),
      initialRequests: buildDelta(currentRequests, simRequests, (v) => String(Math.round(v))),
    },
    factors,
  };
}

export default runPerformanceSimulation;
