'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Home, LogOut } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks/redux';
import { fetchCurrentUser, logout } from '@/lib/redux/slices/authSlice';
import { Button } from '@/lib/components/atoms/Button';
import { LoadingSpinner } from '@/lib/components/molecules/LoadingSpinner';

export default function HomePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, status } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
    }
  }, [status, router]);

  const handleLogout = async () => {
    await dispatch(logout());
    router.push('/signin');
  };

  if (status === 'idle' || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-4">
      <Home className="h-12 w-12 text-primary mb-4" />
      <h1 className="text-3xl font-bold mb-2">Welcome to the application.</h1>
      <p className="text-muted-foreground mb-8">Signed in as {user.name} ({user.email})</p>
      <Button onClick={handleLogout} variant="outline">
        <LogOut className="h-4 w-4 mr-2" />
        Log out
      </Button>
    </div>
  );
}
