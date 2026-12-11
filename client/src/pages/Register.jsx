import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '../schemas/forms';
import { useAuth } from '../context/AuthContext';
import { Field } from '../components/ui';
import { usePageTitle } from '../hooks/usePageTitle';

export default function Register() {
  usePageTitle('Create account');
  const { register: signUp } = useAuth();
  const nav = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await signUp(values);
      nav('/', { replace: true });
    } catch (e) {
      (e.fieldErrors || []).forEach((fe) => fe.field && setError(fe.field, { message: fe.message }));
      setServerError(e.userMessage || 'Registration failed');
    }
  };

  return (
    <div className="mx-auto mt-16 max-w-sm px-4">
      <h1 className="mb-1 text-2xl font-bold text-indigo-700">Create account</h1>
      <p className="mb-6 text-sm text-slate-500">The first account on a fresh install becomes the admin.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4" noValidate>
        {serverError && (
          <div role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">
            {serverError}
          </div>
        )}
        <Field label="Name" error={errors.name}>
          <input className="input" autoComplete="name" {...register('name')} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input className="input" type="email" autoComplete="email" {...register('email')} />
        </Field>
        <Field label="Password" error={errors.password}>
          <input className="input" type="password" autoComplete="new-password" {...register('password')} />
        </Field>
        <button className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create account'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm">
        Already registered?{' '}
        <Link className="text-indigo-600 underline" to="/login">
          Sign in
        </Link>
      </p>
    </div>
  );
}
