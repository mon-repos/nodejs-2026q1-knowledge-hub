import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { ArticleModule } from 'src/article/article.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  providers: [CategoryService],
  controllers: [CategoryController],
  imports: [ArticleModule, PrismaModule],
})
export class CategoryModule {}
