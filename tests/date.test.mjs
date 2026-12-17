import test from 'node:test';
import assert from 'node:assert/strict';
import { parseISODateLocal, parseDateBR, addDaysISO, daysBetween, formatDateBR, maskDateBR, notificationTimesForDate, hatchingProgress } from '../src/utils/date.ts';

test('rejects impossible ISO dates', () => {
  for (const value of ['2026-02-29','2026-04-31','2026-13-01','2026-1-01','0000-01-01','2026-01-00']) assert.throws(() => parseISODateLocal(value));
});
test('leap year and Brazilian input', () => {
  assert.equal(parseDateBR('29/02/2024'), '2024-02-29');
  assert.equal(parseDateBR('29/02/2026'), null);
  assert.equal(formatDateBR('2024-02-29'), '29/02/2024');
  assert.equal(maskDateBR('29022024'), '29/02/2024');
});
test('21 days crosses month and year boundaries', () => {
  assert.equal(addDaysISO('2026-12-20', 21), '2027-01-10');
  assert.equal(addDaysISO('2024-02-20', 21), '2024-03-12');
  assert.throws(() => addDaysISO('2026-01-01', 0.5));
});
test('calendar differences do not depend on daylight saving', () => {
  assert.equal(daysBetween('2026-03-07','2026-03-09'), 2);
  assert.equal(daysBetween('2026-01-03','2026-01-01'), -2);
  assert.throws(() => daysBetween('2026-02-30','2026-03-01'));
});
test('schedules twelve local notification slots', () => {
  const times = notificationTimesForDate('2026-12-11');
  assert.equal(times.length, 12);
  assert.equal(times[0].getHours(), 0);
  assert.equal(times[11].getHours(), 22);
});

test('notification slots preserve years below 100', () => {
  const times = notificationTimesForDate('0099-03-12');
  assert.equal(times.length, 12);
  for (const slot of times) {
    assert.equal(slot.getFullYear(), 99);
    assert.equal(slot.getMonth(), 2);
    assert.equal(slot.getDate(), 12);
  }
});
test('hatching progress before start, during, on due date and overdue', () => {
  const progress = today => hatchingProgress('2026-12-01', '2026-12-22', today);
  assert.deepEqual(progress('2026-11-30'), {elapsed:0, remaining:22, percentage:0, dueToday:false, overdue:false});
  assert.deepEqual(progress('2026-12-08'), {elapsed:7, remaining:14, percentage:33, dueToday:false, overdue:false});
  assert.deepEqual(progress('2026-12-22'), {elapsed:21, remaining:0, percentage:100, dueToday:true, overdue:false});
  assert.deepEqual(progress('2026-12-23'), {elapsed:21, remaining:0, percentage:100, dueToday:false, overdue:true});
  assert.throws(() => progress('2026-02-30'));
});
