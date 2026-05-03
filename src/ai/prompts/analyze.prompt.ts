import { AnalyzeTask } from '../types/analyze-task.type';

const taskInstructions = {
  review: `Evaluate clarity, completeness, structure, and usefulness of the article.
      
    Suggestion rules:
    - give one main suggestion for clarity level, another for completeness, third for the structure, and one for usefulness.
   
    Severity rules:
    - info: article is fine for understanding.
    - warning: article has unclear parts.
    - error: article has factual errors.
    `,
  bugs: `Find factual problems, logical gaps, or misleading statements.
    
    Suggestion rules:
    - give a list of the found bugs which should be fixed.
    - suggestion list can be an empty array if no bugs found.
   
    Severity rules:
    - info: article has zero bugs.
    - warning: article has one bug.
    - error: article has multiple bugs.
    `,
  optimize: `Suggest how to improve structure, wording, completeness.
   
    Suggestion rules:
    - suggest main points for optimization.
    - suggestion list can be an empty array if nothing should be changed.
    
    Severity rules:
    - info: no big changes in existing article text required, only some refinement.
    - warning: major part of the article should be re-written.
    - error: initial article text is flawed.
    `,
  explain: `Explain the article in simpler words for a beginner.

   Suggestion rules:
    - suggest the points most complicated for understanding and tips to deliver them better.

    Severity rules:
    - info: explanation is less than 50% longer than initial article.
    - warning: explanation is 50-100% longer than initial article.
    - error: explanation is more than 100% longer than initial article.
    `,
};

export function buildAnalyzePrompt(content: string, task: AnalyzeTask): string {
  return `Analyze this article. 
 
Return ONLY valid JSON with the "analysis", "suggestions", "severity" fields.

Task: ${task}

Rules:
- "analysis" must be a string.
- "suggestions" must be an array of strings.
- "severity" must be one of: "info", "warning", "error". 
- Do not use markdown.
- Do not wrap JSON in fences.

 ${taskInstructions[task]}

Example of the answer:
{
  "analysis": "short analysis text",
  "suggestions": ["first suggestion", "second suggestion"],
  "severity": "info"
}

Article for analysis: ${content}`;
}
