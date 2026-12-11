// Headline "status page" summary derived from the per-status service counts.
export function summarize(counts = {}) {
  const { outage = 0, degraded = 0, maintenance = 0, operational = 0 } = counts;
  const total = outage + degraded + maintenance + operational;
  if (total === 0) return { tone: 'neutral', text: 'No services registered yet' };
  if (outage > 0) return { tone: 'red', text: `Outage: ${outage} service${outage > 1 ? 's' : ''} down` };
  if (degraded > 0)
    return { tone: 'amber', text: `Partial degradation: ${degraded} service${degraded > 1 ? 's' : ''} affected` };
  if (maintenance > 0)
    return { tone: 'sky', text: `Maintenance: ${maintenance} service${maintenance > 1 ? 's' : ''} under maintenance` };
  return { tone: 'green', text: 'All systems operational' };
}

const TONES = {
  green: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  red: 'border-red-200 bg-red-50 text-red-800',
  sky: 'border-sky-200 bg-sky-50 text-sky-800',
  neutral: 'border-slate-200 bg-white text-slate-600',
};
const DOTS = {
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
  sky: 'bg-sky-500',
  neutral: 'bg-slate-400',
};

export default function StatusBanner({ counts }) {
  const { tone, text } = summarize(counts);
  return (
    <div
      role="status"
      className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium ${TONES[tone]}`}
    >
      <span className={`h-2.5 w-2.5 rounded-full ${DOTS[tone]}`} aria-hidden="true" />
      {text}
    </div>
  );
}
