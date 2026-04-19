import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from 'src/generated/prisma/enums';

export class UpdatePasswordDto {
  @ApiPropertyOptional({ type: String })
  @IsString()
  @IsOptional()
  oldPassword?: string;

  @ApiPropertyOptional({ type: String })
  @IsString()
  @IsOptional()
  newPassword?: string;

  @ApiPropertyOptional({ enum: UserRole })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
