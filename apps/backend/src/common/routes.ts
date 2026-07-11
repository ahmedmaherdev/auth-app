export const API_PREFIX = 'api';

export const API_VERSIONS = {
  v1: '1',
} as const;

export const ROUTE_SEGMENTS = {
  root: '',
  auth: 'auth',
  health: '',
} as const;

export const CONTROLLERS = {
  AUTH: {
    base: ROUTE_SEGMENTS.auth,
    tags: 'auth',
    endpoints: {
      signUp: 'signup',
      signIn: 'signin',
      logout: 'logout',
      me: 'me',
    },
  },
  HEALTH: {
    base: ROUTE_SEGMENTS.health,
    tags: 'health',
    endpoints: {
      check: '',
    },
  },
} as const;
