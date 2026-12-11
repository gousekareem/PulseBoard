import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { servicesApi } from '../api/endpoints';
import { serviceSchema } from '../schemas/forms';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Field,
  Modal,
  Pagination,
  Skeleton,
  StatusBadge,
} from '../components/ui';

function ServiceForm({ initial, onClose }) {
  const qc = useQueryClient();
  const toast = useToast();
  const editing = Boolean(initial);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: initial?.name || '',
      environment: initial?.environment || 'production',
      description: initial?.description || '',
    },
  });
  const [serverError, setServerError] = useState('');
  const m = useMutation({
    mutationFn: (v) => (editing ? servicesApi.update(initial._id, v) : servicesApi.create(v)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['services'] });
      qc.invalidateQueries({ queryKey: ['overview'] });
      toast(editing ? 'Service updated' : 'Service created');
      onClose();
    },
    onError: (e) => setServerError(e.userMessage),
  });
  return (
    <Modal title={editing ? 'Edit service' : 'New service'} onClose={onClose}>
      <form onSubmit={handleSubmit((v) => m.mutate(v))} className="space-y-4" noValidate>
        {serverError && (
          <div role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">
            {serverError}
          </div>
        )}
        <Field label="Name" error={errors.name}>
          <input className="input" {...register('name')} />
        </Field>
        <Field label="Environment" error={errors.environment}>
          <select className="input" {...register('environment')}>
            <option value="production">Production</option>
            <option value="staging">Staging</option>
            <option value="development">Development</option>
          </select>
        </Field>
        <Field label="Description" error={errors.description}>
          <textarea rows={3} className="input" {...register('description')} />
        </Field>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" disabled={m.isPending}>
            {m.isPending ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Services() {
  usePageTitle('Services');
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
  const [filters, setFilters] = useState({ q: '', environment: '', status: '', page: 1 });
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [editor, setEditor] = useState(null); // null | 'new' | service
  const [toDelete, setToDelete] = useState(null);
  const params = Object.fromEntries(
    Object.entries({ ...filters, q: debouncedSearch, limit: 10 }).filter(([, v]) => v !== '')
  );
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['services', params],
    queryFn: () => servicesApi.list(params),
    placeholderData: (p) => p,
  });

  const del = useMutation({
    mutationFn: (id) => servicesApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['services'] });
      qc.invalidateQueries({ queryKey: ['overview'] });
      toast('Service deleted');
      setToDelete(null);
    },
    onError: (e) => {
      toast(e.userMessage, 'error');
      setToDelete(null);
    },
  });
  const set = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value, page: 1 }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Services</h1>
        <button className="btn-primary" onClick={() => setEditor('new')}>
          + New service
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          className="input w-56"
          placeholder="Search name…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setFilters((f) => ({ ...f, page: 1 }));
          }}
          aria-label="Search services"
        />
        <select
          className="input w-auto"
          value={filters.environment}
          onChange={set('environment')}
          aria-label="Environment"
        >
          <option value="">All environments</option>
          <option value="production">Production</option>
          <option value="staging">Staging</option>
          <option value="development">Development</option>
        </select>
        <select className="input w-auto" value={filters.status} onChange={set('status')} aria-label="Status">
          <option value="">All statuses</option>
          <option value="operational">Operational</option>
          <option value="degraded">Degraded</option>
          <option value="outage">Outage</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </div>

      {isLoading && <Skeleton />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {data && data.items.length === 0 && (
        <EmptyState title="No services found" hint="Create one or adjust the filters." />
      )}
      {data && data.items.length > 0 && (
        <div
          className={`overflow-x-auto rounded-lg border border-slate-200 bg-white ${isFetching ? 'opacity-70' : ''}`}
        >
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Environment</th>
                <th className="p-3">Status</th>
                <th className="p-3">Owner</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((s) => {
                const canEdit = isAdmin || s.owner?._id === user.id;
                return (
                  <tr key={s._id} className="border-t border-slate-100">
                    <td className="p-3">
                      <p className="font-medium">{s.name}</p>
                      {s.description && <p className="text-xs text-slate-500">{s.description}</p>}
                    </td>
                    <td className="p-3 capitalize">{s.environment}</td>
                    <td className="p-3">
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="p-3">{s.owner?.name}</td>
                    <td className="p-3 text-right space-x-2">
                      {canEdit && (
                        <button className="btn-ghost" onClick={() => setEditor(s)}>
                          Edit
                        </button>
                      )}
                      {isAdmin && (
                        <button className="btn-ghost text-red-600" onClick={() => setToDelete(s)}>
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {data && (
        <Pagination page={data.page} pages={data.pages} onChange={(page) => setFilters((f) => ({ ...f, page }))} />
      )}

      {editor && <ServiceForm initial={editor === 'new' ? null : editor} onClose={() => setEditor(null)} />}
      {toDelete && (
        <ConfirmDialog
          title="Delete service"
          confirmLabel="Delete"
          busy={del.isPending}
          onCancel={() => setToDelete(null)}
          onConfirm={() => del.mutate(toDelete._id)}
          message={`Delete "${toDelete.name}" and all of its resolved incident history? This cannot be undone.`}
        />
      )}
    </div>
  );
}
