import assert from 'node:assert/strict';
import test from 'node:test';
import { CandidateSheetError, loadCandidates } from './candidate-data.js';

const fetchSheet = (csv, status = 200) => async () => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => csv
});

test('maps the current sheet schema and parses quoted multiline assessments', async () => {
  const csv = [
    'FullName,Email,Phone,LinkedIn,YearsOfExperience,QualificationRate,QualificationDescription,submittedAt,formMode',
    '"Taylor, Lee",taylor@example.invalid,555-0101,https://example.invalid/profile,6,0.05,"First paragraph, with a comma.',
    'Second ""quoted"" line.",2026-02-01,Manual'
  ].join('\n');

  const [candidate] = await loadCandidates(fetchSheet(csv), 'https://sheet.example.invalid');

  assert.equal(candidate.name, 'Taylor, Lee');
  assert.equal(candidate.email, 'taylor@example.invalid');
  assert.equal(candidate.experience, '6');
  assert.equal(candidate.qualificationRate, 0.05);
  assert.equal(candidate.assessment, 'First paragraph, with a comma.\nSecond "quoted" line.');
  assert.equal(candidate.submittedAt, '2026-02-01');
  assert.equal(candidate.status, 'Assessed');
});

test('accepts common alternate header names and percentage scores', async () => {
  const csv = 'Name,Email Address,Years of Experience,Score,Assessment\nJordan Example,jordan@example.invalid,4,5%,Reviewed';
  const [candidate] = await loadCandidates(fetchSheet(csv), 'https://sheet.example.invalid');

  assert.equal(candidate.name, 'Jordan Example');
  assert.equal(candidate.qualificationRate, 0.05);
  assert.equal(candidate.assessment, 'Reviewed');
});

test('reports a readable error when the source has no candidate name column', async () => {
  await assert.rejects(
    loadCandidates(fetchSheet('Email,Score\nperson@example.invalid,0.5'), 'https://sheet.example.invalid'),
    (error) => error instanceof CandidateSheetError && /candidate name column/i.test(error.message)
  );
});

test('surfaces spreadsheet permission errors instead of returning empty data', async () => {
  await assert.rejects(
    loadCandidates(fetchSheet('', 401), 'https://sheet.example.invalid'),
    (error) => error instanceof CandidateSheetError && /returned 401/.test(error.message)
  );
});

test('reports malformed quoted CSV instead of rendering partial candidate data', async () => {
  await assert.rejects(
    loadCandidates(fetchSheet('FullName,Email\n"Jordan Example,jordan@example.invalid'), 'https://sheet.example.invalid'),
    (error) => error instanceof CandidateSheetError && /malformed CSV/i.test(error.message)
  );
});
