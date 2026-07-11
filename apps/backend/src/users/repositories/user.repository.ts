import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../common/repositories/base.repository';
import { User, UserDocument } from '../schemas/user.schema';

@Injectable()
export class UserRepository extends BaseRepository<UserDocument, User> {
  constructor(@InjectModel(User.name) model: Model<UserDocument>) {
    super(model);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.model.findOne({ email: email.toLowerCase() }).lean<User>().exec();
  }

  async findByEmailWithPassword(email: string): Promise<(User & { password: string }) | null> {
    return this.model
      .findOne({ email: email.toLowerCase() })
      .select('+password')
      .lean<User & { password: string }>()
      .exec();
  }
}
