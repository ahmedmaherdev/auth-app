export interface User {
  id: string;
  email: string;
  name: string;
}

export interface SignUpPayload {
  email: string;
  name: string;
  password: string;
}

export interface SignInPayload {
  email: string;
  password: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface AuthResponse {
  user: User;
}

export interface ApiErrorLike {
  code?: string;
  response?: {
    data?: {
      message?: string;
    };
  };
}
