import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '../schemas/forms';
import { useAuth } from '../context/AuthContext';
import { Field } from '../components/ui';
import { usePageTitle } from '../hooks/usePageTitle';

export default function Login() {
  usePageTitle('Sign in');
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
      nav(loc.state?.from || '/', { replace: true });
    } catch (e) {
      setServerError(e.userMessage || 'Login failed');
    }
  };

  return (
    <div className="mx-auto mt-16 max-w-sm px-4">
      <h1 className="mb-1 text-2xl font-bold text-indigo-700">◉ PulseBoard</h1>
      <p className="mb-6 text-sm text-slate-500">Sign in to track service health and incidents.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4" noValidate>
        {serverError && (
          <div role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">
            {serverError}
          </div>
        )}
        <Field label="Email" error={errors.email}>
          <input className="input" type="email" autoComplete="email" {...register('email')} />
        </Field>
        <Field label="Password" error={errors.password}>
          <input className="input" type="password" autoComplete="current-password" {...register('password')} />
        </Field>
        <button className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        No account?{' '}
        <Link className="text-indigo-600 underline" to="/register">
          Register
        </Link>
      </p>
    </div>
  );
}
