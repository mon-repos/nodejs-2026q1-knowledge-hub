import { Injectable } from '@nestjs/common';
import { CategoryEntity } from './entity/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundError, ValidationError } from 'src/common/errors/app.error';

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<CategoryEntity[]> {
    return this.prisma.category.findMany();
  }

  async findById(id: string): Promise<CategoryEntity> {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) throw new NotFoundError('Category not found');

    return category;
  }

  async create(dto: CreateCategoryDto): Promise<CategoryEntity> {
    return this.prisma.category.create({
      data: dto,
    });
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<CategoryEntity> {
    const hasAnyField = 'name' in dto || 'description' in dto;

    if (!hasAnyField) {
      throw new ValidationError('At least one field must be provided');
    }

    await this.findById(id);

    return this.prisma.category.update({ where: { id }, data: dto });
  }

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.prisma.category.delete({ where: { id } });
  }
}
