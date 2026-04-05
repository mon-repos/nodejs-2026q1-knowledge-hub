import { IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({ type: String })
  @IsString()
  content: string;

  @ApiProperty({
    type: String,
    format: 'uuid',
  })
  @IsUUID()
  articleId: string;

  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID()
  authorId?: string | null;
}
