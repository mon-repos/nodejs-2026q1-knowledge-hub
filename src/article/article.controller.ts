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
} from '@nestjs/common';
import { ArticleService } from './article.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { ArticleQueryDto } from './dto/article-query.dto';
import { ArticleEntity } from './entity/article.entity';
import { UpdateArticleDto } from './dto/update-article.dto';

@Controller('article')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Get()
  findAll(@Query() query: ArticleQueryDto): Promise<ArticleEntity[]> {
    return this.articleService.findAll(query);
  }

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string): Promise<ArticleEntity> {
    return this.articleService.findById(id);
  }

  @Post()
  create(@Body() dto: CreateArticleDto): Promise<ArticleEntity> {
    return this.articleService.create(dto);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateArticleDto,
  ): Promise<ArticleEntity> {
    return this.articleService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.articleService.delete(id);
  }
}
