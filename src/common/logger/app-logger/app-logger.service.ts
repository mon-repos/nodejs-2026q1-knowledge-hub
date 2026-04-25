import { Injectable } from '@nestjs/common';

type AppLogLevel = 'error' | 'warn' | 'log' | 'debug' | 'verbose';
const LEVELS: AppLogLevel[] = ['error', 'warn', 'log', 'debug', 'verbose']; // decreasing order of importance
type LogMeta = Record<string, unknown>;
type LogMetaOrContext = LogMeta | string;

@Injectable()
export class AppLoggerService {
  private readonly setLevel = (process.env.LOG_LEVEL ?? 'log') as AppLogLevel;
  private readonly isProduction = process.env.NODE_ENV === 'production';

  private readonly minIndex = LEVELS.includes(this.setLevel)
    ? LEVELS.indexOf(this.setLevel)
    : LEVELS.indexOf('log');

  private isLevelEnabled(level: AppLogLevel): boolean {
    const eventIndex = LEVELS.indexOf(level);
    return eventIndex <= this.minIndex;
  }

  private write(
    level: AppLogLevel,
    message: string,
    metaOrContext?: LogMetaOrContext,
  ): void {
    if (!this.isLevelEnabled(level)) return;

    const meta = this.normalizeMeta(metaOrContext);

    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...meta,
    };

    const metaText = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';

    const output = this.isProduction
      ? JSON.stringify(entry)
      : `[${entry.timestamp}] [${level.toUpperCase()}] ${message}${metaText}`;

    console.log(output);
  }

  private normalizeMeta(metaOrContext?: LogMetaOrContext): LogMeta {
    if (!metaOrContext) return {};
    if (typeof metaOrContext === 'string') return { context: metaOrContext };
    return metaOrContext;
  }

  log(message: string, metaOrContext?: LogMetaOrContext): void {
    this.write('log', message, metaOrContext);
  }

  warn(message: string, metaOrContext?: LogMetaOrContext): void {
    this.write('warn', message, metaOrContext);
  }

  debug(message: string, metaOrContext?: LogMetaOrContext): void {
    this.write('debug', message, metaOrContext);
  }

  verbose(message: string, metaOrContext?: LogMetaOrContext): void {
    this.write('verbose', message, metaOrContext);
  }

  error(
    message: string,
    stack?: string,
    metaOrContext?: LogMetaOrContext,
  ): void {
    const meta = this.normalizeMeta(metaOrContext);
    this.write('error', message, stack ? { ...meta, stack } : meta);
  }
}
