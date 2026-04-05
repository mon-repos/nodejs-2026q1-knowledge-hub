import { UserRole } from 'src/common/user-role.enum';
import { IsString, IsEnum, IsOptional } from 'class-validator';

export class CreateUserDto {
  @IsString()
  login: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
