import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppError } from 'src/common/errors/app.error';
import {
  GeminiAuthError,
  GeminiBadResponseError,
  GeminiUnavailableError,
} from './errors/gemini.errors';
import { GeminiTextResult } from './types/gemini-text-result.type';

@Injectable()
export class GeminiService {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(private readonly config: ConfigService) {
    this.apiKey = this.config.get<string>('GEMINI_API_KEY') ?? '';
    this.baseUrl = this.config.get<string>('GEMINI_API_BASE_URL') ?? '';
    this.model = this.config.get<string>('GEMINI_MODEL') ?? '';
  }

  async request(prompt: string): Promise<GeminiTextResult> {
    if (!this.apiKey) throw new GeminiAuthError();

    const controller = new AbortController(),
      timeoutId = setTimeout(() => controller.abort(), 15_000);

    try {
      const url = `${this.baseUrl}/v1beta/models/${this.model}:generateContent`;

      const response = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': this.apiKey,
        },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });

      if (response.status === 401 || response.status === 403)
        throw new GeminiAuthError();
      if (response.status === 429 || response.status >= 500)
        throw new GeminiUnavailableError();
      if (!response.ok) throw new GeminiBadResponseError();

      const data = (await response.json()) as any;
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) throw new GeminiBadResponseError();

      return { text, totalTokens: data.usageMetadata?.totalTokenCount };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new GeminiUnavailableError();
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
