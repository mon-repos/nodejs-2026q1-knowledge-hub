import { IsIn, IsOptional } from 'class-validator';
import { AnalyzeTask } from '../types/analyze-task.type';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class AnalyzeArticleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(['review', 'bugs', 'optimize', 'explain'])
  task?: AnalyzeTask;
}
