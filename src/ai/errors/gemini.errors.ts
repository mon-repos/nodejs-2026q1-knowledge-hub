import { AppError } from 'src/common/errors/app.error';

export class GeminiUnavailableError extends AppError {
  constructor(message = 'AI provider unavailable') {
    super(message, 503);
  }
}

export class GeminiAuthError extends AppError {
  constructor(message = 'AI provider authentication failed') {
    super(message, 500);
  }
}

export class GeminiBadResponseError extends AppError {
  constructor(message = 'AI provider returned bad response') {
    super(message, 502);
  }
}
