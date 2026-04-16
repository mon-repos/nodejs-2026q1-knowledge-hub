import { UserRole } from 'src/generated/prisma/enums';

export type JwtCheckResult = {
  isValid: boolean;
  login?: string;
  role?: UserRole;
  userId?: string;
};
