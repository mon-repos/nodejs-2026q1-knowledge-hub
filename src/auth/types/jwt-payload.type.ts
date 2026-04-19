import { UserRole } from 'src/generated/prisma/enums';

export type JwtPayload = {
  login: string;
  role: UserRole;
  userId: string;
  exp: number;
  iat: number;
  jti: string;
  tokenType: 'access' | 'refresh';
};
