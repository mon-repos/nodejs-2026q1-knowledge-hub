import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { StorageService } from 'src/common/storage/storage.service';
import { CategoryEntity } from './entity/category.entity';
import { randomUUID } from 'node:crypto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ArticleService } from 'src/article/article.service';

@Injectable()
export class CategoryService {
  constructor(
    private readonly storageService: StorageService,
    private readonly articleService: ArticleService,
  ) {}

  findAll(): CategoryEntity[] {
    return this.storageService.categories;
  }

  findById(id: string): CategoryEntity {
    const category = this.storageService.categories.find(
      (category) => category.id === id,
    );

    if (!category) throw new NotFoundException('Category not found');

    return category;
  }

  create(dto: CreateCategoryDto): CategoryEntity {
    const category = { id: randomUUID(), ...dto };

    this.storageService.categories.push(category);

    return category;
  }

  update(id: string, dto: UpdateCategoryDto): CategoryEntity {
    const category = this.storageService.categories.find(
      (category) => category.id === id,
    );

    if (!category) throw new NotFoundException('Category not found');

    const hasAnyField = 'name' in dto || 'description' in dto;

    if (!hasAnyField) {
      throw new BadRequestException('At least one field must be provided');
    }

    if ('name' in dto) category.name = dto.name;
    if ('description' in dto) category.description = dto.description;

    return category;
  }

  delete(id: string): void {
    const index = this.storageService.categories.findIndex(
      (category) => category.id === id,
    );

    if (index === -1) throw new NotFoundException('Category not found');

    this.storageService.categories.splice(index, 1);
    // TODO: nulify related articles
    this.articleService.nullifyCategoryId(id);
  }
}
