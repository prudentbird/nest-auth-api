import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService(
      new UsersService(),
      new JwtService({ secret: 'test-secret' }),
    );
  });

  it('registers a user without exposing the password hash', async () => {
    const user = await service.register('A@b.com', 'password123');
    expect(user).toEqual({ id: 1, email: 'a@b.com' });
  });

  it('rejects duplicate registration', async () => {
    await service.register('a@b.com', 'password123');
    await expect(service.register('a@b.com', 'password123')).rejects.toThrow(
      ConflictException,
    );
  });

  it('returns a token for valid credentials', async () => {
    await service.register('a@b.com', 'password123');
    const { accessToken } = await service.login('a@b.com', 'password123');
    expect(accessToken).toEqual(expect.any(String));
  });

  it('rejects a wrong password', async () => {
    await service.register('a@b.com', 'password123');
    await expect(service.login('a@b.com', 'nope-nope')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
