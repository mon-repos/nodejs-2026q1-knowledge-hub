import { Module } from '@nestjs/common';
import { ArticleController } from './article.controller';
import { ArticleService } from './article.service';
import { StorageModule } from 'src/common/storage/storage.module';

@Module({
  controllers: [ArticleController],
  providers: [ArticleService],
  imports: [StorageModule],
})
export class ArticleModule {}
