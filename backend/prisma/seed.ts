import { PrismaClient } from '@prisma/client';

const DEFAULT_USER = {
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Leitora',
  email: 'leitora@minhaestante.app',
};

async function seed(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    await prisma.user.upsert({
      where: { id: DEFAULT_USER.id },
      update: {},
      create: DEFAULT_USER,
    });
    console.log(`Usuario padrao garantido: ${DEFAULT_USER.email}`);
  } finally {
    await prisma.$disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error('Falha ao popular o banco:', error);
  process.exit(1);
});
