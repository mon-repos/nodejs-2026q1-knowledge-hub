import { UserRole } from 'src/common/user-role.enum';

export class UserEntity {
  id: string; // uuid v4
  login: string;
  password: string;
  role: UserRole;
  createdAt: number; // timestamp of creation
  updatedAt: number; // timestamp of last update
}
