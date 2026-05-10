import { Injectable, NestMiddleware } from '@nestjs/common';
import { AppLoggerService } from '../logger/app-logger/app-logger.service';

const SENSITIVE_FIELDS = [
  'password',
  'accessToken',
  'refreshToken',
  'authorization',
  'cookie',
  'x-goog-api-key',
  'GEMINI_API_KEY',
  'apiKey',
];

function sanitizeBody(body: unknown): unknown {
  if (!body || typeof body !== 'object') return body;
  const copy = { ...(body as Record<string, unknown>) };
  for (const field of SENSITIVE_FIELDS) {
    if (field in copy) copy[field] = '[REDACTED]';
  }
  return copy;
}

@Injectable()
export class HttpLoggerMiddleware implements NestMiddleware {
  constructor(private readonly logger: AppLoggerService) {}
  use(req: any, res: any, next: () => void) {
    const url = req.originalUrl?.split('?')[0];

    if (url === '/health') {
      return next();
    }

    const startedAt = Date.now();

    const requestLog = {
      method: req.method,
      url: req.originalUrl,
      query: req.query,
      body: sanitizeBody(req.body),
    };
    this.logger.debug('Incoming request', requestLog);

    res.on('finish', () => {
      const responseTimeMs = Date.now() - startedAt;
      const responseLog = {
        statusCode: res.statusCode,
        responseTimeMs,
      };
      this.logger.log('Outgoing response', responseLog);
    });

    next();
  }
}
