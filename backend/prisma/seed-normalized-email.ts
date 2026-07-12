/**
 * Idempotent backfill for User.normalizedEmail (added by migration
 * 20260712000000_anti_abuse_hardening as a nullable unique column).
 *
 * Runs on every seed; only touches rows where normalizedEmail IS NULL, so it is
 * safe to re-run. Real pre-existing collisions (e.g. john.doe@gmail.com AND
 * johndoe@gmail.com both already exist) are NOT merged/destroyed: the oldest
 * account keeps the canonical value, newer colliding accounts get a unique
 * sentinel (`canonical#<id>`) and an AuditLog entry for manual review. This lets
 * the unique index hold without ever losing a real account.
 */
import { PrismaClient } from '@prisma/client';
import { normalizeEmail } from '../src/common/utils/normalize-email';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const pending = await prisma.user.findMany({
    where: { normalizedEmail: null },
    select: { id: true, email: true },
    orderBy: { createdAt: 'asc' }, // oldest wins the canonical value
  });

  if (pending.length === 0) {
    console.log('normalized-email backfill: nothing to do');
    return;
  }

  const alreadyTaken = await prisma.user.findMany({
    where: { normalizedEmail: { not: null } },
    select: { normalizedEmail: true },
  });
  const taken = new Set<string>(
    alreadyTaken.map((u) => u.normalizedEmail as string),
  );

  let updated = 0;
  let collisions = 0;

  for (const u of pending) {
    let normalized = normalizeEmail(u.email);

    if (taken.has(normalized)) {
      collisions++;
      await prisma.auditLog.create({
        data: {
          userId: u.id,
          action: 'user.normalized_email_collision',
          resource: 'user',
          resourceId: u.id,
          metadata: { email: u.email, canonical: normalized },
        },
      });
      normalized = `${normalized}#${u.id}`;
    }

    taken.add(normalized);
    await prisma.user.update({
      where: { id: u.id },
      data: { normalizedEmail: normalized },
    });
    updated++;
  }

  console.log(
    `normalized-email backfill: ${updated} updated, ${collisions} collision(s) sentinel'd`,
  );
}

main()
  .catch((e) => {
    console.error('seed-normalized-email failed (non-fatal):', e);
  })
  .finally(() => prisma.$disconnect());
