import { PrismaClient, Unit } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Grocery@123', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@grocery.com' },
    update: {},
    create: {
      email: 'demo@grocery.com',
      name: 'Demo User',
      password
    }
  });

  let household = await prisma.household.findFirst({
    where: {
      members: {
        some: { userId: user.id }
      }
    }
  });

  if (!household) {
    household = await prisma.household.create({
      data: {
        name: 'My Family',
        members: {
          create: {
            userId: user.id,
            role: 'OWNER'
          }
        }
      }
    });
  }

  const products = [
    { name: 'Milk', category: 'Dairy', qty: 2, unit: Unit.L },
    { name: 'Rice', category: 'Grains', qty: 5, unit: Unit.KG },
    { name: 'Tomato', category: 'Vegetables', qty: 1, unit: Unit.KG },
    { name: 'Bread', category: 'Bakery', qty: 2, unit: Unit.PACK },
    { name: 'Eggs', category: 'Dairy', qty: 12, unit: Unit.PIECE }
  ];

  for (const product of products) {
    const item = await prisma.item.upsert({
      where: {
        id: `${household.id}-${product.name.toLowerCase()}`
      },
      update: {},
      create: {
        id: `${household.id}-${product.name.toLowerCase()}`,
        householdId: household.id,
        name: product.name,
        category: product.category,
        defaultUnit: product.unit,
        minQty: 1
      }
    });

    const existingLot = await prisma.inventoryLot.findFirst({
      where: { itemId: item.id }
    });

    if (!existingLot) {
      await prisma.inventoryLot.create({
        data: {
          itemId: item.id,
          qty: product.qty,
          unit: product.unit,
          expiryAt: new Date(Date.now() + 7 * 86400000)
        }
      });
    }
  }

  let list = await prisma.groceryList.findFirst({
    where: { householdId: household.id }
  });

  if (!list) {
    list = await prisma.groceryList.create({
      data: {
        householdId: household.id,
        title: 'Weekly Grocery List'
      }
    });
  }

  console.log('Demo database seeded successfully');
  console.log('Demo login: demo@grocery.com');
  console.log('Demo password: Grocery@123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());