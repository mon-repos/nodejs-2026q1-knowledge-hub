import { IsIn, IsOptional } from 'class-validator';
import { SummaryLength } from '../types/summary-length.type';

export class SummarizeArticleDto {
  @IsOptional()
  @IsIn(['short', 'medium', 'detailed'])
  maxLength?: SummaryLength;
}
