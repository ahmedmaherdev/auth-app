import { Injectable, NotFoundException } from '@nestjs/common';

import { UserRepository } from '../repositories/user.repository';
import { UserProfile } from '../interfaces/user-profile.interface';
import { UserRecord } from '../interfaces/user-record.interface';

@Injectable()
export class UsersService {
  constructor(private readonly userRepository: UserRepository) {}

  async getProfile(userId: string): Promise<UserProfile> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toUserProfile(user);
  }

  private toUserProfile(user: UserRecord): UserProfile {
    return {
      id: String(user._id),
      email: user.email,
      name: user.name,
    };
  }
}
