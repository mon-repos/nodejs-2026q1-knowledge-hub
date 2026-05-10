import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { GeminiService } from './gemini.service';
import { ArticleModule } from 'src/article/article.module';
import { AiTrackingService } from './ai-tracking.service';
import { AiRateLimitGuard } from './ai-rate-limit.guard';
import { RagModule } from './rag/rag.module';

@Module({
  imports: [ArticleModule, RagModule],
  controllers: [AiController],
  providers: [AiService, GeminiService, AiTrackingService, AiRateLimitGuard],
})
export class AiModule {}
