import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import type { JwtPayload } from './types/jwt-payload.type';
import * as crypto from 'crypto';
import type { JwtCheckResult } from './types/jwt-check-result.type';
import { LoginPasswordDto } from './dto/login-password.dto/login-password.dto';
import { UserService } from 'src/user/user.service';
import type { JwtPair } from './types/jwt-pair.type';
import type { PublicUser } from 'src/user/types/public-user.type';
import { CreateUserDto } from 'src/user/dto/create-user.dto';

@Injectable()
export class AuthService {
  private readonly jwtSecretKey: string;
  private readonly jwtSecretRefreshKey: string;
  private readonly tokenExpireTime: string;
  private readonly tokenRefreshExpireTime: string;
  private readonly isAuthTestMode: boolean;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) {
    this.jwtSecretKey = this.configService.get('JWT_SECRET_KEY');

    this.jwtSecretRefreshKey = this.configService.get('JWT_SECRET_REFRESH_KEY');

    this.tokenExpireTime = this.configService.get('TOKEN_EXPIRE_TIME');

    this.tokenRefreshExpireTime = this.configService.get(
      'TOKEN_REFRESH_EXPIRE_TIME',
    );

    this.isAuthTestMode =
      this.configService.get<string>('TEST_AUTH_MODE') === 'yes';

    if (
      !this.jwtSecretKey ||
      !this.jwtSecretRefreshKey ||
      !this.tokenExpireTime ||
      !this.tokenRefreshExpireTime
    ) {
      throw new Error('Missing required JWT variables in env');
    }
  }

  async newJwt(login: string): Promise<JwtPair> {
    const user = await this.prisma.user.findUnique({
      where: { login },
      select: { id: true, role: true },
    });

    if (!user) throw new NotFoundException('User not found');

    const jtiAccess = crypto.randomUUID();
    const jtiRefresh = crypto.randomUUID();

    const accessToken = await this.jwtService.signAsync(
      { userId: user.id, login: login, role: user.role, tokenType: 'access' },
      {
        secret: this.jwtSecretKey,
        expiresIn: this.tokenExpireTime,
        jwtid: jtiAccess,
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      { userId: user.id, login: login, role: user.role, tokenType: 'refresh' },
      {
        secret: this.jwtSecretRefreshKey,
        expiresIn: this.tokenRefreshExpireTime,
        jwtid: jtiRefresh,
      },
    );

    return { accessToken, refreshToken };
  }

  async checkAccessJwt(jwt: string): Promise<JwtCheckResult> {
    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(jwt, {
        secret: this.jwtSecretKey,
      });
    } catch (error) {
      if ((error as Error).name === 'TokenExpiredError') {
        throw new UnauthorizedException('Access token expired');
      }
      throw new UnauthorizedException('Invalid access token');
    }

    if (payload.tokenType !== 'access')
      throw new UnauthorizedException('Invalid access token');

    const sender = await this.prisma.user.findUnique({
      where: { id: payload.userId },
      select: { role: true },
    });

    if (!sender) {
      throw new UnauthorizedException('Invalid access token');
    }

    return {
      userId: payload.userId,
      role: sender.role,
      login: payload.login,
    };
  }
  async checkRefreshJwt(jwt: string): Promise<JwtCheckResult> {
    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(jwt, {
        secret: this.jwtSecretRefreshKey,
      });
    } catch (error) {
      if ((error as Error).name === 'TokenExpiredError') {
        throw new ForbiddenException('Refresh token expired');
      }
      throw new ForbiddenException('Invalid refresh token');
    }

    if (payload.tokenType !== 'refresh')
      throw new ForbiddenException('Invalid refresh token');

    const sender = await this.prisma.user.findUnique({
      where: { id: payload.userId },
      select: { role: true },
    });

    if (!sender) {
      throw new ForbiddenException('Invalid refresh token');
    }

    return {
      userId: payload.userId,
      role: sender.role,
      login: payload.login,
    };
  }

  async signup(dto: LoginPasswordDto): Promise<PublicUser> {
    // a workaround to let pre-installed tests work with the app in a container
    const role =
      dto.login === 'TEST_AUTH_LOGIN' && this.isAuthTestMode
        ? 'admin'
        : 'viewer';

    const newUser: CreateUserDto = {
      ...dto,
      role: role,
    };

    return this.userService.create(newUser);
  }

  async login(dto: LoginPasswordDto): Promise<JwtPair> {
    await this.userService.isPasswordCorrectByLogin(dto);
    return this.newJwt(dto.login);
  }

  async refresh(refreshToken: string): Promise<JwtPair> {
    const payload = await this.checkRefreshJwt(refreshToken);
    return this.newJwt(payload.login);
  }
}
