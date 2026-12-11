import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi, incidentsApi } from '../api/endpoints';
import { updateSchema } from '../schemas/forms';
import { useToast } from '../context/ToastContext';
import { formatDate, formatDuration } from '../utils/format';
import { usePageTitle } from '../hooks/usePageTitle';
import { ConfirmDialog, ErrorState, Field, SeverityBadge, Skeleton, StatusBadge } from '../components/ui';

const NEXT = {
  open: ['investigating', 'identified'],
  investigating: ['identified'],
  identified: ['investigating'],
  resolved: ['investigating'],
};

export default function IncidentDetail() {
  const { id } = useParams();
  const qc = useQueryClient();
  const toast = useToast();
  const [confirmResolve, setConfirmResolve] = useState(false);
  const {
    data: inc,
    isLoading,
    error,
    refetch,
  } = useQuery({ queryKey: ['incident', id], queryFn: () => incidentsApi.get(id) });
  const users = useQuery({ queryKey: ['users'], queryFn: authApi.users });
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({ resolver: zodResolver(updateSchema), defaultValues: { message: '', status: '' } });

  usePageTitle(inc?.title);
  const chosenStatus = useWatch({ control, name: 'status' });

  const refresh = (data) => {
    qc.setQueryData(['incident', id], data);
    ['incidents', 'services', 'overview'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  };
  const addUpdate = useMutation({
    mutationFn: (v) => incidentsApi.addUpdate(id, { message: v.message, status: v.status || undefined }),
    onSuccess: (d) => {
      refresh(d);
      reset();
      toast('Update posted');
    },
    onError: (e) => toast(e.userMessage, 'error'),
  });
  const resolve = useMutation({
    mutationFn: () => incidentsApi.resolve(id, {}),
    onSuccess: (d) => {
      refresh(d);
      setConfirmResolve(false);
      toast('Incident resolved');
    },
    onError: (e) => {
      setConfirmResolve(false);
      toast(e.userMessage, 'error');
    },
  });
  const patch = useMutation({
    mutationFn: (b) => incidentsApi.update(id, b),
    onSuccess: (d) => {
      refresh(d);
      toast('Incident updated');
    },
    onError: (e) => toast(e.userMessage, 'error'),
  });

  if (isLoading) return <Skeleton rows={4} />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const resolved = inc.status === 'resolved';
  const duration = (inc.resolvedAt ? new Date(inc.resolvedAt) : new Date()) - new Date(inc.startedAt);

  return (
    <div className="space-y-6">
      <Link to="/incidents" className="text-sm text-indigo-600 hover:underline">
        ← All incidents
      </Link>
      <div className="card space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-semibold">{inc.title}</h1>
            <p className="text-sm text-slate-500">
              {inc.service?.name} ({inc.service?.environment}) · opened by {inc.createdBy?.name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <SeverityBadge severity={inc.severity} />
            <StatusBadge status={inc.status} />
          </div>
        </div>
        {inc.description && <p className="whitespace-pre-wrap text-sm">{inc.description}</p>}
        <dl className="grid grid-cols-2 gap-3 text-sm md:grid-cols-5">
          <div>
            <dt className="text-slate-500">Started</dt>
            <dd>{formatDate(inc.startedAt)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Resolved</dt>
            <dd>{formatDate(inc.resolvedAt)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{resolved ? 'Time to resolve' : 'Open for'}</dt>
            <dd>{formatDuration(duration)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Severity</dt>
            <dd>
              <select
                className="input py-1"
                aria-label="Severity"
                value={inc.severity}
                disabled={patch.isPending}
                onChange={(e) => patch.mutate({ severity: e.target.value })}
              >
                <option value="SEV1">SEV1</option>
                <option value="SEV2">SEV2</option>
                <option value="SEV3">SEV3</option>
              </select>
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Assignee</dt>
            <dd>
              <select
                className="input py-1"
                aria-label="Assignee"
                value={inc.assignee?._id || ''}
                disabled={patch.isPending}
                onChange={(e) => patch.mutate({ assignee: e.target.value || null })}
              >
                <option value="">Unassigned</option>
                {users.data?.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </dd>
          </div>
        </dl>
      </div>

      <section className="card" aria-label="Post update">
        <h2 className="mb-3 font-medium">{resolved ? 'Reopen incident' : 'Post an update'}</h2>
        <form onSubmit={handleSubmit((v) => addUpdate.mutate(v))} className="space-y-3" noValidate>
          <Field label="Message" error={errors.message}>
            <textarea rows={2} className="input" {...register('message')} />
          </Field>
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-48">
              <Field label={resolved ? 'Reopen as' : 'Change status (optional)'}>
                <select className="input" {...register('status')}>
                  <option value="">{resolved ? 'Select…' : 'No change'}</option>
                  {NEXT[inc.status].map((s) => (
                    <option key={s} value={s} className="capitalize">
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <button className="btn-primary" disabled={addUpdate.isPending || (resolved && !chosenStatus)}>
              {addUpdate.isPending ? 'Posting…' : resolved ? 'Reopen incident' : 'Post update'}
            </button>
            {!resolved && (
              <button type="button" className="btn-ghost" onClick={() => setConfirmResolve(true)}>
                Resolve incident
              </button>
            )}
          </div>
        </form>
      </section>

      <section aria-label="Timeline">
        <h2 className="mb-3 font-medium">Timeline</h2>
        <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
          {[...inc.timeline].reverse().map((t) => (
            <li key={t._id} className="relative">
              <span className="absolute -left-[22px] top-1.5 h-3 w-3 rounded-full bg-indigo-500" />
              <p className="text-sm">{t.message}</p>
              <p className="text-xs text-slate-500">
                {t.author?.name} · {formatDate(t.at)} {t.statusChange && <StatusBadge status={t.statusChange} />}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {confirmResolve && (
        <ConfirmDialog
          title="Resolve incident"
          confirmLabel="Resolve"
          busy={resolve.isPending}
          onCancel={() => setConfirmResolve(false)}
          onConfirm={() => resolve.mutate()}
          message="Mark this incident as resolved? The service returns to operational if it has no other open incidents."
        />
      )}
    </div>
  );
}
