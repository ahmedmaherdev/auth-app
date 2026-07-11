import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { AppConfigService } from '../../config/app-config.service';
import { UsersService } from '../../users/services/users.service';
import { UserProfile } from '../../users/interfaces/user-profile.interface';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

const cookieExtractor =
  (cookieName: string) =>
  (req: Request): string | null =>
    req?.cookies?.[cookieName] ?? null;

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    appConfig: AppConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        cookieExtractor(appConfig.authCookieName),
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: appConfig.jwtSecret,
    });
  }

  async validate(payload: JwtPayload): Promise<UserProfile> {
    try {
      // Re-fetches the profile from the DB on every request (not just from the JWT
      // claims), so it stays current if the user record changes after login.
      return await this.usersService.getProfile(payload.sub);
    } catch {
      throw new UnauthorizedException();
    }
  }
}
