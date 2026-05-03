import { IsString, IsOptional } from 'class-validator';

export class TranslateArticleDto {
  @IsString()
  targetLanguage: string;

  @IsOptional()
  @IsString()
  sourceLanguage?: string;
}
