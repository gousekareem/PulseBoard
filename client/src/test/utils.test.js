import { formatDuration } from '../utils/format';
import { loginSchema, registerSchema, incidentSchema, updateSchema } from '../schemas/forms';
import { errorMessage } from '../api/client';

describe('formatDuration', () => {
  it('formats ranges', () => {
    expect(formatDuration(null)).toBe('—');
    expect(formatDuration(10_000)).toBe('<1m');
    expect(formatDuration(5 * 60_000)).toBe('5m');
    expect(formatDuration(90 * 60_000)).toBe('1h 30m');
    expect(formatDuration(26 * 3600_000)).toBe('1d 2h');
  });
});

describe('form schemas', () => {
  it('login', () => {
    expect(loginSchema.safeParse({ email: 'nope', password: '' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.io', password: 'x' }).success).toBe(true);
  });
  it('register enforces the same password policy as the server', () => {
    expect(registerSchema.safeParse({ name: 'Al', email: 'a@b.io', password: 'abcdefgh' }).success).toBe(false);
    expect(registerSchema.safeParse({ name: 'Al', email: 'a@b.io', password: 'abcdefg1' }).success).toBe(true);
  });
  it('incident + update', () => {
    expect(incidentSchema.safeParse({ title: 'ab', service: '', severity: 'SEV1' }).success).toBe(false);
    expect(incidentSchema.safeParse({ title: 'Disk full', service: 'x', severity: 'SEV1' }).success).toBe(true);
    expect(updateSchema.safeParse({ message: '  ' }).success).toBe(false);
  });
});

describe('errorMessage', () => {
  it('prefers server message, falls back sensibly', () => {
    expect(errorMessage({ response: { data: { message: 'Nope' } } })).toBe('Nope');
    expect(errorMessage({ request: {} })).toBe('Cannot reach the server');
    expect(errorMessage({ code: 'ECONNABORTED' })).toBe('Request timed out');
  });
});
