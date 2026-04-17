import {
  Controller,
  Body,
  Post,
  UnauthorizedException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import { LoginPasswordDto } from './dto/login-password.dto/login-password.dto';
import { AuthService } from './auth.service';
//import type { SignupMessage } from './types/signup-message.type';
import type { JwtPair } from './types/jwt-pair.type';
import { Public } from './decorators/public/public.decorator';
import type { PublicUser } from 'src/user/types/public-user.type';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @Public()
  signup(@Body() dto: LoginPasswordDto): Promise<PublicUser> {
    return this.authService.signup(dto);
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginPasswordDto): Promise<JwtPair> {
    return this.authService.login(dto);
  }

  @Post('refresh')
  @Public()
  @HttpCode(HttpStatus.OK)
  refresh(@Body() body): Promise<JwtPair> {
    if (
      !('refreshToken' in body) ||
      !body.refreshToken ||
      typeof body.refreshToken !== 'string'
    ) {
      throw new UnauthorizedException('refreshToken is required');
    }
    return this.authService.refresh(body.refreshToken);
  }
}
