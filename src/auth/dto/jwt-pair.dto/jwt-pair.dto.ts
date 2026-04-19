import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class JwtPairDto {
  @ApiProperty({ type: String })
  @IsString()
  accessToken: string;

  @ApiProperty({ type: String })
  @IsString()
  refreshToken: string;
}
