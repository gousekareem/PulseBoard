import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Za-z]/, 'Needs a letter')
    .regex(/\d/, 'Needs a digit'),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  environment: z.enum(['production', 'staging', 'development']),
  description: z.string().trim().max(500).optional(),
});

export const incidentSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  description: z.string().trim().max(2000).optional(),
  service: z.string().min(1, 'Choose a service'),
  severity: z.enum(['SEV1', 'SEV2', 'SEV3']),
  assignee: z.string().optional(),
});

export const updateSchema = z.object({
  message: z.string().trim().min(1, 'Write an update').max(1000),
  status: z.string().optional(),
});
