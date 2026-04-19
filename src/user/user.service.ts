import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { PublicUser } from './types/public-user.type';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { Prisma, UserRole } from '../generated/prisma/client';
import { LoginPasswordDto } from 'src/auth/dto/login-password.dto/login-password.dto';
import type { JwtCheckResult } from 'src/auth/types/jwt-check-result.type';

@Injectable()
export class UserService {
  private readonly saltRounds: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.saltRounds = Number(
      this.configService.get<string>('CRYPT_SALT') ?? 10,
    );
  }

  async findAll(): Promise<PublicUser[]> {
    const users = await this.prisma.user.findMany();

    return users.map((user) => ({
      id: user.id,
      login: user.login,
      role: user.role,
      createdAt: user.createdAt.getTime(),
      updatedAt: user.updatedAt.getTime(),
    }));
  }

  async findById(id: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) throw new NotFoundException('User not found');

    return {
      id: user.id,
      login: user.login,
      role: user.role,
      createdAt: user.createdAt.getTime(),
      updatedAt: user.updatedAt.getTime(),
    };
  }

  async create(dto: CreateUserDto): Promise<PublicUser> {
    try {
      const hashedPassword = await bcrypt.hash(dto.password, this.saltRounds);
      const user = await this.prisma.user.create({
        data: { ...dto, password: hashedPassword },
      });

      return {
        id: user.id,
        login: user.login,
        role: user.role,
        createdAt: user.createdAt.getTime(),
        updatedAt: user.updatedAt.getTime(),
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('This login is already taken');
      }

      throw error;
    }
  }

  async isPasswordCorrectByLogin({
    login,
    password,
  }: LoginPasswordDto): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { login },
      select: { password: true },
    });

    if (!user) throw new ForbiddenException('Wrong login or password');

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect)
      throw new ForbiddenException('Wrong login or password');
  }

  async update(
    id: string,
    dto: UpdatePasswordDto,
    sender: JwtCheckResult,
  ): Promise<PublicUser> {
    // 1. check dto.role && sender.role!==admin - throw 403
    if (dto.role && sender.role !== 'admin')
      throw new ForbiddenException('Not enough rights');

    // 2. check (dto.oldPassword || dto.newPassword) && dto.userId !== sender.userId && sender.role!==admin - throw 403
    if (
      (dto.oldPassword || dto.newPassword) &&
      id !== sender.userId &&
      sender.role !== 'admin'
    )
      throw new ForbiddenException('Not enough rights');

    // 3. check (dto.oldPassword && !dto.newPassword) || opposite throw 400
    if (
      (dto.oldPassword && !dto.newPassword) ||
      (!dto.oldPassword && dto.newPassword)
    )
      throw new BadRequestException('Not enough data');

    // 4. check !dto.oldPassword && !dto.role )  throw 400
    if (!dto.newPassword && !dto.role)
      throw new BadRequestException('Not enough data');

    // 5. check user exists

    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { password: true },
    });

    if (!user) throw new NotFoundException('User not found');

    // data for update

    type UpdateData = {
      role?: UserRole;
      password?: string;
    };

    const data: UpdateData = {};

    // 6. if dto.role - update role
    if (dto.role) data.role = dto.role;

    // 7. if dto.password - update password
    if (dto.oldPassword) {
      const isOldPasswordCorrect = await bcrypt.compare(
        dto.oldPassword,
        user.password,
      );

      if (!isOldPasswordCorrect) throw new ForbiddenException('Wrong password');

      const newPassword = await bcrypt.hash(dto.newPassword, this.saltRounds);

      data.password = newPassword;
    }

    await this.prisma.user.update({
      where: { id },
      data: data,
    });

    // 8. return public user
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.prisma.user.delete({ where: { id } });
  }
}
