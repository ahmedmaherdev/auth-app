import axios from 'axios';

jest.mock('axios', () => {
  const mockClient = { post: jest.fn(), get: jest.fn() };
  return {
    __esModule: true,
    default: { create: jest.fn(() => mockClient) },
  };
});

import { authService } from './authService';

const mockClient = (axios.create as jest.Mock).mock.results[0].value as {
  post: jest.Mock;
  get: jest.Mock;
};

describe('authService', () => {
  beforeEach(() => {
    mockClient.post.mockReset();
    mockClient.get.mockReset();
  });

  it('signUp posts to /auth/signup and returns the response body', async () => {
    const body = { success: true, timestamp: '', data: { user: { id: '1' } } };
    mockClient.post.mockResolvedValue({ data: body });

    const payload = { email: 'jane@example.com', name: 'Jane Doe', password: 'Str0ng!Pass' };
    const result = await authService.signUp(payload);

    expect(mockClient.post).toHaveBeenCalledWith('/auth/signup', payload);
    expect(result).toBe(body);
  });

  it('signIn posts to /auth/signin and returns the response body', async () => {
    const body = { success: true, timestamp: '', data: { user: { id: '1' } } };
    mockClient.post.mockResolvedValue({ data: body });

    const payload = { email: 'jane@example.com', password: 'Str0ng!Pass' };
    const result = await authService.signIn(payload);

    expect(mockClient.post).toHaveBeenCalledWith('/auth/signin', payload);
    expect(result).toBe(body);
  });

  it('logout posts to /auth/logout with no body', async () => {
    mockClient.post.mockResolvedValue({ data: { success: true } });

    await authService.logout();

    expect(mockClient.post).toHaveBeenCalledWith('/auth/logout');
  });

  it('getCurrentUser gets /auth/me and returns the response body', async () => {
    const body = { success: true, timestamp: '', data: { id: '1', email: 'jane@example.com' } };
    mockClient.get.mockResolvedValue({ data: body });

    const result = await authService.getCurrentUser();

    expect(mockClient.get).toHaveBeenCalledWith('/auth/me');
    expect(result).toBe(body);
  });
});
