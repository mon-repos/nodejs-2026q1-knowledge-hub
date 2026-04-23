import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnprocessableEntityException,
  ForbiddenException,
} from '@nestjs/common';

//import { StorageService } from 'src/common/storage/storage.service';
import { ArticleEntity } from './entity/article.entity';
import { CreateArticleDto } from './dto/create-article.dto';
import { ArticleQueryDto } from './dto/article-query.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
//import { CommentService } from 'src/comment/comment.service';
import { PrismaService } from '../prisma/prisma.service';
import type { JwtCheckResult } from 'src/auth/types/jwt-check-result.type';

@Injectable()
export class ArticleService {
  constructor(
    //private readonly storageService: StorageService,
    //private readonly commentService: CommentService,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(dto: ArticleQueryDto): Promise<ArticleEntity[]> {
    const articles = await this.prisma.article.findMany({
      where: {
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.tag !== undefined
          ? {
              tags: {
                some: {
                  name: dto.tag,
                },
              },
            }
          : {}),
      },
      include: {
        tags: {
          select: {
            name: true,
          },
        },
      },
    });

    return articles.map((item) => ({
      ...item,
      createdAt: item.createdAt.getTime(),
      updatedAt: item.updatedAt.getTime(),
      tags: item.tags.map((item) => item.name),
    }));
  }

  async findById(id: string): Promise<ArticleEntity> {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: {
        tags: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!article) throw new NotFoundException('Article not found');

    return {
      ...article,
      createdAt: article.createdAt.getTime(),
      updatedAt: article.updatedAt.getTime(),
      tags: article.tags.map((item) => item.name),
    };
  }

  //update if non-admin creates article with authorId it should match his userId
  async create(
    dto: CreateArticleDto,
    sender: JwtCheckResult,
  ): Promise<ArticleEntity> {
    if (sender.role !== 'admin') {
      if ('authorId' in dto) {
        if (sender.userId !== dto.authorId)
          throw new ForbiddenException('Not enough rights');
      } else dto.authorId = sender.userId;
    }

    if (dto.authorId && sender.role === 'admin') {
      const author = await this.prisma.user.findUnique({
        where: { id: dto.authorId },
        select: { id: true },
      });

      if (!author) {
        throw new UnprocessableEntityException('Author not found');
      }
    }

    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
        select: { id: true },
      });

      if (!category) {
        throw new UnprocessableEntityException('Category not found');
      }
    }

    const { tags, ...articleData } = dto;

    const article = await this.prisma.article.create({
      data: {
        ...articleData,
        tags: {
          connectOrCreate: tags.map((name) => ({
            where: { name },
            create: { name },
          })),
        },
      },
      include: {
        tags: {
          select: {
            name: true,
          },
        },
      },
    });

    return {
      ...article,
      createdAt: article.createdAt.getTime(),
      updatedAt: article.updatedAt.getTime(),
      tags: article.tags.map((item) => item.name),
    };
  }

  async update(
    id: string,
    dto: UpdateArticleDto,
    sender: JwtCheckResult,
  ): Promise<ArticleEntity> {
    const oldArticle = await this.findById(id);
    /*
    if (
      user.role !== 'admin' &&
      !(user.role === 'editor' && oldArticle.authorId === user.userId)
    )
      throw new ForbiddenException('Not enough rights');
      */

    if (sender.role !== 'admin') {
      if (oldArticle.authorId !== sender.userId)
        throw new ForbiddenException('Not enough rights');
      if ('authorId' in dto) {
        if (sender.userId !== dto.authorId)
          throw new ForbiddenException('Not enough rights');
      }
    }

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

    if (dto.authorId) {
      //if (user.role !== 'admin')
      // throw new ForbiddenException('Not enough rights');

      const author = await this.prisma.user.findUnique({
        where: { id: dto.authorId },
        select: { id: true },
      });

      if (!author) {
        throw new UnprocessableEntityException('Author not found');
      }
    }

    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
        select: { id: true },
      });

      if (!category) {
        throw new UnprocessableEntityException('Category not found');
      }
    }

    const { tags, ...articleData } = dto;

    const article = await this.prisma.article.update({
      where: { id },
      data: {
        ...articleData,
        ...(tags !== undefined
          ? {
              tags: {
                set: [],
                connectOrCreate: tags.map((name) => ({
                  where: { name },
                  create: { name },
                })),
              },
            }
          : {}),
      },
      include: {
        tags: {
          select: {
            name: true,
          },
        },
      },
    });

    return {
      ...article,
      createdAt: article.createdAt.getTime(),
      updatedAt: article.updatedAt.getTime(),
      tags: article.tags.map((item) => item.name),
    };
  }

  async delete(id: string, user: JwtCheckResult): Promise<void> {
    const article = await this.findById(id);

    if (
      user.role !== 'admin' &&
      !(user.role === 'editor' && article.authorId === user.userId)
    )
      throw new ForbiddenException('Not enough rights');

    await this.prisma.article.delete({ where: { id } });
  }
}
