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
} from '@nestjs/common';

import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CategoryEntity } from './entity/category.entity';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  findAll(): Promise<CategoryEntity[]> {
    return this.categoryService.findAll();
  }

  @Get(':categoryId')
  findById(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
  ): Promise<CategoryEntity> {
    return this.categoryService.findById(categoryId);
  }

  @Post()
  create(@Body() dto: CreateCategoryDto): Promise<CategoryEntity> {
    return this.categoryService.create(dto);
  }

  @Put(':categoryId')
  update(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Body() dto: UpdateCategoryDto,
  ): Promise<CategoryEntity> {
    return this.categoryService.update(categoryId, dto);
  }

  @Delete(':categoryId')
  @HttpCode(204)
  delete(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
  ): Promise<void> {
    return this.categoryService.delete(categoryId);
  }
}
