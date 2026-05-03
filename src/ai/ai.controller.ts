import {
  Controller,
  Body,
  Param,
  ParseUUIDPipe,
  Post,
  HttpCode,
  Get,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { SummarizeArticleDto } from './dto/summarize-article.dto';
import { AnalyzeArticleDto } from './dto/analyze-article.dto';
import { TranslateArticleDto } from './dto/translate-article.dto';
import { AiRateLimitGuard } from './ai-rate-limit.guard';

@UseGuards(AiRateLimitGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('articles/:articleId/summarize')
  @ApiBearerAuth()
  @HttpCode(200)
  summarize(
    @Param('articleId', ParseUUIDPipe) articleId: string,
    @Body() dto: SummarizeArticleDto,
  ) {
    return this.aiService.summarize(articleId, dto.maxLength ?? 'medium');
  }

  @Post('articles/:articleId/analyze')
  @ApiBearerAuth()
  @HttpCode(200)
  analyze(
    @Param('articleId', ParseUUIDPipe) articleId: string,
    @Body() dto: AnalyzeArticleDto,
  ) {
    return this.aiService.analyze(articleId, dto.task ?? 'review');
  }

  @Post('articles/:articleId/translate')
  @ApiBearerAuth()
  @HttpCode(200)
  translate(
    @Param('articleId', ParseUUIDPipe) articleId: string,
    @Body() dto: TranslateArticleDto,
  ) {
    return this.aiService.translate(articleId, dto);
  }

  @Get('usage')
  @ApiBearerAuth()
  @HttpCode(200)
  usageStat() {
    return this.aiService.usageStat();
  }
}
