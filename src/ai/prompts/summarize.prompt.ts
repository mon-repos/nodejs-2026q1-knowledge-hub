import { SummaryLength } from '../types/summary-length.type';

export function buildSummarizePrompt(
  content: string,
  length: SummaryLength,
): string {
  return `Summarize this article in ${length} length.
Return only the summary text. Article to summarize: ${content}`;
}
