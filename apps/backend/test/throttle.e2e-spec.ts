import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';

// Tighten the auth-route limit so the test can exhaust it in a few requests.
process.env.AUTH_THROTTLE_LIMIT = '3';
process.env.AUTH_THROTTLE_TTL_MS = '60000';

describe('Rate limiting (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 429 with a friendly message once the auth-route limit is exceeded', async () => {
    const server = app.getHttpServer();
    const payload = { email: 'nobody@example.com', password: 'whatever' };

    // First AUTH_THROTTLE_LIMIT (3) requests are allowed through (401, bad creds).
    for (let i = 0; i < 3; i++) {
      await request(server).post('/api/v1/auth/signin').send(payload).expect(401);
    }

    // The next one is blocked by the throttler.
    const blocked = await request(server).post('/api/v1/auth/signin').send(payload);
    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toBe('Too many requests. Please try again in a minute.');
  });
});
