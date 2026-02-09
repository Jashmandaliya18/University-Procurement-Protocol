import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);

  const users = [
    { username: 'admin', email: 'admin@univ.edu', role: 'ADMIN' },
    { username: 'faculty', email: 'faculty@univ.edu', role: 'FACULTY' },
    { username: 'inventory', email: 'inventory@univ.edu', role: 'INVENTORY_STAFF' },
    { username: 'purchasing', email: 'purchasing@univ.edu', role: 'PURCHASING_STAFF' },
  ];

  for (const user of users) {
    const upsertUser = await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        username: user.username,
        email: user.email,
        password: password,
        role: user.role,
      },
    });
    console.log(`Created user: ${upsertUser.username} (${upsertUser.role})`);
  }

  // Seed Courses
  const courses = [
    { name: 'Physics Laboratory I', code: 'PHY101' },
    { name: 'Chemistry Laboratory I', code: 'CHEM101' },
    { name: 'Computer Science Workshop', code: 'CS101' },
    { name: 'Advanced Electronics', code: 'ECE201' },
  ];

  for (const course of courses) {
    await prisma.course.upsert({
      where: { code: course.code },
      update: {},
      create: {
        name: course.name,
        code: course.code,
      },
    });
    console.log(`Upserted course: ${course.name}`);
  }

  // Seed Inventory
  const inventoryItems = [
    { name: 'Thermocol Sheet', specification: '8x8x8', quantity: 50 },
    { name: 'Resistor 1k Ohm', specification: '1/4W', quantity: 500 },
    { name: 'Gluestick', specification: 'Standard', quantity: 5 },
    { name: 'Soldering Iron', specification: '25W', quantity: 12 },
  ];

  for (const item of inventoryItems) {
    await prisma.inventoryItem.create({
      data: item
    });
    console.log(`Created inventory item: ${item.name}`);
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
