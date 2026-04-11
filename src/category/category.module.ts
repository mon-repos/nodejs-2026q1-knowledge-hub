import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { StorageModule } from 'src/common/storage/storage.module';
import { ArticleModule } from 'src/article/article.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  providers: [CategoryService],
  controllers: [CategoryController],
  imports: [StorageModule, ArticleModule, PrismaModule],
})
export class CategoryModule {}
