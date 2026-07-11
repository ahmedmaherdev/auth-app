import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { UserRepository } from '../users/repositories/user.repository';
import { AuthService } from './auth.service';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: jest.Mocked<UserRepository>;
  let jwtService: { sign: jest.Mock };

  const dbUser = {
    _id: '507f1f77bcf86cd799439011',
    email: 'jane@example.com',
    name: 'Jane Doe',
    password: 'hashed-password',
  };

  const appConfig = { bcryptSaltRounds: 10 };

  beforeEach(() => {
    userRepository = {
      findByEmail: jest.fn(),
      findByEmailWithPassword: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
    } as unknown as jest.Mocked<UserRepository>;

    jwtService = { sign: jest.fn().mockReturnValue('signed-jwt') };

    service = new AuthService(userRepository, jwtService as any, appConfig as any);

    jest.clearAllMocks();
  });

  describe('signUp', () => {
    it('creates a user and returns a sanitized profile + token', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      userRepository.create.mockResolvedValue(dbUser as any);
      jwtService.sign.mockReturnValue('signed-jwt');

      const result = await service.signUp({
        email: 'Jane@Example.com',
        name: 'Jane Doe',
        password: 'Str0ng!Pass',
      });

      expect(bcrypt.hash).toHaveBeenCalledWith('Str0ng!Pass', 10);
      expect(userRepository.create).toHaveBeenCalledWith({
        email: 'Jane@Example.com',
        name: 'Jane Doe',
        password: 'hashed-password',
      });
      expect(result).toEqual({
        user: { id: dbUser._id, email: dbUser.email, name: dbUser.name },
        token: 'signed-jwt',
      });
      expect(result.user).not.toHaveProperty('password');
    });

    it('rejects sign-up when the email is already taken', async () => {
      userRepository.findByEmail.mockResolvedValue(dbUser as any);

      await expect(
        service.signUp({ email: dbUser.email, name: 'Jane Doe', password: 'Str0ng!Pass' }),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(userRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('signIn', () => {
    it('returns a token when credentials are valid', async () => {
      userRepository.findByEmailWithPassword.mockResolvedValue(dbUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.signIn({ email: dbUser.email, password: 'Str0ng!Pass' });

      expect(bcrypt.compare).toHaveBeenCalledWith('Str0ng!Pass', dbUser.password);
      expect(result).toEqual({
        user: { id: dbUser._id, email: dbUser.email, name: dbUser.name },
        token: 'signed-jwt',
      });
    });

    it('rejects sign-in for an unknown email', async () => {
      userRepository.findByEmailWithPassword.mockResolvedValue(null);

      await expect(
        service.signIn({ email: 'nobody@example.com', password: 'Str0ng!Pass' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('rejects sign-in for a wrong password', async () => {
      userRepository.findByEmailWithPassword.mockResolvedValue(dbUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.signIn({ email: dbUser.email, password: 'wrong-password' }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });
});
