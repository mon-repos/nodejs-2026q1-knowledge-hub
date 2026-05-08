import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import {
  IsUUID,
  IsArray,
  IsOptional,
  IsString,
  IsInt,
  Min,
  Max,
  IsEnum,
} from 'class-validator';
import { ArticleStatus } from 'src/generated/prisma/enums';

export class RagSearchDto {
  @IsString()
  @ApiProperty({ type: String })
  query: string;

  @IsInt()
  @IsOptional()
  @Min(1)
  @Max(20)
  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 20 })
  limit?: number;

  @ApiPropertyOptional({ enum: ArticleStatus })
  @IsOptional()
  @IsEnum(ArticleStatus)
  articleStatus?: ArticleStatus;

  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID('4', { each: true })
  categoryId?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
