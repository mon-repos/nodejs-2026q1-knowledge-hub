import {
  Injectable,
  NotFoundException,
  BadRequestException,
  // UnprocessableEntityException,
} from '@nestjs/common';

import { StorageService } from 'src/common/storage/storage.service';
import { randomUUID } from 'node:crypto';
import { ArticleEntity } from './entity/article.entity';
import { CreateArticleDto } from './dto/create-article.dto';
import { ArticleStatus } from 'src/common/article-status.enum';
import { ArticleQueryDto } from './dto/article-query.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { CommentService } from 'src/comment/comment.service';

@Injectable()
export class ArticleService {
  constructor(
    private readonly storageService: StorageService,
    private readonly commentService: CommentService,
  ) {}

  findAll(dto: ArticleQueryDto): ArticleEntity[] {
    let articles = this.storageService.articles.slice();
    if ('categoryId' in dto)
      articles = articles.filter(
        (article) => article.categoryId === dto.categoryId,
      );

    if ('status' in dto)
      articles = articles.filter((article) => article.status === dto.status);

    if ('tag' in dto)
      articles = articles.filter(
        (article) => article.tags.findIndex((tag) => tag === dto.tag) >= 0,
      );

    return articles;
  }

  findById(id: string): ArticleEntity {
    const article = this.storageService.articles.find(
      (article) => article.id === id,
    );

    if (!article) throw new NotFoundException('Article not found');

    return article;
  }

  create(dto: CreateArticleDto): ArticleEntity {
    const timestamp = Date.now();
    /*
    if ('authorId' in dto) {
      const authorIndex = this.storageService.users.findIndex(
        (user) => user.id === dto.authorId,
      );
      if (authorIndex === -1)
        throw new UnprocessableEntityException('Author not found');
    }

    if ('categoryId' in dto) {
      const categoryIndex = this.storageService.categories.findIndex(
        (category) => category.id === dto.categoryId,
      );
      if (categoryIndex === -1)
        throw new UnprocessableEntityException('Category not found');
    }
*/
    const article = {
      id: randomUUID(),
      title: dto.title,
      content: dto.content,
      status: dto.status ?? ArticleStatus.DRAFT,
      authorId: dto.authorId ?? null,
      categoryId: dto.categoryId ?? null,
      tags: dto.tags ?? [],
      createdAt: timestamp,
      updatedAt: timestamp,
    }; //what if no authorId or categoryId provided?

    this.storageService.articles.push(article);

    return article;
  }

  update(id: string, dto: UpdateArticleDto): ArticleEntity {
    const article = this.storageService.articles.find(
      (article) => article.id === id,
    );

    if (!article) throw new NotFoundException('Article not found');

    const hasAnyField =
      'title' in dto ||
      'content' in dto ||
      'status' in dto ||
      'authorId' in dto ||
      'categoryId' in dto ||
      'tags' in dto;

    if (!hasAnyField) {
      throw new BadRequestException('At least one field must be provided');
    }

    article.updatedAt = Date.now();
    if ('title' in dto) article.title = dto.title;
    if ('content' in dto) article.content = dto.content;
    if ('authorId' in dto) article.authorId = dto.authorId;
    if ('categoryId' in dto) article.categoryId = dto.categoryId;
    if ('status' in dto) article.status = dto.status;
    if ('tags' in dto) article.tags = dto.tags;

    return article;
  }

  delete(id: string): void {
    const index = this.storageService.articles.findIndex(
      (article) => article.id === id,
    );

    if (index === -1) throw new NotFoundException('Article not found');

    this.storageService.articles.splice(index, 1);
    this.commentService.deleteByArticleId(id);
  }

  nullifyAuthorId(authorId: string) {
    this.storageService.articles.forEach((article) => {
      if (article.authorId === authorId) article.authorId = null;
    });
  }

  nullifyCategoryId(categoryId: string) {
    this.storageService.articles.forEach((article) => {
      if (article.categoryId === categoryId) article.categoryId = null;
    });
  }
}
