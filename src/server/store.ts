import { hashPasswordArgon2id, hashToken, verifyPasswordHash } from './crypto';
import { sqliteDb, toPublicUser } from './database';

export async function hashPassword(password: string): Promise<string> {
  return hashPasswordArgon2id(password);
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const res = await verifyPasswordHash(password, storedHash);
  return res.valid;
}

export { hashToken, sqliteDb, toPublicUser };
