import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePasswordDto {
  @ApiProperty({ type: String })
  @IsString()
  oldPassword: string;

  @ApiProperty({ type: String })
  @IsString()
  newPassword: string;
}
