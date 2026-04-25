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
  Req,
} from '@nestjs/common';
import { CommentService } from './comment.service';
import { CommentEntity } from './entity/comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthenticatedRequest } from 'src/auth/types/authenticated-request.type';
import { ForbiddenError } from 'src/common/errors/app.error';

@Controller('comment')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Get()
  @ApiBearerAuth()
  findByArticleId(
    @Query('articleId', ParseUUIDPipe) articleId: string,
  ): Promise<CommentEntity[]> {
    return this.commentService.findByArticleId(articleId);
  }

  @Get(':id')
  @ApiBearerAuth()
  findById(@Param('id', ParseUUIDPipe) id: string): Promise<CommentEntity> {
    return this.commentService.findById(id);
  }

  @Post()
  @ApiBearerAuth()
  create(
    @Body() dto: CreateCommentDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<CommentEntity> {
    if (req.user.role === 'viewer')
      throw new ForbiddenError('Not enough rights');

    return this.commentService.create(dto, req.user);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @HttpCode(204)
  delete(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<void> {
    if (req.user.role === 'viewer')
      throw new ForbiddenError('Not enough rights');

    return this.commentService.delete(id, req.user);
  }
}
