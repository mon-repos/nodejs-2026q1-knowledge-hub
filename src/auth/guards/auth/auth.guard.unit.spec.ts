import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Reflector } from '@nestjs/core';
import { UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from './auth.guard';

describe('AuthGuard', () => {
  let guard: AuthGuard;

  const reflector = { getAllAndOverride: vi.fn() };
  const authService = { checkAccessJwt: vi.fn() };
  const handler = vi.fn();
  class TestController {}

  const sender = {
    userId: 'user-id',
    login: 'user-login',
    role: 'viewer',
  };

  let request: {
    headers: { authorization?: string };
    user?: unknown;
  };

  let context: any;

  beforeEach(() => {
    vi.clearAllMocks();

    guard = new AuthGuard(
      reflector as unknown as Reflector,
      authService as any,
    );

    request = {
      headers: {},
    };

    context = {
      getHandler: () => handler,
      getClass: () => TestController,
      switchToHttp: () => ({ getRequest: () => request }),
    };
  });

  it('should pass public route without token', async () => {
    reflector.getAllAndOverride.mockReturnValueOnce(true);

    await expect(guard.canActivate(context)).resolves.toBe(true);

    expect(authService.checkAccessJwt).not.toHaveBeenCalled();
  });

  it('should pass valid bearer token and set req.user', async () => {
    reflector.getAllAndOverride.mockReturnValueOnce(false);
    request.headers.authorization = 'Bearer valid-token';
    authService.checkAccessJwt.mockResolvedValueOnce(sender);

    await expect(guard.canActivate(context)).resolves.toBe(true);

    expect(authService.checkAccessJwt).toHaveBeenCalledWith('valid-token');
    expect(request.user).toStrictEqual(sender);
  });

  it('should throw if authorization header is missing', async () => {
    reflector.getAllAndOverride.mockReturnValueOnce(false);

    await expect(guard.canActivate(context)).rejects.toThrow(
      UnauthorizedException,
    );

    expect(authService.checkAccessJwt).not.toHaveBeenCalled();
  });

  it('should throw if authorization header format is invalid', async () => {
    reflector.getAllAndOverride.mockReturnValueOnce(false);
    request.headers.authorization = 'Bearer';

    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Invalid Authorization header format'),
    );

    expect(authService.checkAccessJwt).not.toHaveBeenCalled();
  });

  it('should throw if token is expired', async () => {
    reflector.getAllAndOverride.mockReturnValueOnce(false);
    request.headers.authorization = 'Bearer expired-token';
    authService.checkAccessJwt.mockRejectedValueOnce(
      new UnauthorizedException('Access token expired'),
    );

    await expect(guard.canActivate(context)).rejects.toThrow(
      new UnauthorizedException('Access token expired'),
    );

    expect(authService.checkAccessJwt).toHaveBeenCalledWith('expired-token');
  });
});
