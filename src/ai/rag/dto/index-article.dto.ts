import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsUUID, IsArray, IsOptional } from 'class-validator';

export class IndexArticleDto {
  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional({ type: Boolean })
  onlyPublished?: boolean;

  @ApiPropertyOptional({ type: [String], format: 'uuid' })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  articleIds?: string[];
}
