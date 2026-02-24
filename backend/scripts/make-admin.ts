import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const userId = process.argv[2];
  if (!userId) {
    console.error('Usage: ts-node scripts/make-admin.ts <userId>');
    process.exit(1);
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: { isAdmin: true },
    select: { id: true, email: true, name: true, isAdmin: true },
  });

  console.log('Admin granted:', user);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
