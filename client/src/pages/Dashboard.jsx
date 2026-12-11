import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { metricsApi } from '../api/endpoints';
import { formatDuration } from '../utils/format';
import { ErrorState, Skeleton, StatusBadge, EmptyState, SeverityBadge } from '../components/ui';
import StatusBanner from '../components/StatusBanner';
import { usePageTitle } from '../hooks/usePageTitle';

const Stat = ({ label, value, tone = '' }) => (
  <div className="card">
    <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
    <p className={`mt-1 text-2xl font-bold ${tone}`}>{value}</p>
  </div>
);

export default function Dashboard() {
  usePageTitle('Dashboard');
  const [days, setDays] = useState(30);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['overview', days],
    queryFn: () => metricsApi.overview(days),
    refetchInterval: 30_000,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <select
          className="input w-auto"
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          aria-label="Time window"
        >
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {isLoading && <Skeleton rows={4} />}
      {error && <ErrorState error={error} onRetry={refetch} />}

      {data && (
        <>
          <StatusBanner counts={data.statusCounts} />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Stat label="Services" value={data.totals.services} />
            <Stat
              label="Open incidents"
              value={data.totals.openIncidents}
              tone={data.totals.openIncidents ? 'text-red-600' : 'text-emerald-600'}
            />
            <Stat
              label="Open SEV1"
              value={data.openBySeverity.SEV1}
              tone={data.openBySeverity.SEV1 ? 'text-red-600' : ''}
            />
            <Stat label={`MTTR (${days}d)`} value={formatDuration(data.mttrMs)} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="card" aria-label="Incident trend">
              <h2 className="mb-3 font-medium">Incidents per day</h2>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.trend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} fontSize={11} minTickGap={20} />
                    <YAxis allowDecimals={false} fontSize={11} width={28} />
                    <Tooltip />
                    <Bar dataKey="count" name="Incidents" fill="#4f46e5" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="card" aria-label="Open incidents by severity">
              <h2 className="mb-3 font-medium">Open incidents by severity</h2>
              <ul className="space-y-2 text-sm">
                {['SEV1', 'SEV2', 'SEV3'].map((s) => (
                  <li key={s} className="flex items-center justify-between">
                    <Link
                      className="hover:opacity-80"
                      to={`/incidents?severity=${s}&status=open`}
                      aria-label={`Open ${s} incidents`}
                    >
                      <SeverityBadge severity={s} />
                    </Link>
                    <span className="font-semibold">{data.openBySeverity[s]}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-slate-500">
                {data.statusCounts.operational} operational · {data.statusCounts.degraded} degraded ·{' '}
                {data.statusCounts.outage} outage · {data.statusCounts.maintenance} maintenance
              </p>
            </section>
          </div>

          <section aria-label="Service status">
            <h2 className="mb-3 font-medium">Service status &amp; uptime ({days}d)</h2>
            {data.services.length === 0 ? (
              <EmptyState
                title="No services yet"
                hint="Add your first service to start tracking."
                action={
                  <Link className="btn-primary" to="/services">
                    Add a service
                  </Link>
                }
              />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="p-3">Service</th>
                      <th className="p-3">Env</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Uptime</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.services.map((s) => (
                      <tr key={s.id} className="border-t border-slate-100">
                        <td className="p-3 font-medium">{s.name}</td>
                        <td className="p-3 capitalize text-slate-500">{s.environment}</td>
                        <td className="p-3">
                          <StatusBadge status={s.status} />
                        </td>
                        <td className="p-3 text-right tabular-nums">{s.uptimePercent.toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
