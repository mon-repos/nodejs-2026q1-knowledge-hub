import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ArticleStatus, UserRole } from '@prisma/client';
import { ArticleService } from './article.service';

describe('ArticleService', () => {
  let service: ArticleService;

  const prisma = {
    article: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
    category: {
      findUnique: vi.fn(),
    },
  };

  const articleId = 'article_id';
  const authorId = 'author_id';
  const anotherAuthorId = 'another_author_id';
  const categoryId = 'category_id';
  const anotherCategoryId = 'another_category_id';

  const title = 'Article title';
  const content = 'Article content';
  const tagA = 'tag-a';
  const tagB = 'tag-b';
  const tagC = 'tag-c';

  const nowDate = new Date('2026-01-01T00:00:00.000Z');
  const nowString = nowDate.getTime();

  const editorSender = {
    login: 'editor_login',
    role: UserRole.editor,
    userId: authorId,
  };

  const adminSender = {
    login: 'admin_login',
    role: UserRole.admin,
    userId: 'admin_id',
  };

  const createDtoBase = {
    title: title,
    content: content,
    status: ArticleStatus.draft,
    categoryId: categoryId,
    tags: [tagA, tagB],
  };

  const articleFromDbResult = {
    id: articleId,
    title: title,
    content: content,
    status: ArticleStatus.draft,
    authorId: authorId,
    categoryId: categoryId,
    createdAt: nowDate,
    updatedAt: nowDate,
    tags: [{ name: tagA }, { name: tagB }],
  };

  const articleResult = {
    id: articleId,
    title: title,
    content: content,
    status: ArticleStatus.draft,
    authorId: authorId,
    categoryId: categoryId,
    createdAt: nowString,
    updatedAt: nowString,
    tags: [tagA, tagB],
  };

  const updatedArticleFromDbResult = {
    id: articleId,
    title: title,
    content: content,
    status: ArticleStatus.published,
    authorId: authorId,
    categoryId: categoryId,
    createdAt: nowDate,
    updatedAt: nowDate,
    tags: [{ name: tagA }, { name: tagC }],
  };

  const updatedArticleResult = {
    id: articleId,
    title: title,
    content: content,
    status: ArticleStatus.published,
    authorId: authorId,
    categoryId: categoryId,
    createdAt: nowString,
    updatedAt: nowString,
    tags: [tagA, tagC],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ArticleService(prisma as any);
  });

  it('should return array of articles from findAll without filters', async () => {
    prisma.article.findMany.mockResolvedValueOnce([
      articleFromDbResult,
      articleFromDbResult,
    ]);

    await expect(service.findAll({})).resolves.toStrictEqual([
      articleResult,
      articleResult,
    ]);

    expect(prisma.article.findMany).toHaveBeenCalledWith({
      where: {},
      include: {
        tags: {
          select: {
            name: true,
          },
        },
      },
    });
  });

  it('should apply filters in findAll', async () => {
    prisma.article.findMany.mockResolvedValueOnce([updatedArticleFromDbResult]);

    await expect(
      service.findAll({
        categoryId: categoryId,
        status: ArticleStatus.published,
        tag: tagA,
      }),
    ).resolves.toStrictEqual([updatedArticleResult]);

    expect(prisma.article.findMany).toHaveBeenCalledWith({
      where: {
        categoryId: categoryId,
        status: ArticleStatus.published,
        tags: {
          some: {
            name: tagA,
          },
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
  });

  it('should throw not found if article not exist', async () => {
    prisma.article.findUnique.mockResolvedValueOnce(null);

    await expect(service.findById(articleId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should let non-admin create article without authorId', async () => {
    prisma.category.findUnique.mockResolvedValueOnce({ id: categoryId });
    prisma.article.create.mockResolvedValueOnce(articleFromDbResult);

    await expect(
      service.create({ ...createDtoBase }, editorSender),
    ).resolves.toStrictEqual(articleResult);

    expect(prisma.category.findUnique).toHaveBeenCalledWith({
      where: { id: categoryId },
      select: { id: true },
    });

    expect(prisma.article.create).toHaveBeenCalledWith({
      data: {
        title: title,
        content: content,
        status: ArticleStatus.draft,
        authorId: authorId,
        categoryId: categoryId,
        tags: {
          connectOrCreate: [
            {
              where: { name: tagA },
              create: { name: tagA },
            },
            {
              where: { name: tagB },
              create: { name: tagB },
            },
          ],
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
  });

  it('should throw if non-admin creates article with another authorId', async () => {
    await expect(
      service.create(
        {
          ...createDtoBase,
          authorId: anotherAuthorId,
        },
        editorSender,
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw if admin creates article with not existing authorId', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(null);

    await expect(
      service.create(
        {
          ...createDtoBase,
          authorId: anotherAuthorId,
        },
        adminSender,
      ),
    ).rejects.toThrow(UnprocessableEntityException);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: anotherAuthorId },
      select: { id: true },
    });
  });

  it('should throw if category does not exist at creation', async () => {
    prisma.category.findUnique.mockResolvedValueOnce(null);

    await expect(
      service.create({ ...createDtoBase }, editorSender),
    ).rejects.toThrow(UnprocessableEntityException);

    expect(prisma.category.findUnique).toHaveBeenCalledWith({
      where: { id: categoryId },
      select: { id: true },
    });
  });

  it('should let owner update status and tags', async () => {
    prisma.article.findUnique.mockResolvedValueOnce(articleFromDbResult);
    prisma.article.update.mockResolvedValueOnce(updatedArticleFromDbResult);

    await expect(
      service.update(
        articleId,
        {
          status: ArticleStatus.published,
          tags: [tagA, tagC],
        },
        editorSender,
      ),
    ).resolves.toStrictEqual(updatedArticleResult);

    expect(prisma.article.update).toHaveBeenCalledWith({
      where: { id: articleId },
      data: {
        status: ArticleStatus.published,
        tags: {
          set: [],
          connectOrCreate: [
            {
              where: { name: tagA },
              create: { name: tagA },
            },
            {
              where: { name: tagC },
              create: { name: tagC },
            },
          ],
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
  });

  it('should throw if non-admin updates another author article', async () => {
    prisma.article.findUnique.mockResolvedValueOnce({
      ...articleFromDbResult,
      authorId: anotherAuthorId,
    });

    await expect(
      service.update(articleId, { title: 'New title' }, editorSender),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw if update dto is empty', async () => {
    prisma.article.findUnique.mockResolvedValueOnce(articleFromDbResult);

    await expect(service.update(articleId, {}, adminSender)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should throw if author does not exist at update', async () => {
    prisma.article.findUnique.mockResolvedValueOnce(articleFromDbResult);
    prisma.user.findUnique.mockResolvedValueOnce(null);

    await expect(
      service.update(
        articleId,
        {
          authorId: anotherAuthorId,
        },
        adminSender,
      ),
    ).rejects.toThrow(UnprocessableEntityException);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: anotherAuthorId },
      select: { id: true },
    });
  });

  it('should throw if category does not exist at update', async () => {
    prisma.article.findUnique.mockResolvedValueOnce(articleFromDbResult);
    prisma.category.findUnique.mockResolvedValueOnce(null);

    await expect(
      service.update(
        articleId,
        {
          categoryId: anotherCategoryId,
        },
        adminSender,
      ),
    ).rejects.toThrow(UnprocessableEntityException);

    expect(prisma.category.findUnique).toHaveBeenCalledWith({
      where: { id: anotherCategoryId },
      select: { id: true },
    });
  });

  it('should let editor delete own article', async () => {
    prisma.article.findUnique.mockResolvedValueOnce(articleFromDbResult);
    prisma.article.delete.mockResolvedValueOnce(articleFromDbResult);

    await expect(
      service.delete(articleId, {
        ...editorSender,
        role: UserRole.editor,
      }),
    ).resolves.toBeUndefined();

    expect(prisma.article.delete).toHaveBeenCalledWith({
      where: { id: articleId },
    });
  });

  it('should throw if editor deletes another author article', async () => {
    prisma.article.findUnique.mockResolvedValueOnce({
      ...articleFromDbResult,
      authorId: anotherAuthorId,
    });

    await expect(
      service.delete(articleId, {
        ...editorSender,
        role: UserRole.editor,
      }),
    ).rejects.toThrow(ForbiddenException);

    expect(prisma.article.delete).not.toHaveBeenCalled();
  });
});
