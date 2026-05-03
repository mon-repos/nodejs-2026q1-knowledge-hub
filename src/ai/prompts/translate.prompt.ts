export function buildTranslatePrompt(
  content: string,
  targetLanguage: string,
  sourceLanguage?: string,
): string {
  const sourceLanguageLine: string = sourceLanguage
    ? 'from ' + sourceLanguage + ' language. '
    : '';

  return `Translate this article ${sourceLanguageLine} to ${targetLanguage} language.

  Return ONLY valid JSON with the "translatedText", "detectedLanguage" fields.

  Rules:
    - "translatedText" must be a string.
    - "detectedLanguage" must be a string, the language name must be in English, e.g. German instead of Deutsch.
    - Do not use markdown.
    - Do not wrap JSON in fences.

    Example of the answer:
    {
      "translatedText": "Статья про валенки",
      "detectedLanguage": "German",
    }

    Article to translate: ${content}`;
}
