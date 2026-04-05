import { Injectable } from '@nestjs/common';
import { CategoryEntity } from 'src/category/entity/category.entity';
import { UserEntity } from 'src/user/entity/user.entity';
import { ArticleEntity } from 'src/article/entity/article.entity';
import { CommentEntity } from 'src/comment/entity/comment.entity';

@Injectable()
export class StorageService {
  readonly users: UserEntity[] = [];
  readonly articles: ArticleEntity[] = [];
  readonly comments: CommentEntity[] = [];
  readonly categories: CategoryEntity[] = [];
}
