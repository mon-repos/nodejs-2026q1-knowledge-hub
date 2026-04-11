import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
//import { StorageService } from 'src/common/storage/storage.service';
import { CategoryEntity } from './entity/category.entity';
//import { randomUUID } from 'node:crypto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
//import { ArticleService } from 'src/article/article.service';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class CategoryService {
  constructor(
    //private readonly storageService: StorageService,
    //private readonly articleService: ArticleService,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(): Promise<CategoryEntity[]> {
    //return this.storageService.categories;
    return this.prisma.category.findMany();
  }

  async findById(id: string): Promise<CategoryEntity> {
    const category = await this.prisma.category.findUnique({
      where: { id: id },
    });

    /*
    const category = this.storageService.categories.find(
      (category) => category.id === id,
    );*/

    if (!category) throw new NotFoundException('Category not found');

    return category;
  }

  async create(dto: CreateCategoryDto): Promise<CategoryEntity> {
    return this.prisma.category.create({
      data: dto,
    });

    /*
    const category = { id: randomUUID(), ...dto };

    this.storageService.categories.push(category);

    return category;
    */
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<CategoryEntity> {
    /*
    const category = this.storageService.categories.find(
      (category) => category.id === id,
    );*/

    const hasAnyField = 'name' in dto || 'description' in dto;

    if (!hasAnyField) {
      throw new BadRequestException('At least one field must be provided');
    }

    await this.findById(id);

    // if (!category) throw new NotFoundException('Category not found');

    /*
    if ('name' in dto) category.name = dto.name;
    if ('description' in dto) category.description = dto.description;

    return category;*/
    return this.prisma.category.update({ where: { id: id }, data: dto });
  }

  async delete(id: string): Promise<void> {
    /*
    const index = this.storageService.categories.findIndex(
      (category) => category.id === id,
    );

    if (index === -1) throw new NotFoundException('Category not found');

    this.storageService.categories.splice(index, 1);
    // TODO: nulify related articles
    this.articleService.nullifyCategoryId(id);
    */
    await this.findById(id);
    await this.prisma.category.delete({ where: { id: id } });
  }
}
