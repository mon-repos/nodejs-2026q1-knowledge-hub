import { IsString, IsOptional } from 'class-validator';

export class SummarizeArticleDto {
  @IsString()
  targetLanguage: string;

  @IsOptional()
  @IsString()
  sourceLanguage?: string;
}
