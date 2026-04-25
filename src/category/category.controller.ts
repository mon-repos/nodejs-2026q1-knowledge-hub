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

import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CategoryEntity } from './entity/category.entity';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthenticatedRequest } from 'src/auth/types/authenticated-request.type';
import { ForbiddenError } from 'src/common/errors/app.error';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @ApiBearerAuth()
  findAll(): Promise<CategoryEntity[]> {
    return this.categoryService.findAll();
  }

  @Get(':categoryId')
  @ApiBearerAuth()
  findById(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
  ): Promise<CategoryEntity> {
    return this.categoryService.findById(categoryId);
  }

  @Post()
  @ApiBearerAuth()
  create(
    @Body() dto: CreateCategoryDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<CategoryEntity> {
    if (req.user.role !== 'admin')
      throw new ForbiddenError('Not enough rights');

    return this.categoryService.create(dto);
  }

  @Put(':categoryId')
  @ApiBearerAuth()
  update(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Body() dto: UpdateCategoryDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<CategoryEntity> {
    if (req.user.role !== 'admin')
      throw new ForbiddenError('Not enough rights');

    return this.categoryService.update(categoryId, dto);
  }

  @Delete(':categoryId')
  @ApiBearerAuth()
  @HttpCode(204)
  delete(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<void> {
    if (req.user.role !== 'admin')
      throw new ForbiddenError('Not enough rights');

    return this.categoryService.delete(categoryId);
  }
}
