import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.inventoryItem.upsert({
    where: { productId: 'prod-1' },
    update: {},
    create: {
      productId: 'prod-1',
      availableQuantity: 100,
      reservedQuantity: 0,
    },
  });

  await prisma.inventoryItem.upsert({
    where: { productId: 'prod-2' },
    update: {},
    create: {
      productId: 'prod-2',
      availableQuantity: 50,
      reservedQuantity: 0,
    },
  });

  console.log('Seeded inventory items');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
