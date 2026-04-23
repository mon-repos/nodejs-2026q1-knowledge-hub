import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as bcrypt from 'bcrypt';
import { Prisma } from 'src/generated/prisma/client';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UserRole } from '@prisma/client';

vi.mock('bcrypt', () => ({ hash: vi.fn(), compare: vi.fn() }));

const mockHash = bcrypt.hash as unknown as {
  mockResolvedValueOnce: (value: string) => unknown;
};

const mockCompare = bcrypt.compare as unknown as {
  mockResolvedValueOnce: (value: boolean) => unknown;
};

describe('UserService', () => {
  let service: UserService;

  const prisma = {
    user: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn(),
      delete: vi.fn(),
    },
  };
  const config = { get: vi.fn(() => 10) };

  const password = 'non_hashed_password';
  const hashedPassword = 'hashed_password';
  const incorrectPassword = 'incorrect_password';
  const correctId = 'correct_id';
  const incorrectId = 'incorrect_id';
  const login = 'login';
  const nowDate = new Date('2026-01-01T00:00:00.000Z');
  const nowString = nowDate.getTime();

  const userToCreateNotHashed = {
    login: login,
    password: password,
    role: UserRole.viewer,
  };

  const userToCreateHashed = {
    ...userToCreateNotHashed,
    password: hashedPassword,
  };

  const userFromDbResult = {
    ...userToCreateHashed,
    id: correctId,
    createdAt: nowDate,
    updatedAt: nowDate,
  };

  const userResult = {
    login: userFromDbResult.login,
    role: userFromDbResult.role,
    id: userFromDbResult.id,
    createdAt: nowString,
    updatedAt: nowString,
  };

  const oldNewPassword = { oldPassword: password, newPassword: 'new_password' };

  const sender = {
    login: login,
    role: UserRole.viewer,
    userId: correctId,
  };

  const adminSender = {
    login: login,
    role: UserRole.admin,
    userId: correctId,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new UserService(prisma as any, config as any);
  });

  it('should throw not found if user does not exist', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(null);
    await expect(service.findById(incorrectId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should return user without password by id', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(userFromDbResult);

    const foundResult = await service.findById(correctId);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: correctId },
    });
    expect(foundResult.id).toBe(userFromDbResult.id);
    expect(foundResult.role).toBe(userFromDbResult.role);
    expect(foundResult).not.toHaveProperty('password');
    expect(foundResult.createdAt).toBe(nowString);
    expect(foundResult.updatedAt).toBe(nowString);
  });

  it('should throw on create duplicated login', async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('duplicate', {
      code: 'P2002',
      clientVersion: 'test',
    });

    prisma.user.create
      .mockRejectedValueOnce(prismaError)
      .mockRejectedValueOnce('other_error');

    await expect(service.create(userToCreateNotHashed)).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.create(userToCreateNotHashed)).rejects.toThrow(
      'other_error',
    );
  });

  it('password should be hashed', async () => {
    mockHash.mockResolvedValueOnce(hashedPassword);
    prisma.user.create.mockResolvedValueOnce(userFromDbResult);

    await service.create(userToCreateNotHashed);

    expect(bcrypt.hash).calledOnceWith(password, 10);
    //expect(prisma.user.create).calledOnceWith({ data: userToCreateHashed });
    expect(prisma.user.create).calledOnceWith({
      data: expect.objectContaining({
        password: hashedPassword,
      }),
    });
  });

  it('should assign role at creation', async () => {
    mockHash.mockResolvedValueOnce(hashedPassword);
    prisma.user.create.mockResolvedValueOnce(userFromDbResult);

    await service.create(userToCreateNotHashed);

    expect(prisma.user.create).calledOnceWith({
      data: expect.objectContaining({
        role: userToCreateNotHashed.role,
      }),
    });
  });

  it('should forbid incorrect password', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({
      password: password,
    });

    mockCompare.mockResolvedValueOnce(false);

    const loginAndPassword = { login, password: incorrectPassword };

    await expect(
      service.isPasswordCorrectByLogin(loginAndPassword),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should let non-admin update own password', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ password: hashedPassword })
      .mockResolvedValueOnce(userFromDbResult);

    mockCompare.mockResolvedValueOnce(true);

    mockHash.mockResolvedValueOnce('newHashedPassword');

    await service.update(correctId, oldNewPassword, sender);

    expect(prisma.user.update).calledOnceWith({
      where: { id: correctId },
      data: { password: 'newHashedPassword' },
    });
  });

  it('should forbid update with wrong password', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({ password: hashedPassword });

    mockCompare.mockResolvedValueOnce(false);

    await expect(
      service.update(correctId, oldNewPassword, sender),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw if non-admin update role', async () => {
    const dto = { role: UserRole.editor };

    await expect(service.update(correctId, dto, sender)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw if non-admin update another user', async () => {
    await expect(
      service.update(incorrectId, oldNewPassword, sender),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw if not both old and new passwords present', async () => {
    await expect(
      service.update(correctId, { oldPassword: password }, sender),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.update(correctId, { newPassword: 'new_password' }, sender),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw if neither password nor role present at update', async () => {
    await expect(service.update(correctId, {}, adminSender)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should return array of users from findAll', async () => {
    prisma.user.findMany.mockResolvedValueOnce([
      userFromDbResult,
      userFromDbResult,
    ]);
    await expect(service.findAll()).resolves.toStrictEqual([
      userResult,
      userResult,
    ]);
  });

  it('should ensure user exists before deleting', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(null);

    await expect(service.delete(incorrectId)).rejects.toThrow(
      NotFoundException,
    );

    expect(prisma.user.delete).not.toHaveBeenCalled();
  });

  it('should delete if user exists', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(userFromDbResult);
    prisma.user.delete.mockResolvedValueOnce(userFromDbResult);

    await service.delete(correctId);

    expect(prisma.user.delete).toHaveBeenCalledWith({
      where: { id: correctId },
    });
  });
});
