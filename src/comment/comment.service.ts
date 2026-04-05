import {
  Injectable,
  UnprocessableEntityException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { StorageService } from 'src/common/storage/storage.service';
import { CommentEntity } from './entity/comment.entity';

import { CreateCommentDto } from './dto/create-comment.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class CommentService {
  constructor(private readonly storageService: StorageService) {}

  findById(id: string): CommentEntity {
    const comment = this.storageService.comments.find(
      (comment) => comment.id === id,
    );

    if (!comment) throw new NotFoundException('Comment not found');

    return comment;
  }

  findByArticleId(articleId: string): CommentEntity[] {
    const articleIndex = this.storageService.articles.findIndex(
      (article) => article.id === articleId,
    );

    if (articleIndex === -1) throw new BadRequestException('Article not found');

    return this.storageService.comments.filter(
      (comment) => comment.articleId === articleId,
    );
  }

  create(dto: CreateCommentDto): CommentEntity {
    const articleIndex = this.storageService.articles.findIndex(
      (article) => article.id === dto.articleId,
    );

    if (articleIndex === -1)
      throw new UnprocessableEntityException('Article not found');

    /*
    if ('authorId' in dto) {
      const authorIndex = this.storageService.users.findIndex(
        (user) => user.id === dto.authorId,
      );
      if (authorIndex === -1)
        throw new UnprocessableEntityException('Author not found');
    }
*/

    const comment = {
      id: randomUUID(),
      createdAt: Date.now(),
      authorId: dto.authorId ?? null,
      content: dto.content,
      articleId: dto.articleId,
    };

    this.storageService.comments.push(comment);

    return comment;
  }

  delete(id: string): void {
    const index = this.storageService.comments.findIndex(
      (comment) => comment.id === id,
    );

    if (index === -1) throw new NotFoundException('Comment not found');

    this.storageService.comments.splice(index, 1);
  }

  deleteByArticleId(id: string): void {
    this.storageService.comments.splice(
      0,
      this.storageService.comments.length,
      ...this.storageService.comments.filter((item) => item.articleId !== id),
    );
  }

  deleteByAuthorId(id: string): void {
    this.storageService.comments.splice(
      0,
      this.storageService.comments.length,
      ...this.storageService.comments.filter((item) => item.authorId !== id),
    );
  }
}
