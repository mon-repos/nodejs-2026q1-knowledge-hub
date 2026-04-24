import { Injectable, NestMiddleware, Logger } from '@nestjs/common';

const SENSITIVE_FIELDS = ['password', 'accessToken', 'refreshToken'];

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
  private readonly logger = new Logger(HttpLoggerMiddleware.name);
  use(req: any, res: any, next: () => void) {
    const startedAt = Date.now();

    const requestLog = {
      //timestamp: new Date().toISOString(),
      method: req.method,
      url: req.originalUrl,
      query: req.query,
      body: sanitizeBody(req.body),
    };
    this.logger.debug(`Incoming request ${JSON.stringify(requestLog)}`);

    res.on('finish', () => {
      const responseTimeMs = Date.now() - startedAt;
      const responseLog = {
        //timestamp: new Date().toISOString(),
        statusCode: res.statusCode,
        responseTimeMs,
      };
      this.logger.log(`Outgoing response ${JSON.stringify(responseLog)}`);
    });

    next();
  }
}
