import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserProfile } from '../../users/interfaces/user-profile.interface';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UserProfile => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
