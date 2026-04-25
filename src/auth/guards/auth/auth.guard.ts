import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from 'src/auth/auth.service';
import { IS_PUBLIC_KEY } from 'src/auth/decorators/public/public.decorator';
import { AuthenticatedRequest } from 'src/auth/types/authenticated-request.type';
import { UnauthorizedError } from 'src/common/errors/app.error';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const authHeader = req.headers.authorization;

    if (typeof authHeader !== 'string' || !authHeader.trim()) {
      throw new UnauthorizedError('Authorization header is required');
    }

    const parts = authHeader.trim().split(/\s+/);

    if (parts.length !== 2) {
      throw new UnauthorizedError('Invalid Authorization header format');
    }

    const [scheme, token] = parts;

    if (scheme !== 'Bearer') {
      throw new UnauthorizedError('Invalid Authorization header format');
    }

    req.user = await this.authService.checkAccessJwt(token);

    return true;
  }
}
