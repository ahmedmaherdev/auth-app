import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { ApiErrorLike, SignInPayload, SignUpPayload, User } from '@/lib/types/auth';
import { authService } from '@/lib/services/authService';

type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  status: 'idle',
  error: null,
};

function extractErrorMessage(error: unknown, fallback: string): string {
  const err = error as ApiErrorLike;
  if (err.code === 'ECONNREFUSED' || err.code === 'ERR_NETWORK') {
    return 'Backend server is not running. Please start the backend server.';
  }
  return err.response?.data?.message || fallback;
}

export const signUp = createAsyncThunk(
  'auth/signUp',
  async (payload: SignUpPayload, { rejectWithValue }) => {
    try {
      const response = await authService.signUp(payload);
      return response.data.user;
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to sign up'));
    }
  },
);

export const signIn = createAsyncThunk(
  'auth/signIn',
  async (payload: SignInPayload, { rejectWithValue }) => {
    try {
      const response = await authService.signIn(payload);
      return response.data.user;
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Failed to sign in'));
    }
  },
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await authService.logout();
});

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_: void, { rejectWithValue }) => {
    try {
      const response = await authService.getCurrentUser();
      return response.data;
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error, 'Not authenticated'));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signUp.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.status = 'unauthenticated';
        state.error = action.payload as string;
      })
      .addCase(signIn.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.status = 'unauthenticated';
        state.error = action.payload as string;
      })
      .addCase(logout.fulfilled, (state) => {
        state.status = 'unauthenticated';
        state.user = null;
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.status = 'unauthenticated';
        state.user = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
