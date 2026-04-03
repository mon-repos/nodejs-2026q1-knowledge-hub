import { Injectable, NotFoundException } from '@nestjs/common';
import { StorageService } from 'src/common/storage/storage.service';
import { CategoryEntity } from './entity/category.entity';
import { randomUUID } from 'node:crypto';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoryService {
  constructor(private readonly storageService: StorageService) {}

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

  update(id: string, dto: CreateCategoryDto): CategoryEntity {
    const index = this.storageService.categories.findIndex(
      (category) => category.id === id,
    );

    if (index === -1) throw new NotFoundException('Category not found');

    const category = { id, ...dto };

    this.storageService.categories[index] = category;

    return category;
  }

  delete(id: string): void {
    const index = this.storageService.categories.findIndex(
      (category) => category.id === id,
    );

    if (index === -1) throw new NotFoundException('Category not found');

    this.storageService.categories.splice(index, 1);
    // TODO - nulify related articles
  }
}
