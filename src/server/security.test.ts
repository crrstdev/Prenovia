import test from 'node:test';
import assert from 'node:assert/strict';
import { signAccessToken, verifyAccessToken } from './security';
import { hashPassword, verifyPassword } from './store';

test('hashPassword and verifyPassword validate matching passwords and reject wrong ones', () => {
  const hash = hashPassword('IbuSehat2026');
  assert.equal(verifyPassword('IbuSehat2026', hash), true);
  assert.equal(verifyPassword('SalahPassword1', hash), false);
});

test('signAccessToken and verifyAccessToken verify valid HMAC tokens and reject tampered tokens', () => {
  const token = signAccessToken('usr-123', 'ibu@prenovia.id', 60);
  const decoded = verifyAccessToken(token);
  assert.ok(decoded);
  assert.equal(decoded.sub, 'usr-123');
  assert.equal(decoded.email, 'ibu@prenovia.id');

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifyAccessToken(tampered), null);
});

test('verifyAccessToken rejects expired tokens', () => {
  const expiredToken = signAccessToken('usr-123', 'ibu@prenovia.id', -10);
  assert.equal(verifyAccessToken(expiredToken), null);
});
