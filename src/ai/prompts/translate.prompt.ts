export function buildTranslatePrompt(
  content: string,
  targetLanguage: string,
  sourceLanguage?: string,
): string {
  const sourceLanguageLine: string = sourceLanguage
    ? 'from ' + sourceLanguage + ' language. '
    : '';

  return `Translate this article ${sourceLanguageLine} to ${targetLanguage} language.
Return only the summary text. 
Article to translate: ${content}`;
}
