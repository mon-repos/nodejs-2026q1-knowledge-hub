import { Module } from '@nestjs/common';
import { CommentController } from './comment.controller';
import { CommentService } from './comment.service';
import { StorageModule } from 'src/common/storage/storage.module';

@Module({
  controllers: [CommentController],
  providers: [CommentService],
  imports: [StorageModule],
  exports: [CommentService],
})
export class CommentModule {}
