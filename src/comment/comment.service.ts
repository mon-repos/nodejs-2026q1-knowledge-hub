import {
  Injectable,
  UnprocessableEntityException,
  NotFoundException,
  //BadRequestException,
} from '@nestjs/common';
import { StorageService } from 'src/common/storage/storage.service';
import { CommentEntity } from './entity/comment.entity';

import { CreateCommentDto } from './dto/create-comment.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommentService {
  constructor(
    private readonly storageService: StorageService,
    private readonly prisma: PrismaService,
  ) {}

  async findById(id: string): Promise<CommentEntity> {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) throw new NotFoundException('Comment not found');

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

  async create(dto: CreateCommentDto): Promise<CommentEntity> {
    if (dto.authorId) {
      const author = await this.prisma.user.findUnique({
        where: { id: dto.authorId },
        select: { id: true },
      });

      if (!author) {
        throw new UnprocessableEntityException('Author not found');
      }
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

  async delete(id: string): Promise<void> {
    await this.findById(id);
    await this.prisma.comment.delete({ where: { id } });
  }
  /*
  async deleteByArticleId(id: string): Promise<void> {
    await this.prisma.comment.deleteMany({ where: { articleId: id } });
  }

  async deleteByAuthorId(id: string): Promise<void> {
    await this.prisma.comment.deleteMany({ where: { authorId: id } });
  }*/
}
