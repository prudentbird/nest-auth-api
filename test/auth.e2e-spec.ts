import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('registers, logs in and reads the profile', async () => {
    const creds = { email: 'a@b.com', password: 'password123' };
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(creds)
      .expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send(creds)
      .expect(201);
    await request(app.getHttpServer())
      .get('/auth/profile')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200)
      .expect((res) => expect(res.body.email).toBe('a@b.com'));
  });

  it('rejects the profile without a token', () => {
    return request(app.getHttpServer()).get('/auth/profile').expect(401);
  });

  it('rejects an invalid email', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'nope', password: 'password123' })
      .expect(400);
  });
});
