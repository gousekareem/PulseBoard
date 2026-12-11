export function formatDuration(ms) {
  if (ms === null || ms === undefined) return '—';
  const m = Math.round(ms / 60000);
  if (m < 1) return '<1m';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}

export const formatDate = (d) =>
  d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export const STATUS_STYLES = {
  operational: 'bg-emerald-100 text-emerald-800',
  degraded: 'bg-amber-100 text-amber-800',
  outage: 'bg-red-100 text-red-800',
  maintenance: 'bg-sky-100 text-sky-800',
  open: 'bg-red-100 text-red-800',
  investigating: 'bg-amber-100 text-amber-800',
  identified: 'bg-sky-100 text-sky-800',
  resolved: 'bg-emerald-100 text-emerald-800',
};
export const SEVERITY_STYLES = {
  SEV1: 'bg-red-600 text-white',
  SEV2: 'bg-orange-500 text-white',
  SEV3: 'bg-yellow-400 text-slate-900',
};

export const SEVERITY_BORDER = {
  SEV1: 'border-l-red-600',
  SEV2: 'border-l-orange-500',
  SEV3: 'border-l-yellow-400',
};
