import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampText,
  computeEffectiveTournamentStatus,
  DAILY_CHALLENGES_ROTATION,
  diffIsoDays,
  getDailyChallengeForDate,
  isValidIgn,
  offsetIsoDate,
  sanitizeIdSlug,
  sanitizeIgn,
} from './dailySync.ts';

test('computeEffectiveTournamentStatus advances status based on current date', () => {
  const today = '2026-12-10';
  assert.equal(
    computeEffectiveTournamentStatus('Inscripciones abiertas', '2026-12-10', today),
    'En curso'
  );
  assert.equal(
    computeEffectiveTournamentStatus('Inscripciones abiertas', '2026-12-09', today),
    'Finalizado'
  );
  assert.equal(
    computeEffectiveTournamentStatus('Próximamente', '2026-12-14', today),
    'Inscripciones abiertas'
  );
  assert.equal(
    computeEffectiveTournamentStatus('Próximamente', '2026-12-25', today),
    'Próximamente'
  );
  assert.equal(
    computeEffectiveTournamentStatus('Finalizado', '2026-12-25', today),
    'Finalizado'
  );
});

test('getDailyChallengeForDate rotates deterministically and prioritizes today admin override', () => {
  const day1 = getDailyChallengeForDate('2026-12-10');
  const day2 = getDailyChallengeForDate('2026-12-11');
  assert.equal(day1.source, 'automatico');
  assert.equal(day2.source, 'automatico');
  assert.notEqual(day1.title, day2.title);
  assert.ok(DAILY_CHALLENGES_ROTATION.some((c) => c.title === day1.title));

  // Admin override for today wins; stale override for yesterday falls back to daily rotation
  const withTodayOverride = getDailyChallengeForDate('2026-12-10', {
    title: 'Evento Especial: Asedio al Portal Central',
    reward: '500 XP + Esmeraldas',
    date: '2026-12-10',
  });
  assert.equal(withTodayOverride.source, 'admin');
  assert.equal(withTodayOverride.title, 'Evento Especial: Asedio al Portal Central');

  const withYesterdayOverride = getDailyChallengeForDate('2026-12-11', {
    title: 'Evento Especial: Asedio al Portal Central',
    reward: '500 XP + Esmeraldas',
    date: '2026-12-10',
  });
  assert.equal(withYesterdayOverride.source, 'automatico');
  assert.equal(withYesterdayOverride.title, day2.title);
});

test('IGN validation, slug creation, and date offset helpers adhere to blueprint bounds', () => {
  assert.equal(isValidIgn('Steve_Pro'), true);
  assert.equal(isValidIgn('ab'), false);
  assert.equal(isValidIgn('bad name!'), false);

  assert.equal(sanitizeIgn('Steve Pro!@#'), 'StevePro');
  assert.equal(sanitizeIgn('a', 'Valkor_ES'), 'Valkor_ES');

  assert.equal(offsetIsoDate('2026-12-10', 3), '2026-12-13');
  assert.equal(diffIsoDays('2026-12-10', '2026-12-13'), 3);

  const slug = sanitizeIdSlug('Copa Obsidiana: Asedio UHC 2026!');
  assert.match(slug, /^[a-zA-Z0-9_-]+$/);
  assert.equal(clampText('  abcdef  ', 4), 'abcd');
});
