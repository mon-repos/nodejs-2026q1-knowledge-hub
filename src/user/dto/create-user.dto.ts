//import { UserRole } from 'src/common/user-role.enum';
import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from 'src/generated/prisma/enums';

export class CreateUserDto {
  @ApiProperty({ type: String, example: 'John123' })
  @IsString()
  login: string;

  @ApiProperty({ type: String, example: 'PasswordOld' })
  @IsString()
  password: string;

  @ApiPropertyOptional({ enum: UserRole })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
