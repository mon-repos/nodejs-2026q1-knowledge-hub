import { Injectable } from '@nestjs/common';
import { ArticleService } from 'src/article/article.service';
import { buildSummarizePrompt } from './prompts/summarize.prompt';
import { SummaryLength } from './types/summary-length.type';
import { GeminiService } from './gemini.service';
import { AnalyzeTask } from './types/analyze-task.type';
import { buildAnalyzePrompt } from './prompts/analyze.prompt';
import { GeminiBadResponseError } from './errors/gemini.errors';
import { TranslateArticleDto } from './dto/translate-article.dto';
import { buildTranslatePrompt } from './prompts/translate.prompt';
import { AiTrackingService } from './ai-tracking.service';

@Injectable()
export class AiService {
  constructor(
    private readonly articleService: ArticleService,
    private readonly gemini: GeminiService,
    private readonly aiTrackingService: AiTrackingService,
  ) {}

  async summarize(articleId: string, length: SummaryLength = 'medium') {
    const article = await this.articleService.findById(articleId);

    const prompt = buildSummarizePrompt(article.content, length);

    const result = await this.gemini.request(prompt);

    this.aiTrackingService.increase('summarize', result.totalTokens ?? 0);

    return {
      articleId,
      summary: result.text,
      originalLength: article.content.length,
      summaryLength: result.text.length,
    };
  }

  async analyze(articleId: string, task: AnalyzeTask = 'review') {
    const article = await this.articleService.findById(articleId);

    const prompt = buildAnalyzePrompt(article.content, task);

    const result = await this.gemini.request(prompt);

    let parsed: any;

    try {
      parsed = JSON.parse(result.text);
    } catch {
      throw new GeminiBadResponseError();
    }

    if (
      !Object.prototype.hasOwnProperty.call(parsed, 'analysis') ||
      !Object.prototype.hasOwnProperty.call(parsed, 'suggestions') ||
      !Object.prototype.hasOwnProperty.call(parsed, 'severity') ||
      typeof parsed.analysis !== 'string' ||
      !Array.isArray(parsed.suggestions) ||
      !parsed.suggestions.every((item: any) => typeof item === 'string') ||
      !['info', 'warning', 'error'].includes(parsed.severity)
    )
      throw new GeminiBadResponseError();

    this.aiTrackingService.increase('analyze', result.totalTokens ?? 0);

    return {
      articleId,
      analysis: parsed.analysis,
      suggestions: parsed.suggestions,
      severity: parsed.severity,
    };
  }

  async translate(articleId: string, dto: TranslateArticleDto) {
    const article = await this.articleService.findById(articleId);

    const prompt = buildTranslatePrompt(
      article.content,
      dto.targetLanguage,
      dto.sourceLanguage,
    );

    const result = await this.gemini.request(prompt);

    let parsed: any;

    try {
      parsed = JSON.parse(result.text);
    } catch {
      throw new GeminiBadResponseError();
    }

    if (
      !Object.prototype.hasOwnProperty.call(parsed, 'translatedText') ||
      !Object.prototype.hasOwnProperty.call(parsed, 'detectedLanguage') ||
      typeof parsed.translatedText !== 'string' ||
      typeof parsed.detectedLanguage !== 'string'
    )
      throw new GeminiBadResponseError();

    this.aiTrackingService.increase('translate', result.totalTokens ?? 0);

    return {
      articleId,
      translatedText: parsed.translatedText,
      detectedLanguage: parsed.detectedLanguage,
    };
  }

  async usageStat() {
    return this.aiTrackingService.usageStat();
  }
}
