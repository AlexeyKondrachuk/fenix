import { db } from "./db";

const maxFailures = 5;
const attemptWindowMs = 15 * 60 * 1000;
const lockoutMs = 2 * 60 * 60 * 1000;

export async function checkAdminLoginAttempt(ip: string, validPassword: boolean) {
  return db().$transaction(async (tx) => {
    // The upsert takes a row lock and serializes attempts from the same IP.
    const [attempt] = await tx.$queryRaw<{ failures: number; expiresAt: Date }[]>`
      INSERT INTO "AdminLoginAttempt" AS attempt ("ip", "failures", "expiresAt")
      VALUES (${ip}, 0, '1970-01-01')
      ON CONFLICT ("ip") DO UPDATE SET "failures" = attempt."failures"
      RETURNING "failures", "expiresAt"
    `;
    const now = Date.now();
    const active = attempt.expiresAt.getTime() > now;
    if (active && attempt.failures >= maxFailures) return "locked";

    if (validPassword) {
      await tx.adminLoginAttempt.delete({ where: { ip } });
      return "success";
    }

    const failures = (active ? attempt.failures : 0) + 1;
    const locked = failures >= maxFailures;
    const expiresAt = locked
      ? new Date(now + lockoutMs)
      : active ? attempt.expiresAt : new Date(now + attemptWindowMs);
    await tx.adminLoginAttempt.update({
      where: { ip },
      data: { failures, expiresAt },
    });
    return locked ? "locked" : "login";
  });
}
