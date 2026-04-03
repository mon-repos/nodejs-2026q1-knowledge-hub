import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { StorageModule } from 'src/common/storage/storage.module';

@Module({
  providers: [CategoryService],
  controllers: [CategoryController],
  imports: [StorageModule],
})
export class CategoryModule {}
