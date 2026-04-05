import { Module } from '@nestjs/common';
import { ArticleController } from './article.controller';
import { ArticleService } from './article.service';
import { StorageModule } from 'src/common/storage/storage.module';
import { CommentModule } from 'src/comment/comment.module';

@Module({
  controllers: [ArticleController],
  providers: [ArticleService],
  imports: [StorageModule, CommentModule],
  exports: [ArticleService],
})
export class ArticleModule {}
