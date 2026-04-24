import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { CommentEntity } from './entity/comment.entity';

import { CreateCommentDto } from './dto/create-comment.dto';
import { PrismaService } from '../prisma/prisma.service';
import type { JwtCheckResult } from 'src/auth/types/jwt-check-result.type';
import { NotFoundError, ForbiddenError } from 'src/common/errors/app.error';

@Injectable()
export class CommentService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<CommentEntity> {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) throw new NotFoundError('Comment not found');

    return {
      ...comment,
      createdAt: comment.createdAt.getTime(),
    };
  }

  async findByArticleId(articleId: string): Promise<CommentEntity[]> {
    const comments = await this.prisma.comment.findMany({
      where: { articleId },
    });

    return comments.map((item) => ({
      ...item,
      createdAt: item.createdAt.getTime(),
    }));
  }

  //update if user can create only with authorId=userId
  async create(
    dto: CreateCommentDto,
    sender: JwtCheckResult,
  ): Promise<CommentEntity> {
    if (sender.role === 'admin' && dto.authorId) {
      const author = await this.prisma.user.findUnique({
        where: { id: dto.authorId },
        select: { id: true },
      });

      if (!author) {
        throw new UnprocessableEntityException('Author not found');
      }
    }

    if (sender.role !== 'admin') {
      if ('authorId' in dto) {
        if (sender.userId !== dto.authorId)
          throw new ForbiddenError('Not enough rights');
      } else dto.authorId = sender.userId;
    }

    if (dto.articleId) {
      const article = await this.prisma.article.findUnique({
        where: { id: dto.articleId },
        select: { id: true },
      });

      if (!article) {
        throw new UnprocessableEntityException('Article not found');
      }
    }

    const comment = await this.prisma.comment.create({
      data: dto,
    });
    return {
      ...comment,
      createdAt: comment.createdAt.getTime(),
    };
  }

  async delete(id: string, sender: JwtCheckResult): Promise<void> {
    const comment = await this.findById(id);

    if (sender.role !== 'admin' && comment.authorId !== sender.userId)
      throw new ForbiddenError('Not enough rights');

    await this.prisma.comment.delete({ where: { id } });
  }
}
