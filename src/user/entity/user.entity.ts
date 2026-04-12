//import { UserRole } from 'src/common/user-role.enum';

import { UserRole } from 'src/generated/prisma/enums';
export class UserEntity {
  id: string; // uuid v4
  login: string;
  password: string;
  role: UserRole;
  createdAt: number; // timestamp of creation
  updatedAt: number; // timestamp of last update
}
