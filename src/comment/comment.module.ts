import { Module } from '@nestjs/common';
import { CommentController } from './comment.controller';
import { CommentService } from './comment.service';
import { StorageModule } from 'src/common/storage/storage.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  controllers: [CommentController],
  providers: [CommentService],
  imports: [StorageModule, PrismaModule],
  exports: [CommentService],
})
export class CommentModule {}
