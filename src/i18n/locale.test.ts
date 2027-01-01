import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAlternatePaths,
  getLocaleFromPath,
  localizedArticlePath,
  localizedPath,
  translateRoutePath,
} from './locale';

test('getLocaleFromPath detects /en and defaults to id', () => {
  assert.equal(getLocaleFromPath('/en'), 'en');
  assert.equal(getLocaleFromPath('/en/fertility'), 'en');
  assert.equal(getLocaleFromPath('/id'), 'id');
  assert.equal(getLocaleFromPath('/'), 'id');
});

test('translateRoutePath maps standard and article routes cleanly between ID and EN', () => {
  assert.equal(translateRoutePath('/id/fitur', 'en'), '/en/features');
  assert.equal(translateRoutePath('/en/features', 'id'), '/id/fitur');
  assert.equal(translateRoutePath('/program-hamil', 'en'), '/en/fertility');
  assert.equal(
    translateRoutePath('/id/edukasi/memahami-siklus-menstruasi-dan-jendela-subur', 'en'),
    '/en/education/memahami-siklus-menstruasi-dan-jendela-subur',
  );
  assert.equal(
    translateRoutePath('/en/education/memahami-siklus-menstruasi-dan-jendela-subur', 'id'),
    '/id/edukasi/memahami-siklus-menstruasi-dan-jendela-subur',
  );
});

test('localizedPath and getAlternatePaths produce canonical bilingual pairs', () => {
  assert.equal(localizedPath('pregnancy', 'en'), '/en/pregnancy');
  assert.equal(localizedArticlePath('test-slug', 'id'), '/id/edukasi/test-slug');
  assert.deepEqual(getAlternatePaths('/id/komunitas'), {
    id: '/id/komunitas',
    en: '/en/community',
  });
});
