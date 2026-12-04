import { Question } from '../types';

export const REQUIRED_BULK_JSON_FIELDS = [
  'question',
  'optionA',
  'optionB',
  'optionC',
  'optionD',
  'correctOption',
  'domain',
  'explanation',
] as const;

export type RequiredBulkJsonField = (typeof REQUIRED_BULK_JSON_FIELDS)[number];

export interface RawBulkJsonQuestionItem {
  id?: string;
  part?: string;
  subtopic?: string;
  scenario?: string;
  difficulty?: string;
  conciseHint?: string;
  question?: unknown;
  optionA?: unknown;
  optionB?: unknown;
  optionC?: unknown;
  optionD?: unknown;
  correctOption?: unknown;
  domain?: unknown;
  explanation?: unknown;
}

export type BulkJsonValidationResult =
  | {
      ok: true;
      questions: Question[];
    }
  | {
      ok: false;
      errors: string[];
    };

export const SAMPLE_BULK_IMPORT_JSON = JSON.stringify(
  [
    {
      question:
        'A manufacturing company produced 9,500 units using 20,000 lbs of direct materials purchased at $3.80/lb. Standard allowance is 2 lbs per unit at $4.00/lb. What is the direct materials quantity variance?',
      optionA: '$4,000 Favorable',
      optionB: '$4,000 Unfavorable',
      optionC: '$2,000 Unfavorable',
      optionD: '$2,000 Favorable',
      correctOption: 'B',
      domain: 'Cost Management',
      explanation:
        'Standard quantity allowed (SQ) = 9,500 units × 2 lbs = 19,000 lbs. DMQV = (AQ − SQ) × SP = (20,000 − 19,000) × $4.00 = $4,000 Unfavorable.',
    },
    {
      question:
        'Which component of the COSO Internal Control Framework establishes the tone at the top and defines organizational ethics and board oversight?',
      optionA: 'Risk Assessment',
      optionB: 'Control Activities',
      optionC: 'Control Environment',
      optionD: 'Monitoring Activities',
      correctOption: 'C',
      domain: 'Internal Controls',
      explanation:
        'The Control Environment sets the tone of an organization, influencing the control consciousness of its people and establishing integrity, ethical values, and board oversight.',
    },
  ],
  null,
  2
);

const VALID_CORRECT_OPTIONS = new Set(['A', 'B', 'C', 'D']);

function readNonEmptyString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Guarantees Firestore security-rule compliance for document IDs:
 * firestore.rules requires `^[a-zA-Z0-9_\-]+$` with length 1..128.
 */
export function sanitizeFirestoreDocId(
  rawId: string | undefined,
  fallbackPrefix: string,
  index: number,
  timestampSeed?: string
): string {
  const cleaned = (rawId ?? '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 128);

  if (cleaned.length > 0) {
    return cleaned;
  }

  const ts = timestampSeed || Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${fallbackPrefix}-${ts}-${index + 1}-${rand}`.slice(0, 128);
}

/**
 * Parses and strictly validates a JSON array pasted into the Admin Bulk Import JSON modal.
 * Validates that every item contains:
 *   question, optionA, optionB, optionC, optionD, correctOption (A-D), domain, explanation
 * and converts valid items into canonical Question documents ready for Firestore batch writes.
 */
export function validateAndParseBulkJsonQuestions(
  rawJson: string,
  timestampSeed?: string
): BulkJsonValidationResult {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return {
      ok: false,
      errors: ['Please paste a JSON array of questions before importing.'],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err: any) {
    return {
      ok: false,
      errors: [`Invalid JSON syntax: ${err?.message || 'Unable to parse JSON input.'}`],
    };
  }

  if (!Array.isArray(parsed)) {
    return {
      ok: false,
      errors: ['Root JSON value must be a JSON array (e.g. [ { "question": "...", ... } ]).'],
    };
  }

  if (parsed.length === 0) {
    return {
      ok: false,
      errors: ['The JSON array is empty. Add at least one question object to import.'],
    };
  }

  const errors: string[] = [];
  const questions: Question[] = [];
  const batchSeed = timestampSeed || Date.now().toString(36);

  parsed.forEach((rawItem, idx) => {
    const label = `Item #${idx + 1}`;
    if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
      errors.push(`${label}: must be a JSON object.`);
      return;
    }

    const item = rawItem as RawBulkJsonQuestionItem;
    const missingFields: string[] = [];

    const question = readNonEmptyString(item.question);
    if (!question) missingFields.push('question');

    const optionA = readNonEmptyString(item.optionA);
    if (!optionA) missingFields.push('optionA');

    const optionB = readNonEmptyString(item.optionB);
    if (!optionB) missingFields.push('optionB');

    const optionC = readNonEmptyString(item.optionC);
    if (!optionC) missingFields.push('optionC');

    const optionD = readNonEmptyString(item.optionD);
    if (!optionD) missingFields.push('optionD');

    const domain = readNonEmptyString(item.domain);
    if (!domain) missingFields.push('domain');

    const explanation = readNonEmptyString(item.explanation);
    if (!explanation) missingFields.push('explanation');

    const rawCorrect = readNonEmptyString(item.correctOption);
    let normalizedCorrect: 'A' | 'B' | 'C' | 'D' | null = null;
    if (!rawCorrect) {
      missingFields.push('correctOption');
    } else {
      const upper = rawCorrect.toUpperCase();
      if (VALID_CORRECT_OPTIONS.has(upper)) {
        normalizedCorrect = upper as 'A' | 'B' | 'C' | 'D';
      } else {
        errors.push(
          `${label}: "correctOption" must be "A", "B", "C", or "D" (received "${rawCorrect}").`
        );
      }
    }

    if (missingFields.length > 0) {
      errors.push(`${label}: missing required field(s): ${missingFields.join(', ')}.`);
      return;
    }

    if (!question || !optionA || !optionB || !optionC || !optionD || !domain || !explanation || !normalizedCorrect) {
      return;
    }

    const part: 'part1' | 'part2' =
      typeof item.part === 'string' && item.part.trim().toLowerCase() === 'part2' ? 'part2' : 'part1';

    const difficultyRaw = typeof item.difficulty === 'string' ? item.difficulty.trim() : '';
    const difficulty: 'Medium' | 'Hard' | 'Exam Standard' =
      difficultyRaw === 'Medium' || difficultyRaw === 'Hard' || difficultyRaw === 'Exam Standard'
        ? difficultyRaw
        : 'Exam Standard';

    const id = sanitizeFirestoreDocId(
      typeof item.id === 'string' ? item.id : undefined,
      `bulk-${part}`,
      idx,
      batchSeed
    );

    questions.push({
      id,
      part,
      domain,
      subtopic: readNonEmptyString(item.subtopic) || 'General',
      scenario: readNonEmptyString(item.scenario) || '',
      questionText: question,
      options: [
        { id: 'A', text: optionA },
        { id: 'B', text: optionB },
        { id: 'C', text: optionC },
        { id: 'D', text: optionD },
      ],
      correctOption: normalizedCorrect,
      conciseHint: readNonEmptyString(item.conciseHint) || '',
      explanation: {
        summary: explanation,
        steps: [
          {
            stepTitle: 'Official Explanation',
            detail: explanation,
          },
        ],
        distractorAnalysis: {
          A: normalizedCorrect === 'A' ? 'Correct answer.' : 'Incorrect distractor option.',
          B: normalizedCorrect === 'B' ? 'Correct answer.' : 'Incorrect distractor option.',
          C: normalizedCorrect === 'C' ? 'Correct answer.' : 'Incorrect distractor option.',
          D: normalizedCorrect === 'D' ? 'Correct answer.' : 'Incorrect distractor option.',
        },
      },
      difficulty,
      isFreeTrialSample: false,
    });
  });

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, questions };
}
