import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Body,
  Post,
  Put,
  Delete,
  HttpCode,
  Query,
  Req,
} from '@nestjs/common';
import { ArticleService } from './article.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { ArticleQueryDto } from './dto/article-query.dto';
import { ArticleEntity } from './entity/article.entity';
import { UpdateArticleDto } from './dto/update-article.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthenticatedRequest } from 'src/auth/types/authenticated-request.type';
import { ForbiddenError } from 'src/common/errors/app.error';

@Controller('article')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Get()
  @ApiBearerAuth()
  findAll(@Query() query: ArticleQueryDto): Promise<ArticleEntity[]> {
    return this.articleService.findAll(query);
  }

  @Get(':id')
  @ApiBearerAuth()
  findById(@Param('id', ParseUUIDPipe) id: string): Promise<ArticleEntity> {
    return this.articleService.findById(id);
  }

  @Post()
  @ApiBearerAuth()
  create(
    @Body() dto: CreateArticleDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<ArticleEntity> {
    if (req.user.role === 'viewer')
      throw new ForbiddenError('Not enough rights');

    return this.articleService.create(dto, req.user);
  }

  @Put(':id')
  @ApiBearerAuth()
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateArticleDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<ArticleEntity> {
    if (req.user.role === 'viewer')
      throw new ForbiddenError('Not enough rights');

    return this.articleService.update(id, dto, req.user);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @HttpCode(204)
  delete(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<void> {
    if (req.user.role === 'viewer')
      throw new ForbiddenError('Not enough rights');

    return this.articleService.delete(id, req.user);
  }
}
