import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi, incidentsApi, servicesApi } from '../api/endpoints';
import { incidentSchema } from '../schemas/forms';
import { useToast } from '../context/ToastContext';
import { formatDate, SEVERITY_BORDER } from '../utils/format';
import { useDebounce } from '../hooks/useDebounce';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  EmptyState,
  ErrorState,
  Field,
  Modal,
  Pagination,
  SeverityBadge,
  Skeleton,
  StatusBadge,
} from '../components/ui';

function NewIncident({ onClose }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [serverError, setServerError] = useState('');
  const services = useQuery({ queryKey: ['services', 'all'], queryFn: () => servicesApi.list({ limit: 100 }) });
  const users = useQuery({ queryKey: ['users'], queryFn: authApi.users });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(incidentSchema),
    defaultValues: { severity: 'SEV3', service: '', assignee: '' },
  });
  const m = useMutation({
    mutationFn: (v) => incidentsApi.create({ ...v, assignee: v.assignee || undefined }),
    onSuccess: () => {
      ['incidents', 'services', 'overview'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      toast('Incident opened');
      onClose();
    },
    onError: (e) => setServerError(e.userMessage),
  });
  return (
    <Modal title="Open incident" onClose={onClose}>
      <form onSubmit={handleSubmit((v) => m.mutate(v))} className="space-y-4" noValidate>
        {serverError && (
          <div role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">
            {serverError}
          </div>
        )}
        <Field label="Title" error={errors.title}>
          <input className="input" {...register('title')} />
        </Field>
        <Field label="Service" error={errors.service}>
          <select className="input" {...register('service')}>
            <option value="">Select a service…</option>
            {services.data?.items.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.environment})
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Severity" error={errors.severity}>
            <select className="input" {...register('severity')}>
              <option value="SEV1">SEV1 – critical</option>
              <option value="SEV2">SEV2 – major</option>
              <option value="SEV3">SEV3 – minor</option>
            </select>
          </Field>
          <Field label="Assignee">
            <select className="input" {...register('assignee')}>
              <option value="">Unassigned</option>
              {users.data?.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Description" error={errors.description}>
          <textarea rows={3} className="input" {...register('description')} />
        </Field>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" disabled={m.isPending}>
            {m.isPending ? 'Opening…' : 'Open incident'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Incidents() {
  usePageTitle('Incidents');
  const [sp, setSp] = useSearchParams();
  const [showNew, setShowNew] = useState(false);
  const f = {
    status: sp.get('status') || '',
    severity: sp.get('severity') || '',
    service: sp.get('service') || '',
    q: sp.get('q') || '',
    page: Number(sp.get('page')) || 1,
  };
  const setFilter = (k, v) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    if (k !== 'page') n.delete('page');
    setSp(n, { replace: true });
  };
  const [search, setSearch] = useState(f.q);
  const debouncedSearch = useDebounce(search, 300);
  useEffect(() => {
    if (debouncedSearch !== f.q) setFilter('q', debouncedSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);
  const params = Object.fromEntries(Object.entries({ ...f, limit: 10 }).filter(([, v]) => v !== ''));
  const services = useQuery({ queryKey: ['services', 'all'], queryFn: () => servicesApi.list({ limit: 100 }) });
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['incidents', params],
    queryFn: () => incidentsApi.list(params),
    placeholderData: (p) => p,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Incidents</h1>
        <button className="btn-primary" onClick={() => setShowNew(true)}>
          + Open incident
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          className="input w-56"
          placeholder="Search title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search incidents"
        />
        <select
          className="input w-auto"
          value={f.status}
          onChange={(e) => setFilter('status', e.target.value)}
          aria-label="Status"
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="identified">Identified</option>
          <option value="resolved">Resolved</option>
        </select>
        <select
          className="input w-auto"
          value={f.severity}
          onChange={(e) => setFilter('severity', e.target.value)}
          aria-label="Severity"
        >
          <option value="">All severities</option>
          <option>SEV1</option>
          <option>SEV2</option>
          <option>SEV3</option>
        </select>
        <select
          className="input w-auto"
          value={f.service}
          onChange={(e) => setFilter('service', e.target.value)}
          aria-label="Service"
        >
          <option value="">All services</option>
          {services.data?.items.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name} ({s.environment})
            </option>
          ))}
        </select>
      </div>

      {isLoading && <Skeleton />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {data && data.items.length === 0 && (
        <EmptyState title="No incidents found" hint="Nothing matches these filters — or all is quiet." />
      )}
      {data && data.items.length > 0 && (
        <ul
          className={`divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white ${isFetching ? 'opacity-70' : ''}`}
        >
          {data.items.map((i) => (
            <li key={i._id}>
              <Link
                to={`/incidents/${i._id}`}
                className={`flex flex-wrap items-center justify-between gap-2 border-l-4 p-3 hover:bg-slate-50 ${SEVERITY_BORDER[i.severity] || 'border-l-transparent'}`}
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{i.title}</p>
                  <p className="text-xs text-slate-500">
                    {i.service?.name} · {formatDate(i.startedAt)}
                    {i.assignee ? ` · ${i.assignee.name}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={i.severity} />
                  <StatusBadge status={i.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={(p) => setFilter('page', String(p))} />}
      {showNew && <NewIncident onClose={() => setShowNew(false)} />}
    </div>
  );
}
