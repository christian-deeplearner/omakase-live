'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { loginSchema } from '@/lib/schemas';
import { SESSION_COOKIE, signSession } from './session';

const DEMO = { email: 'operator@omakase.jp', password: 'omakase' } as const;

const EIGHT_HOURS = 60 * 60 * 8;

export interface LoginState {
  error?: string;
}

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: 'Enter a valid email and password.' };
  }

  const { email, password } = parsed.data;
  if (email !== DEMO.email || password !== DEMO.password) {
    return { error: 'Those credentials were not recognised.' };
  }

  const token = await signSession({
    sub: 'usr_operator',
    email: DEMO.email,
    role: 'operator',
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: EIGHT_HOURS,
  });

  redirect('/command');
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect('/login');
}
