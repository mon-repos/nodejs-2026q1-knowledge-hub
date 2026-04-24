import { Injectable } from '@nestjs/common';

type AppLogLevel = 'error' | 'warn' | 'log' | 'debug' | 'verbose';
const LEVELS: AppLogLevel[] = ['error', 'warn', 'log', 'debug', 'verbose'];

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

  private write(level: AppLogLevel, message: string, trace?: string): void {
    if (!this.isLevelEnabled(level)) return;

    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      trace,
    };

    const output = this.isProduction
      ? JSON.stringify(entry)
      : `[${entry.timestamp}] [${level.toUpperCase()}] ${message}`;

    console.log(output);
  }

  log(message: string): void {
    this.write('log', message);
  }
  error(message: string, trace?: string): void {
    this.write('error', message, trace);
  }
  warn(message: string): void {
    this.write('warn', message);
  }
  debug(message: string): void {
    this.write('debug', message);
  }
  verbose(message: string): void {
    this.write('verbose', message);
  }
}
