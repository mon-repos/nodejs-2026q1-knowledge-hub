import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { GeminiService } from './gemini.service';
import { ArticleModule } from 'src/article/article.module';
import { AiTrackingService } from './ai-tracking.service';

@Module({
  imports: [ArticleModule],
  controllers: [AiController],
  providers: [AiService, GeminiService, AiTrackingService],
})
export class AiModule {}
