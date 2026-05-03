import { IsIn, IsOptional } from 'class-validator';
import { AnalyzeTask } from '../types/analyze-task.type';

export class AnalyzeArticleDto {
  @IsOptional()
  @IsIn(['review', 'bugs', 'optimize', 'explain'])
  task?: AnalyzeTask;
}
