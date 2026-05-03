import {
  CanActivate,
  ExecutionContext,
  Injectable,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiRateLimitGuard implements CanActivate {
  private readonly requestTimestamps: number[] = [];
  private readonly reqPerMin: number;

  constructor(config: ConfigService) {
    this.reqPerMin = Number(config.get('AI_RATE_LIMIT_RPM')) ?? 20;
  }

  canActivate(context: ExecutionContext): boolean {
    const now = Date.now();
    const limitStart = now - 60000;

    while (
      this.requestTimestamps.length &&
      this.requestTimestamps[0] < limitStart
    ) {
      this.requestTimestamps.shift();
    }

    if (this.requestTimestamps.length >= this.reqPerMin) {
      const retryAfter = this.requestTimestamps[0] + 60000 - now;

      context
        .switchToHttp()
        .getResponse()
        .setHeader('Retry-After', String(retryAfter));

      throw new HttpException(
        'Too many AI requests',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    this.requestTimestamps.push(now);
    return true;
  }
}
