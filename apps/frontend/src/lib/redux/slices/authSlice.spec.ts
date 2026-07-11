import { configureStore } from '@reduxjs/toolkit';
import { authService } from '@/lib/services/authService';
import authReducer, { clearError, fetchCurrentUser, logout, signIn, signUp } from './authSlice';

jest.mock('@/lib/services/authService', () => ({
  authService: {
    signUp: jest.fn(),
    signIn: jest.fn(),
    logout: jest.fn(),
    getCurrentUser: jest.fn(),
  },
}));

const mockedAuthService = authService as jest.Mocked<typeof authService>;

const user = { id: '1', email: 'jane@example.com', name: 'Jane Doe' };

function makeStore() {
  return configureStore({ reducer: { auth: authReducer } });
}

describe('authSlice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('has the expected initial state', () => {
    const store = makeStore();
    expect(store.getState().auth).toEqual({ user: null, status: 'idle', error: null });
  });

  describe('signUp', () => {
    it('sets status to authenticated and stores the user on success', async () => {
      mockedAuthService.signUp.mockResolvedValue({
        success: true,
        timestamp: '',
        data: { user },
      });
      const store = makeStore();

      await store.dispatch(signUp({ email: user.email, name: user.name, password: 'Str0ng!Pass' }));

      expect(store.getState().auth).toEqual({ user, status: 'authenticated', error: null });
    });

    it('sets status to unauthenticated and stores the error message on failure', async () => {
      mockedAuthService.signUp.mockRejectedValue({
        response: { data: { message: 'Email already exists' } },
      });
      const store = makeStore();

      await store.dispatch(signUp({ email: user.email, name: user.name, password: 'Str0ng!Pass' }));

      const state = store.getState().auth;
      expect(state.status).toBe('unauthenticated');
      expect(state.error).toBe('Email already exists');
    });

    it('reports a friendly message when the backend is unreachable', async () => {
      mockedAuthService.signUp.mockRejectedValue({ code: 'ERR_NETWORK' });
      const store = makeStore();

      await store.dispatch(signUp({ email: user.email, name: user.name, password: 'Str0ng!Pass' }));

      expect(store.getState().auth.error).toBe(
        'Backend server is not running. Please start the backend server.',
      );
    });

    it('is in the loading state while the request is in flight', () => {
      type SignUpResult = Awaited<ReturnType<typeof authService.signUp>>;
      let resolveSignUp: (value: SignUpResult) => void = () => {};
      mockedAuthService.signUp.mockReturnValue(
        new Promise<SignUpResult>((resolve) => {
          resolveSignUp = resolve;
        }),
      );
      const store = makeStore();

      const pending = store.dispatch(
        signUp({ email: user.email, name: user.name, password: 'Str0ng!Pass' }),
      );
      expect(store.getState().auth.status).toBe('loading');

      resolveSignUp({ success: true, timestamp: '', data: { user } });
      return pending;
    });
  });

  describe('signIn', () => {
    it('sets status to authenticated and stores the user on success', async () => {
      mockedAuthService.signIn.mockResolvedValue({ success: true, timestamp: '', data: { user } });
      const store = makeStore();

      await store.dispatch(signIn({ email: user.email, password: 'Str0ng!Pass' }));

      expect(store.getState().auth).toEqual({ user, status: 'authenticated', error: null });
    });

    it('sets status to unauthenticated and stores the error message on invalid credentials', async () => {
      mockedAuthService.signIn.mockRejectedValue({
        response: { data: { message: 'Invalid email or password' } },
      });
      const store = makeStore();

      await store.dispatch(signIn({ email: user.email, password: 'wrong' }));

      const state = store.getState().auth;
      expect(state.status).toBe('unauthenticated');
      expect(state.error).toBe('Invalid email or password');
    });
  });

  describe('logout', () => {
    it('clears the user and marks the session unauthenticated', async () => {
      mockedAuthService.logout.mockResolvedValue(undefined);
      const store = makeStore();
      // Seed an authenticated session first.
      mockedAuthService.signIn.mockResolvedValue({ success: true, timestamp: '', data: { user } });
      await store.dispatch(signIn({ email: user.email, password: 'Str0ng!Pass' }));

      await store.dispatch(logout());

      expect(store.getState().auth).toEqual({ user: null, status: 'unauthenticated', error: null });
    });
  });

  describe('fetchCurrentUser', () => {
    it('resolves the session as authenticated when a user is returned', async () => {
      mockedAuthService.getCurrentUser.mockResolvedValue({
        success: true,
        timestamp: '',
        data: user,
      });
      const store = makeStore();

      await store.dispatch(fetchCurrentUser());

      expect(store.getState().auth).toEqual({ user, status: 'authenticated', error: null });
    });

    it('resolves the session as unauthenticated on a 401', async () => {
      mockedAuthService.getCurrentUser.mockRejectedValue({
        response: { data: { message: 'Unauthorized' } },
      });
      const store = makeStore();

      await store.dispatch(fetchCurrentUser());

      const state = store.getState().auth;
      expect(state.status).toBe('unauthenticated');
      expect(state.user).toBeNull();
    });
  });

  describe('clearError', () => {
    it('resets the error to null without touching the rest of the state', () => {
      const store = makeStore();
      store.dispatch({ type: 'auth/signUp/rejected', payload: 'boom' } as never);
      expect(store.getState().auth.error).toBe('boom');

      store.dispatch(clearError());

      expect(store.getState().auth.error).toBeNull();
    });
  });
});
