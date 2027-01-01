import test from 'node:test';
import assert from 'node:assert/strict';
import { signAccessToken, verifyAccessToken } from './security';
import { hashPassword, verifyPassword } from './store';

test('hashPassword and verifyPassword validate matching passwords with Argon2id and reject wrong ones', async () => {
  const hash = await hashPassword('BungaMawarHarum2026Pagi!');
  assert.ok(hash.startsWith('$argon2id$'), 'Expected Argon2id PHC hash string');
  assert.equal(await verifyPassword('BungaMawarHarum2026Pagi!', hash), true);
  assert.equal(await verifyPassword('SalahPasswordYangLain15', hash), false);
});

test('signAccessToken and verifyAccessToken verify valid HMAC tokens and reject tampered tokens', () => {
  const token = signAccessToken('usr-123', 'ibu@prenovia.id', 60, {
    role: 'member',
    sid: 'sess-abc',
    mfaVerified: true,
  });
  const decoded = verifyAccessToken(token);
  assert.ok(decoded);
  assert.equal(decoded.sub, 'usr-123');
  assert.equal(decoded.email, 'ibu@prenovia.id');
  assert.equal(decoded.role, 'member');
  assert.equal(decoded.sid, 'sess-abc');
  assert.equal(decoded.mfaVerified, true);

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifyAccessToken(tampered), null);
});

test('verifyAccessToken rejects expired tokens', () => {
  const expiredToken = signAccessToken('usr-123', 'ibu@prenovia.id', -10);
  assert.equal(verifyAccessToken(expiredToken), null);
});
