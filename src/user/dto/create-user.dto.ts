import { UserRole } from 'src/common/user-role.enum';
import { IsString, IsEnum } from 'class-validator';

export class CreateUserDto {
  @IsString()
  login: string;

  @IsString()
  password: string;

  @IsEnum(UserRole)
  role?: UserRole;
}
