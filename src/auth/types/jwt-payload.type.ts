import { UserRole } from 'src/generated/prisma/enums';

export type JwtPayload = {
  login: string;
  role: UserRole;
  userId: string;
  eat: number;
  iat: number;
  jti: string;
  tokenType: 'access' | 'refresh';
};
