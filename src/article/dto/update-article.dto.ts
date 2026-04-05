import { ArticleStatus } from 'src/common/article-status.enum';
import { IsString, IsEnum, IsOptional, IsUUID, IsArray } from 'class-validator';

export class UpdateArticleDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @IsOptional()
  @IsUUID()
  authorId?: string | null;

  @IsOptional()
  @IsUUID()
  categoryId?: string | null; // Shall let nullify by request?

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
