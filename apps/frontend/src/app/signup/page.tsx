'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { UserPlus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks/redux';
import { signUp, clearError } from '@/lib/redux/slices/authSlice';
import { useFormValidation, hasErrors } from '@/lib/hooks/useFormValidation';
import { validateEmail, validateName, validatePassword } from '@/lib/utils/validation';
import { Button } from '@/lib/components/atoms/Button';
import { Input } from '@/lib/components/atoms/Input';
import { PasswordRequirements } from '@/lib/components/molecules/PasswordRequirements';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/lib/components/atoms/Card';

interface FormValues {
  email: string;
  name: string;
  password: string;
  [key: string]: string;
}

export default function SignUpPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((state) => state.auth);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const { values, errors, touched, handleChange, handleBlur, validateAll, isValid } =
    useFormValidation<FormValues>(
      { email: '', name: '', password: '' },
      { email: validateEmail, name: validateName, password: validatePassword },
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

    const result = await dispatch(signUp(values));
    if (signUp.fulfilled.match(result)) {
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <UserPlus className="mx-auto h-10 w-10 text-primary mb-2" />
          <CardTitle>Create an account</CardTitle>
          <CardDescription>Sign up to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Name"
              type="text"
              autoComplete="name"
              value={values.name}
              onChange={withErrorReset('name')}
              onBlur={handleBlur('name')}
              error={touched.name ? errors.name : undefined}
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={withErrorReset('email')}
              onBlur={handleBlur('email')}
              error={touched.email ? errors.email : undefined}
            />
            <div>
              <Input
                label="Password"
                type="password"
                autoComplete="new-password"
                value={values.password}
                onChange={withErrorReset('password')}
                onBlur={() => {
                  handleBlur('password')();
                  setPasswordFocused(false);
                }}
                onFocus={() => setPasswordFocused(true)}
              />
              {(passwordFocused || values.password) && (
                <PasswordRequirements password={values.password} />
              )}
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button
              type="submit"
              className="w-full"
              loading={status === 'loading'}
              disabled={!isValid}
            >
              Sign up
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/signin" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
