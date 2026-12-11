import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';

vi.mock('../api/endpoints', () => ({
  authApi: { me: vi.fn(), login: vi.fn(), register: vi.fn(), logout: vi.fn(), users: vi.fn() },
  servicesApi: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
  incidentsApi: { list: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), addUpdate: vi.fn(), resolve: vi.fn() },
  metricsApi: { overview: vi.fn() },
}));

import { authApi, incidentsApi, metricsApi, servicesApi } from '../api/endpoints';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import ErrorBoundary from '../components/ErrorBoundary';
import Dashboard from '../pages/Dashboard';
import IncidentDetail from '../pages/IncidentDetail';
import Services from '../pages/Services';

function renderAt(path, routePath, element) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              <Route path={routePath} element={element} />
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

const admin = { id: 'u1', name: 'Ann', email: 'a@x.io', role: 'admin' };
const member = { id: 'u1', name: 'Ann', email: 'a@x.io', role: 'member' };

const incident = (over = {}) => ({
  _id: 'i1',
  title: 'Elevated 5xx',
  description: 'Errors climbing',
  severity: 'SEV2',
  status: 'investigating',
  startedAt: new Date(Date.now() - 3600_000).toISOString(),
  resolvedAt: null,
  service: { _id: 's1', name: 'Public API', environment: 'production' },
  assignee: null,
  createdBy: { name: 'Ann' },
  timeline: [
    {
      _id: 't1',
      message: 'Incident opened',
      statusChange: 'open',
      author: { name: 'Ann' },
      at: new Date().toISOString(),
    },
  ],
  ...over,
});

beforeEach(() => {
  vi.clearAllMocks();
  authApi.users.mockResolvedValue([{ id: 'u1', name: 'Ann' }]);
});

describe('Incident detail workflows', () => {
  const open = () => renderAt('/incidents/i1', '/incidents/:id', <IncidentDetail />);

  it('posts an update with a status change and confirms with a toast', async () => {
    authApi.me.mockResolvedValue(admin);
    incidentsApi.get.mockResolvedValue(incident());
    incidentsApi.addUpdate.mockResolvedValue(incident({ status: 'identified' }));
    open();

    await userEvent.type(await screen.findByLabelText('Message'), 'Root cause found');
    await userEvent.selectOptions(screen.getByLabelText(/change status/i), 'identified');
    await userEvent.click(screen.getByRole('button', { name: 'Post update' }));

    await waitFor(() =>
      expect(incidentsApi.addUpdate).toHaveBeenCalledWith('i1', { message: 'Root cause found', status: 'identified' })
    );
    expect(await screen.findByText('Update posted')).toBeInTheDocument();
  });

  it('blocks an empty update on the client', async () => {
    authApi.me.mockResolvedValue(admin);
    incidentsApi.get.mockResolvedValue(incident());
    open();
    await userEvent.click(await screen.findByRole('button', { name: 'Post update' }));
    expect(await screen.findByText('Write an update')).toBeInTheDocument();
    expect(incidentsApi.addUpdate).not.toHaveBeenCalled();
  });

  it('resolves only after the confirmation dialog', async () => {
    authApi.me.mockResolvedValue(admin);
    incidentsApi.get.mockResolvedValue(incident());
    incidentsApi.resolve.mockResolvedValue(incident({ status: 'resolved', resolvedAt: new Date().toISOString() }));
    open();

    await userEvent.click(await screen.findByRole('button', { name: 'Resolve incident' }));
    expect(incidentsApi.resolve).not.toHaveBeenCalled();
    const dialog = screen.getByRole('dialog', { name: 'Resolve incident' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Resolve' }));

    await waitFor(() => expect(incidentsApi.resolve).toHaveBeenCalledWith('i1', {}));
    expect(await screen.findByText('Incident resolved')).toBeInTheDocument();
  });

  it('reopening a resolved incident requires choosing a status first', async () => {
    authApi.me.mockResolvedValue(admin);
    incidentsApi.get.mockResolvedValue(incident({ status: 'resolved', resolvedAt: new Date().toISOString() }));
    open();

    const reopen = await screen.findByRole('button', { name: 'Reopen incident' });
    expect(reopen).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Resolve incident' })).not.toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText(/reopen as/i), 'investigating');
    expect(reopen).toBeEnabled();
  });

  it('changing severity sends a PATCH', async () => {
    authApi.me.mockResolvedValue(admin);
    incidentsApi.get.mockResolvedValue(incident());
    incidentsApi.update.mockResolvedValue(incident({ severity: 'SEV1' }));
    open();
    await userEvent.selectOptions(await screen.findByLabelText('Severity'), 'SEV1');
    await waitFor(() => expect(incidentsApi.update).toHaveBeenCalledWith('i1', { severity: 'SEV1' }));
  });
});

describe('Services permissions and search', () => {
  const page = {
    page: 1,
    pages: 1,
    total: 2,
    items: [
      {
        _id: 's1',
        name: 'Billing API',
        environment: 'production',
        status: 'operational',
        owner: { _id: 'u2', name: 'Bob' },
      },
      { _id: 's2', name: 'My Service', environment: 'staging', status: 'degraded', owner: { _id: 'u1', name: 'Ann' } },
    ],
  };
  const open = () => renderAt('/services', '/services', <Services />);

  it('a member can edit only their own service and cannot delete', async () => {
    authApi.me.mockResolvedValue(member);
    servicesApi.list.mockResolvedValue(page);
    open();
    await screen.findByText('Billing API');
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('an admin can edit and delete everything, deleting only after confirmation', async () => {
    authApi.me.mockResolvedValue(admin);
    servicesApi.list.mockResolvedValue(page);
    servicesApi.remove.mockResolvedValue(null);
    open();
    await screen.findByText('Billing API');
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2);
    await userEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    expect(servicesApi.remove).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(servicesApi.remove).toHaveBeenCalledWith('s1'));
  });

  it('search is debounced and sent to the API', async () => {
    authApi.me.mockResolvedValue(admin);
    servicesApi.list.mockResolvedValue(page);
    open();
    await screen.findByText('Billing API');
    await userEvent.type(screen.getByLabelText('Search services'), 'bill');
    await waitFor(
      () => expect(servicesApi.list).toHaveBeenLastCalledWith(expect.objectContaining({ q: 'bill', page: 1 })),
      { timeout: 2000 }
    );
    const withQuery = servicesApi.list.mock.calls.filter(([p]) => p.q === 'bill').length;
    const partial = servicesApi.list.mock.calls.filter(([p]) => p.q && p.q !== 'bill').length;
    expect(withQuery).toBeGreaterThan(0);
    expect(partial).toBe(0); // no request for 'b', 'bi', 'bil'
  });
});

describe('Dashboard', () => {
  it('shows the headline status banner, stats and uptime table', async () => {
    authApi.me.mockResolvedValue(admin);
    metricsApi.overview.mockResolvedValue({
      days: 30,
      totals: { services: 2, openIncidents: 1, resolvedInWindow: 3 },
      statusCounts: { operational: 1, degraded: 1, outage: 0, maintenance: 0 },
      openBySeverity: { SEV1: 0, SEV2: 1, SEV3: 0 },
      mttrMs: 17_100_000,
      trend: [{ date: '2026-06-01', count: 1 }],
      services: [{ id: 's1', name: 'Public API', environment: 'production', status: 'degraded', uptimePercent: 98.98 }],
    });
    renderAt('/', '/', <Dashboard />);
    expect(await screen.findByText('Partial degradation: 1 service affected')).toBeInTheDocument();
    expect(screen.getByText('4h 45m')).toBeInTheDocument();
    expect(screen.getByText('98.98%')).toBeInTheDocument();
  });
});

describe('ErrorBoundary', () => {
  it('shows a recoverable message instead of a blank page when a component throws', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Boom = () => {
      throw new Error('boom');
    };
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    spy.mockRestore();
  });
});
