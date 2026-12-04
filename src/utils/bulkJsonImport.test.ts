import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_BULK_IMPORT_JSON,
  sanitizeFirestoreDocId,
  validateAndParseBulkJsonQuestions,
} from './bulkJsonImport';

test('validateAndParseBulkJsonQuestions parses valid JSON array into canonical Question objects', () => {
  const result = validateAndParseBulkJsonQuestions(SAMPLE_BULK_IMPORT_JSON, 'seed123');
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.questions.length, 2);
  const first = result.questions[0];
  assert.equal(first.part, 'part1');
  assert.equal(first.domain, 'Cost Management');
  assert.equal(first.correctOption, 'B');
  assert.equal(first.options.length, 4);
  assert.equal(first.options[0].text, '$4,000 Favorable');
  assert.equal(first.options[3].text, '$2,000 Favorable');
  assert.match(first.explanation.summary, /DMQV/);
  assert.match(first.id, /^[a-zA-Z0-9_-]+$/);
});

test('validateAndParseBulkJsonQuestions normalizes lowercase correctOption and preserves optional fields', () => {
  const json = JSON.stringify([
    {
      id: 'custom_q_01',
      part: 'part2',
      subtopic: 'Capital Budgeting',
      scenario: 'Delta Corp is evaluating a 5-year project.',
      question: 'Which metric accounts for the time value of money?',
      optionA: 'Payback period',
      optionB: 'Accounting rate of return',
      optionC: 'Net present value',
      optionD: 'Gross margin',
      correctOption: 'c',
      domain: 'Investment Decisions',
      explanation: 'NPV discounts future cash flows to present value.',
      difficulty: 'Hard',
      conciseHint: 'Look for discounted cash flow methods.',
    },
  ]);

  const result = validateAndParseBulkJsonQuestions(json);
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.questions[0].id, 'custom_q_01');
  assert.equal(result.questions[0].part, 'part2');
  assert.equal(result.questions[0].correctOption, 'C');
  assert.equal(result.questions[0].difficulty, 'Hard');
  assert.equal(result.questions[0].subtopic, 'Capital Budgeting');
  assert.equal(result.questions[0].conciseHint, 'Look for discounted cash flow methods.');
});

test('validateAndParseBulkJsonQuestions rejects invalid JSON syntax and non-array payloads', () => {
  const badSyntax = validateAndParseBulkJsonQuestions('[{"question": "unterminated');
  assert.equal(badSyntax.ok, false);
  if (!badSyntax.ok) {
    assert.match(badSyntax.errors[0], /Invalid JSON syntax/i);
  }

  const nonArray = validateAndParseBulkJsonQuestions('{"question": "not an array"}');
  assert.equal(nonArray.ok, false);
  if (!nonArray.ok) {
    assert.match(nonArray.errors[0], /JSON array/i);
  }

  const emptyArray = validateAndParseBulkJsonQuestions('[]');
  assert.equal(emptyArray.ok, false);
  if (!emptyArray.ok) {
    assert.match(emptyArray.errors[0], /empty/i);
  }
});

test('validateAndParseBulkJsonQuestions reports every missing required field and invalid correctOption', () => {
  const json = JSON.stringify([
    {
      question: 'Valid stem?',
      optionA: 'A1',
      optionB: 'B1',
      optionC: 'C1',
      optionD: 'D1',
      correctOption: 'E',
      domain: 'Cost Management',
      explanation: 'Explanation text.',
    },
    {
      question: '',
      optionA: 'A2',
      optionB: 'B2',
      correctOption: 'A',
      domain: 'Internal Controls',
    },
  ]);

  const result = validateAndParseBulkJsonQuestions(json);
  assert.equal(result.ok, false);
  if (result.ok) return;

  assert.equal(result.errors.length, 2);
  assert.match(result.errors[0], /Item #1.*"correctOption"/);
  assert.match(result.errors[1], /Item #2.*question.*optionC.*optionD.*explanation/);
});

test('sanitizeFirestoreDocId produces firestore.rules-compliant IDs', () => {
  const sanitized = sanitizeFirestoreDocId('bad/id with spaces@2026!', 'bulk-part1', 0, 'ts1');
  assert.match(sanitized, /^[a-zA-Z0-9_-]+$/);
  assert.equal(sanitized, 'bad-id-with-spaces-2026');

  const fallback = sanitizeFirestoreDocId('   !!!   ', 'bulk-part1', 2, 'ts1');
  assert.match(fallback, /^bulk-part1-ts1-3-[a-z0-9]+$/);
});
