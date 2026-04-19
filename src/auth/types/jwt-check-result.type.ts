import { UserRole } from 'src/generated/prisma/enums';

export type JwtCheckResult = {
  login: string;
  role: UserRole;
  userId: string;
};
