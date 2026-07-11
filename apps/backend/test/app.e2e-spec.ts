import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { ResponseInterceptor } from '../src/common/interceptors/response.interceptor';
import { LoggingInterceptor } from '../src/common/interceptors/logging.interceptor';

// Rate limiting is a production concern, not something this suite should
// have to work around by staying under the strict auth-route limit.
process.env.AUTH_THROTTLE_LIMIT = '1000';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Set up the same configuration as main.ts
    app.use(cookieParser());
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalInterceptors(new ResponseInterceptor(), new LoggingInterceptor());

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Health Controller', () => {
    it('/api/v1/ (GET)', () => {
      return request(app.getHttpServer())
        .get('/api/v1/')
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('success', true);
          expect(res.body.data).toHaveProperty('status', 'ok');
        });
    });
  });

  describe('Auth', () => {
    const email = `e2e-${Date.now()}@example.com`;
    const password = 'Str0ng!Pass1';
    let authCookie: string;

    it('/api/v1/auth/me (GET) without a session is rejected', () => {
      return request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
    });

    it('/api/v1/auth/signup (POST) rejects a weak password', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/signup')
        .send({ email, name: 'E2E User', password: 'weak' })
        .expect(400)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('success', false);
        });
    });

    it('/api/v1/auth/signup (POST) creates an account and sets a session cookie', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/signup')
        .send({ email, name: 'E2E User', password })
        .expect(201)
        .expect((res: any) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.user).toMatchObject({ email, name: 'E2E User' });
          expect(res.body.data.user).not.toHaveProperty('password');
          expect(res.headers['set-cookie']).toBeDefined();
          authCookie = res.headers['set-cookie'][0];
        });
    });

    it('/api/v1/auth/signup (POST) rejects a duplicate email', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/signup')
        .send({ email, name: 'E2E User', password })
        .expect(409);
    });

    it('/api/v1/auth/me (GET) succeeds with the session cookie', () => {
      return request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Cookie', authCookie)
        .expect(200)
        .expect((res: any) => {
          expect(res.body.data).toMatchObject({ email, name: 'E2E User' });
        });
    });

    it('/api/v1/auth/signin (POST) rejects a wrong password', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/signin')
        .send({ email, password: 'wrong-password' })
        .expect(401);
    });

    it('/api/v1/auth/signin (POST) succeeds with valid credentials', () => {
      return request(app.getHttpServer())
        .post('/api/v1/auth/signin')
        .send({ email, password })
        .expect(200)
        .expect((res: any) => {
          expect(res.body.data.user).toMatchObject({ email, name: 'E2E User' });
        });
    });

    it('/api/v1/auth/logout (POST) clears the session', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/logout')
        .set('Cookie', authCookie)
        .expect(200);
    });
  });
});
