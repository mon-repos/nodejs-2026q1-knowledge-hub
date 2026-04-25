import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { AppError } from '../../errors/app.error';

@Catch()
export class AllExceptionsFilter<T> implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  catch(exception: T, host: ArgumentsHost) {
    const statusCode =
      exception instanceof AppError
        ? exception.statusCode
        : exception instanceof HttpException
          ? exception.getStatus()
          : 500;

    const message =
      exception instanceof Error
        ? exception.message
        : 'Unexpected error occurred';

    const responseMessage =
      statusCode === 500 ? 'Unexpected error occurred' : message;

    const stack = exception instanceof Error ? exception.stack : undefined;

    if (statusCode >= 403) {
      this.logger.error(message, stack, {
        statusCode,
        context: AllExceptionsFilter.name,
      });
    } else {
      this.logger.warn(message, {
        statusCode,
        context: AllExceptionsFilter.name,
      });
    }

    const response = host.switchToHttp().getResponse<Response>();

    response.status(statusCode).json({
      statusCode,
      error: statusCode === 500 ? 'Internal Server Error' : message,
      message: responseMessage,
    });
  }
}
