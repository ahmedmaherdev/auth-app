'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogIn } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks/redux';
import { signIn, clearError } from '@/lib/redux/slices/authSlice';
import { useFormValidation, hasErrors } from '@/lib/hooks/useFormValidation';
import { validateEmail, validateRequired } from '@/lib/utils/validation';
import { Button } from '@/lib/components/atoms/Button';
import { Input } from '@/lib/components/atoms/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/lib/components/atoms/Card';

interface FormValues {
  email: string;
  password: string;
  [key: string]: string;
}

export default function SignInPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((state) => state.auth);

  const { values, errors, touched, handleChange, handleBlur, validateAll, isValid } =
    useFormValidation<FormValues>(
      { email: '', password: '' },
      { email: validateEmail, password: (v) => validateRequired(v, 'Password') },
    );

  const withErrorReset =
    (field: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement>) => {
      if (error) dispatch(clearError());
      handleChange(field)(e);
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(clearError());

    if (hasErrors(validateAll())) return;

    const result = await dispatch(signIn(values));
    if (signIn.fulfilled.match(result)) {
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <LogIn className="mx-auto h-10 w-10 text-primary mb-2" />
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={withErrorReset('email')}
              onBlur={handleBlur('email')}
              error={touched.email ? errors.email : undefined}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={withErrorReset('password')}
              onBlur={handleBlur('password')}
              error={touched.password ? errors.password : undefined}
            />

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button
              type="submit"
              className="w-full"
              loading={status === 'loading'}
              disabled={!isValid}
            >
              Sign in
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-primary hover:underline">
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
