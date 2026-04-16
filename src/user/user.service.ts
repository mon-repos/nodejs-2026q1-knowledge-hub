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
import { Prisma } from '../generated/prisma/client';
import { LoginPasswordDto } from 'src/auth/dto/login-password.dto/login-password.dto';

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

  async updatePassword(
    id: string,
    dto: UpdatePasswordDto,
  ): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { password: true },
    });

    if (!user) throw new NotFoundException('User not found');

    const isOldPasswordCorrect = await bcrypt.compare(
      dto.oldPassword,
      user.password,
    );

    if (!isOldPasswordCorrect) throw new ForbiddenException('Wrong password');

    const newPassword = await bcrypt.hash(dto.newPassword, this.saltRounds);

    await this.prisma.user.update({
      where: { id },
      data: { password: newPassword },
    });

    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.prisma.user.delete({ where: { id } });
  }
}
