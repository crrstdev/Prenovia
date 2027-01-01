import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateFertilityWindow,
  calculatePregnancyProgress,
  isSafeHttpUrl,
  sanitizePlainText,
} from './healthCalculators';

test('calculateFertilityWindow computes accurate 28-day cycle dates', () => {
  const result = calculateFertilityWindow('2026-06-01', 28);
  assert.equal(result.ovulationDate, '2026-06-15');
  assert.equal(result.fertileStartDate, '2026-06-10');
  assert.equal(result.fertileEndDate, '2026-06-16');
  assert.equal(result.nextPeriodDate, '2026-06-29');
});

test('calculateFertilityWindow handles longer 32-day cycle correctly', () => {
  const result = calculateFertilityWindow('2026-06-01', 32);
  assert.equal(result.ovulationDate, '2026-06-19');
  assert.equal(result.nextPeriodDate, '2026-07-03');
});

test('calculateFertilityWindow rejects invalid cycle length', () => {
  assert.throws(() => calculateFertilityWindow('2026-06-01', 15));
  assert.throws(() => calculateFertilityWindow('2026-06-01', 60));
});

test('calculatePregnancyProgress computes weeks, days, trimester, and HPL', () => {
  const result = calculatePregnancyProgress('2026-01-01', '2026-04-16'); // 105 days = 15w 0d
  assert.equal(result.gestationalWeeks, 15);
  assert.equal(result.gestationalDays, 0);
  assert.equal(result.trimester, 2);
  assert.equal(result.estimatedDueDate, '2026-10-08');
  assert.equal(result.progressPercent, 38);
});

test('calculatePregnancyProgress detects trimester 1 and 3 boundaries', () => {
  const t1 = calculatePregnancyProgress('2026-01-01', '2026-02-12'); // 42 days = 6w
  assert.equal(t1.trimester, 1);

  const t3 = calculatePregnancyProgress('2026-01-01', '2026-07-23'); // 203 days = 29w
  assert.equal(t3.trimester, 3);
});

test('sanitizePlainText removes HTML tags and control characters', () => {
  const dirty = '  Halo <script>alert(1)</script> Bunda <b>sehat</b> \u0007 ';
  assert.equal(sanitizePlainText(dirty), 'Halo alert(1) Bunda sehat');
});

test('isSafeHttpUrl rejects javascript and data URIs while allowing http/https/relative', () => {
  assert.equal(isSafeHttpUrl('https://prenovia.id/app.apk'), true);
  assert.equal(isSafeHttpUrl('/edukasi'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>'), false);
});
