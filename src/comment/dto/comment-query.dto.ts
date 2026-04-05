import { IsUUID } from 'class-validator';

export class CommentQueryDto {
  @IsUUID()
  articleId: string;
}
