import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';

vi.mock('../api/endpoints', () => ({
  authApi: { me: vi.fn(), login: vi.fn(), register: vi.fn(), logout: vi.fn(), users: vi.fn().mockResolvedValue([]) },
  servicesApi: { list: vi.fn() },
  incidentsApi: { list: vi.fn() },
  metricsApi: { overview: vi.fn() },
}));

import { authApi, incidentsApi, servicesApi } from '../api/endpoints';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { ProtectedRoute } from '../components/Layout';
import Login from '../pages/Login';
import Incidents from '../pages/Incidents';

function renderAt(path, routes) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <ToastProvider>
          <AuthProvider>{routes}</AuthProvider>
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => vi.clearAllMocks());

describe('Login page', () => {
  it('shows client-side validation errors and does not call the API', async () => {
    authApi.me.mockRejectedValue(new Error('401'));
    renderAt(
      '/login',
      <Routes>
        <Route path="/login" element={<Login />} />
      </Routes>
    );
    await userEvent.click(await screen.findByRole('button', { name: /sign in/i }));
    expect(await screen.findByText('Enter a valid email')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it('shows the server error on bad credentials', async () => {
    authApi.me.mockRejectedValue(new Error('401'));
    authApi.login.mockRejectedValue({ userMessage: 'Invalid email or password' });
    renderAt(
      '/login',
      <Routes>
        <Route path="/login" element={<Login />} />
      </Routes>
    );
    await userEvent.type(await screen.findByLabelText('Email'), 'a@b.io');
    await userEvent.type(screen.getByLabelText('Password'), 'whatever1');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });
});

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to /login', async () => {
    authApi.me.mockRejectedValue(new Error('401'));
    renderAt(
      '/secret',
      <Routes>
        <Route path="/login" element={<div>LOGIN PAGE</div>} />
        <Route
          path="/secret"
          element={
            <ProtectedRoute>
              <div>SECRET</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    );
    expect(await screen.findByText('LOGIN PAGE')).toBeInTheDocument();
    expect(screen.queryByText('SECRET')).not.toBeInTheDocument();
  });

  it('renders children for an authenticated user', async () => {
    authApi.me.mockResolvedValue({ id: '1', name: 'Ann', role: 'admin' });
    renderAt(
      '/secret',
      <Routes>
        <Route
          path="/secret"
          element={
            <ProtectedRoute>
              <div>SECRET</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    );
    expect(await screen.findByText('SECRET')).toBeInTheDocument();
  });
});

describe('Incidents list', () => {
  const base = { page: 1, pages: 1, total: 0 };
  beforeEach(() => {
    authApi.me.mockResolvedValue({ id: '1', name: 'Ann', role: 'admin' });
    servicesApi.list.mockResolvedValue({ items: [], ...base });
  });

  it('renders incidents with severity and status', async () => {
    incidentsApi.list.mockResolvedValue({
      ...base,
      total: 1,
      items: [
        {
          _id: 'i1',
          title: 'DB latency',
          severity: 'SEV1',
          status: 'open',
          startedAt: new Date().toISOString(),
          service: { name: 'Billing' },
        },
      ],
    });
    renderAt(
      '/incidents',
      <Routes>
        <Route path="/incidents" element={<Incidents />} />
      </Routes>
    );
    expect(await screen.findByText('DB latency')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /DB latency/ })).toHaveTextContent('SEV1');
  });

  it('shows an empty state', async () => {
    incidentsApi.list.mockResolvedValue({ items: [], ...base });
    renderAt(
      '/incidents',
      <Routes>
        <Route path="/incidents" element={<Incidents />} />
      </Routes>
    );
    expect(await screen.findByText('No incidents found')).toBeInTheDocument();
  });

  it('shows an error state with retry', async () => {
    incidentsApi.list.mockRejectedValueOnce({ userMessage: 'Cannot reach the server' });
    renderAt(
      '/incidents',
      <Routes>
        <Route path="/incidents" element={<Incidents />} />
      </Routes>
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server');
    incidentsApi.list.mockResolvedValue({ items: [], ...base });
    await userEvent.click(screen.getByRole('button', { name: /retry/i }));
    await waitFor(() => expect(screen.getByText('No incidents found')).toBeInTheDocument());
  });
});
