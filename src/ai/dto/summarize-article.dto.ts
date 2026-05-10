import { IsIn, IsOptional } from 'class-validator';
import { SummaryLength } from '../types/summary-length.type';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class SummarizeArticleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(['short', 'medium', 'detailed'])
  maxLength?: SummaryLength;
}
