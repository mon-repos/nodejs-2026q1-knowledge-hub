import {
  Controller,
  Query,
  Get,
  Post,
  Delete,
  Body,
  HttpCode,
  ParseUUIDPipe,
  Param,
} from '@nestjs/common';
import { CommentService } from './comment.service';
import { CommentEntity } from './entity/comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller('comment')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Get()
  findByArticleId(
    @Query('articleId', ParseUUIDPipe) articleId: string,
  ): CommentEntity[] {
    return this.commentService.findByArticleId(articleId);
  }

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string): CommentEntity {
    return this.commentService.findById(id);
  }

  @Post()
  create(@Body() dto: CreateCommentDto): CommentEntity {
    return this.commentService.create(dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@Param('id', ParseUUIDPipe) id: string): void {
    this.commentService.delete(id);
  }
}
