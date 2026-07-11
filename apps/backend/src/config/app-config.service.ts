import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import ms from 'ms';

type SameSite = boolean | 'lax' | 'strict' | 'none';

@Injectable()
export class AppConfigService {
  readonly nodeEnv: string;
  readonly port: number;
  readonly mongodbUri: string;
  readonly frontendOrigin: string;
  readonly jwtSecret: string;
  readonly jwtExpiresIn: string;
  readonly jwtExpiresInMs: number;
  readonly bcryptSaltRounds: number;
  readonly authCookieName: string;
  readonly cookieSameSite: SameSite;
  readonly throttleTtlMs: number;
  readonly throttleLimit: number;
  readonly authThrottleTtlMs: number;
  readonly authThrottleLimit: number;

  constructor(private readonly configService: ConfigService) {
    this.nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
    this.port = Number(this.configService.get<string>('PORT', '3001'));
    this.mongodbUri = this.configService.get<string>(
      'MONGODB_URI',
      'mongodb://localhost:27017/auth-app',
    );
    this.frontendOrigin = this.configService.get<string>(
      'FRONTEND_ORIGIN',
      'http://localhost:3000',
    );
    this.jwtSecret = this.configService.get<string>('JWT_SECRET', 'dev-secret-change-me');
    this.jwtExpiresIn = this.configService.get<string>('JWT_EXPIRES_IN', '1d');
    // Derived from JWT_EXPIRES_IN (not its own env var) so the session cookie can never
    // outlive/underlive the token it carries, whatever JWT_EXPIRES_IN is set to.
    this.jwtExpiresInMs = ms(this.jwtExpiresIn as ms.StringValue);
    this.bcryptSaltRounds = Number(this.configService.get<string>('BCRYPT_SALT_ROUNDS', '10'));
    this.authCookieName = this.configService.get<string>('AUTH_COOKIE_NAME', 'access_token');
    this.cookieSameSite = this.configService.get<SameSite>('COOKIE_SAME_SITE', 'lax');
    // Lenient API-wide default, applied to every route.
    this.throttleTtlMs = Number(this.configService.get<string>('THROTTLE_TTL_MS', '60000'));
    this.throttleLimit = Number(this.configService.get<string>('THROTTLE_LIMIT', '100'));
    // Stricter limit applied only to sign-up/sign-in, since those are the
    // brute-force/credential-stuffing targets.
    this.authThrottleTtlMs = Number(
      this.configService.get<string>('AUTH_THROTTLE_TTL_MS', '60000'),
    );
    this.authThrottleLimit = Number(this.configService.get<string>('AUTH_THROTTLE_LIMIT', '5'));
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }
}
