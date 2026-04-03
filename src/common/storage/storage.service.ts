import { Injectable } from '@nestjs/common';
import { CategoryEntity } from 'src/category/entity/category.entity';
import { UserEntity } from 'src/user/entity/user.entity';

@Injectable()
export class StorageService {
  readonly users: UserEntity[] = [];
  readonly articles = [];
  readonly comments = [];
  readonly categories: CategoryEntity[] = [];
}
