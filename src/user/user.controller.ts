import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Body,
  Post,
  Put,
  Delete,
  HttpCode,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { PublicUser } from './types/public-user.type';
import { AuthenticatedRequest } from 'src/auth/types/authenticated-request.type';
import { ForbiddenError } from 'src/common/errors/app.error';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiBearerAuth()
  findAll(): Promise<PublicUser[]> {
    return this.userService.findAll();
  }

  @Get(':id')
  @ApiBearerAuth()
  findById(@Param('id', ParseUUIDPipe) id: string): Promise<PublicUser> {
    return this.userService.findById(id);
  }

  @Post()
  @ApiBearerAuth()
  create(
    @Body() dto: CreateUserDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<PublicUser> {
    if (req.user.role !== 'admin')
      throw new ForbiddenError('Not enough rights');

    return this.userService.create(dto);
  }

  @Put(':id')
  @ApiBearerAuth()
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePasswordDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<PublicUser> {
    return this.userService.update(id, dto, req.user);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @HttpCode(204)
  delete(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<void> {
    if (req.user.role !== 'admin')
      throw new ForbiddenError('Not enough rights');

    return this.userService.delete(id);
  }
}
