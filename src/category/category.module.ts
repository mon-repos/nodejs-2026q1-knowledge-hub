import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { StorageModule } from 'src/common/storage/storage.module';
import { ArticleModule } from 'src/article/article.module';

@Module({
  providers: [CategoryService],
  controllers: [CategoryController],
  imports: [StorageModule, ArticleModule],
})
export class CategoryModule {}
