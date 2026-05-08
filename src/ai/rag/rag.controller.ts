import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { RagService } from './rag.service';
//import { AiRateLimitGuard } from '../ai-rate-limit.guard';
import { IndexArticleDto } from './dto/index-article.dto';
import { RagSearchDto } from './dto/rag-search.dto';

@Controller('ai/rag')
export class RagController {
  constructor(private readonly ragService: RagService) {}

  @Post('index')
  @ApiBearerAuth()
  @HttpCode(200)
  index(@Body() dto: IndexArticleDto) {
    return this.ragService.index(
      dto.onlyPublished ?? true,
      dto.articleIds ?? null,
    );
  }

  @Post('search')
  @ApiBearerAuth()
  @HttpCode(200)
  search(@Body() dto: RagSearchDto) {
    return this.ragService.search({ limit: 5, ...dto });
  }
}
