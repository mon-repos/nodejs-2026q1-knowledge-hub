import { Request } from 'express';
import { JwtCheckResult } from './jwt-check-result.type';

export type AuthenticatedRequest = Request & {
  user?: JwtCheckResult;
};
