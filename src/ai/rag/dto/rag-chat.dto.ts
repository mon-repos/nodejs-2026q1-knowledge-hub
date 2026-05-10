import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class RagChatDto {
  @ApiProperty()
  @IsString()
  question: string;

  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID('4', { each: true })
  conversationId?: string;
}
