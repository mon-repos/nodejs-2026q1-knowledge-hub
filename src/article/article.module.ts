import { Module } from '@nestjs/common';
import { ArticleController } from './article.controller';
import { ArticleService } from './article.service';
import { CommentModule } from 'src/comment/comment.module';
import { PrismaModule } from '../prisma/prisma.module';
import { RagModule } from 'src/ai/rag/rag.module';

@Module({
  controllers: [ArticleController],
  providers: [ArticleService],
  imports: [CommentModule, PrismaModule, RagModule],
  exports: [ArticleService],
})
export class ArticleModule {}
