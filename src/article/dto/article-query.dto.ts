import { ArticleStatus } from 'src/common/article-status.enum';
import { IsString, IsEnum, IsOptional, IsUUID } from 'class-validator';

export class ArticleQueryDto {
  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsString()
  tag?: string;
}
