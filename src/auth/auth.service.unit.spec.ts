import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ForbiddenException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  const prisma = {
    user: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn(),
      delete: vi.fn(),
    },
  };

  const jwtService = {
    signAsync: vi.fn(),
    verifyAsync: vi.fn(),
  };

  const userService = {
    create: vi.fn(),
    isPasswordCorrectByLogin: vi.fn(),
  };

  const configService = {
    get: vi.fn(
      (key: string) =>
        (
          ({
            JWT_SECRET_KEY: 'access_key',
            JWT_SECRET_REFRESH_KEY: 'refresh_key',
            TOKEN_EXPIRE_TIME: '15m',
            TOKEN_REFRESH_EXPIRE_TIME: '10h',
          }) as Record<string, string>
        )[key],
    ),
  };

  const jwtAccessToken = 'jwtAccessToken';
  const jwtRefreshToken = 'jwtRefreshToken';
  const jwtPair = {
    accessToken: jwtAccessToken,
    refreshToken: jwtRefreshToken,
  };

  const password = 'non_hashed_password';
  const hashedPassword = 'hashed_password';
  const correctId = 'correct_id';
  const login = 'login';
  const nowDate = new Date('2026-01-01T00:00:00.000Z');
  const nowString = nowDate.getTime();

  const userFromDbResult = {
    login: login,
    password: hashedPassword,
    role: UserRole.viewer,
    id: correctId,
    createdAt: nowDate,
    updatedAt: nowDate,
  };

  const accessJwtPayload = {
    login: login,
    role: UserRole.viewer,
    userId: correctId,
    exp: nowString,
    iat: nowString,
    jti: 'uuid',
    tokenType: 'access',
  };

  const refreshJwtPayload = {
    login: login,
    role: UserRole.viewer,
    userId: correctId,
    exp: nowString,
    iat: nowString,
    jti: 'uuid2',
    tokenType: 'refresh',
  };

  const jwtCheckResult = {
    login: login,
    role: UserRole.viewer,
    userId: correctId,
  };

  const userResult = {
    login: userFromDbResult.login,
    role: userFromDbResult.role,
    id: userFromDbResult.id,
    createdAt: nowString,
    updatedAt: nowString,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AuthService(
      configService as any,
      prisma as any,
      jwtService as any,
      userService as any,
    );
  });

  it('should generate JWT via JwtService', async () => {
    jwtService.signAsync
      .mockResolvedValueOnce(jwtAccessToken)
      .mockResolvedValueOnce(jwtRefreshToken);
    prisma.user.findUnique.mockResolvedValueOnce(userFromDbResult);

    await expect(service.newJwt(login)).resolves.toStrictEqual(jwtPair);
  });

  it('successful JWT verification should return sender data', async () => {
    jwtService.verifyAsync.mockResolvedValueOnce(accessJwtPayload);
    prisma.user.findUnique.mockResolvedValueOnce(userFromDbResult);

    await expect(service.checkAccessJwt(jwtAccessToken)).resolves.toStrictEqual(
      jwtCheckResult,
    );

    expect(jwtService.verifyAsync).toHaveBeenCalledWith(
      jwtAccessToken,
      expect.anything(),
    );
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: accessJwtPayload.userId },
      select: { role: true },
    });
  });

  it('expired access token should throw Expired token', async () => {
    const error = new Error();
    error.name = 'TokenExpiredError';

    jwtService.verifyAsync.mockRejectedValueOnce(error);

    await expect(service.checkAccessJwt(jwtAccessToken)).rejects.toThrow(
      'Access token expired',
    );
  });

  it('invalid access token should throw Invalid token', async () => {
    const error = new Error();
    error.name = 'NotTokenExpiredError';

    jwtService.verifyAsync.mockRejectedValueOnce(error);

    await expect(service.checkAccessJwt(jwtAccessToken)).rejects.toThrow(
      'Invalid access token',
    );
  });

  it('successful JWT verification with absent user should throw Invalid token', async () => {
    jwtService.verifyAsync.mockResolvedValueOnce(accessJwtPayload);
    prisma.user.findUnique.mockResolvedValueOnce(null);

    await expect(service.checkAccessJwt(jwtAccessToken)).rejects.toThrow(
      'Invalid access token',
    );

    expect(jwtService.verifyAsync).toHaveBeenCalledWith(
      jwtAccessToken,
      expect.anything(),
    );
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: accessJwtPayload.userId },
      select: { role: true },
    });
  });

  it('successful JWT verification with wrong token type should throw Invalid token', async () => {
    jwtService.verifyAsync.mockResolvedValueOnce(refreshJwtPayload);
    //prisma.user.findUnique.mockResolvedValueOnce(userFromDbResult);

    await expect(service.checkAccessJwt(jwtRefreshToken)).rejects.toThrow(
      'Invalid access token',
    );

    expect(jwtService.verifyAsync).toHaveBeenCalledWith(
      jwtRefreshToken,
      expect.anything(),
    );
  });

  it('successful refresh JWT verification should return sender data', async () => {
    jwtService.verifyAsync.mockResolvedValueOnce(refreshJwtPayload);
    prisma.user.findUnique.mockResolvedValueOnce(userFromDbResult);

    await expect(
      service.checkRefreshJwt(jwtRefreshToken),
    ).resolves.toStrictEqual(jwtCheckResult);

    expect(jwtService.verifyAsync).toHaveBeenCalledWith(
      jwtRefreshToken,
      expect.anything(),
    );
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: refreshJwtPayload.userId },
      select: { role: true },
    });
  });

  it('expired refresh token should throw Expired token', async () => {
    const error = new Error();
    error.name = 'TokenExpiredError';

    jwtService.verifyAsync.mockRejectedValueOnce(error);

    await expect(service.checkRefreshJwt(jwtRefreshToken)).rejects.toThrow(
      'Refresh token expired',
    );
  });

  it('invalid refresh token should throw Forbidden exception', async () => {
    const error = new Error();
    error.name = 'NotTokenExpiredError';

    jwtService.verifyAsync.mockRejectedValueOnce(error);

    await expect(service.checkRefreshJwt(jwtRefreshToken)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('successful refresh JWT verification with absent user should throw Forbidden exception', async () => {
    jwtService.verifyAsync.mockResolvedValueOnce(refreshJwtPayload);
    prisma.user.findUnique.mockResolvedValueOnce(null);

    await expect(service.checkRefreshJwt(jwtRefreshToken)).rejects.toThrow(
      ForbiddenException,
    );

    expect(jwtService.verifyAsync).toHaveBeenCalledWith(
      jwtRefreshToken,
      expect.anything(),
    );
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: refreshJwtPayload.userId },
      select: { role: true },
    });
  });

  it('successful refresh JWT verification with wrong token type should throw Invalid token', async () => {
    jwtService.verifyAsync.mockResolvedValueOnce(accessJwtPayload);
    //prisma.user.findUnique.mockResolvedValueOnce(userFromDbResult);

    await expect(service.checkRefreshJwt(jwtAccessToken)).rejects.toThrow(
      ForbiddenException,
    );

    expect(jwtService.verifyAsync).toHaveBeenCalledWith(
      jwtAccessToken,
      expect.anything(),
    );
  });

  it('signup should create viewer by default', async () => {
    userService.create.mockResolvedValueOnce(userResult);

    await service.signup({ login, password });

    expect(userService.create).toHaveBeenCalledWith(
      expect.objectContaining({
        role: UserRole.viewer,
      }),
    );
  });

  it('refresh should not generate new tokens if the old one invalid', async () => {
    jwtService.verifyAsync.mockRejectedValue(ForbiddenException);

    await expect(service.refresh(jwtRefreshToken)).rejects.toThrow(
      ForbiddenException,
    );

    expect(jwtService.verifyAsync).toHaveBeenCalledWith(
      jwtRefreshToken,
      expect.anything(),
    );
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });

  it('refresh should generate new tokens if the old one is valid', async () => {
    jwtService.verifyAsync.mockResolvedValueOnce(refreshJwtPayload);
    prisma.user.findUnique.mockResolvedValue(userFromDbResult);
    jwtService.signAsync
      .mockResolvedValueOnce(jwtAccessToken)
      .mockResolvedValueOnce(jwtRefreshToken);

    await expect(service.refresh(jwtRefreshToken)).resolves.toStrictEqual(
      jwtPair,
    );

    expect(jwtService.verifyAsync).toHaveBeenCalledWith(
      jwtRefreshToken,
      expect.anything(),
    );
  });

  it('login should not generate tokens if password is invalid', async () => {
    userService.isPasswordCorrectByLogin.mockRejectedValueOnce(
      new ForbiddenException(),
    );

    await expect(service.login({ login, password })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw if required JWT config is missing', () => {
    const brokenConfig = {
      get: vi.fn(
        (key: string) =>
          (
            ({
              JWT_SECRET_KEY: undefined,
              JWT_SECRET_REFRESH_KEY: 'refresh_key',
              TOKEN_EXPIRE_TIME: '15m',
              TOKEN_REFRESH_EXPIRE_TIME: '10h',
            }) as Record<string, string | undefined>
          )[key],
      ),
    };

    expect(
      () =>
        new AuthService(
          brokenConfig as any,
          prisma as any,
          jwtService as any,
          userService as any,
        ),
    ).toThrow('Missing required JWT variables in env');
  });
});
