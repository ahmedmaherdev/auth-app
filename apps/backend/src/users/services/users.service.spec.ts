import { NotFoundException } from '@nestjs/common';

import { UserRepository } from '../repositories/user.repository';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let userRepository: jest.Mocked<UserRepository>;

  const dbUser = {
    _id: '507f1f77bcf86cd799439011',
    email: 'jane@example.com',
    name: 'Jane Doe',
  };

  beforeEach(() => {
    userRepository = {
      findById: jest.fn(),
    } as unknown as jest.Mocked<UserRepository>;

    service = new UsersService(userRepository);
  });

  describe('getProfile', () => {
    it('returns the sanitized profile for an existing user', async () => {
      userRepository.findById.mockResolvedValue(dbUser as any);

      const result = await service.getProfile(dbUser._id);

      expect(result).toEqual({ id: dbUser._id, email: dbUser.email, name: dbUser.name });
    });

    it('throws when the user no longer exists', async () => {
      userRepository.findById.mockResolvedValue(null);

      await expect(service.getProfile('gone')).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
