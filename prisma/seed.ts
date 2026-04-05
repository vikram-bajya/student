import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // 1. Create Exam Categories
  const exams = [
    { name: 'UPSC Civil Services', slug: 'upsc' },
    { name: 'SSC CGL', slug: 'ssc-cgl' },
    { name: 'SSC CHSL', slug: 'ssc-chsl' },
    { name: 'NTA NEET', slug: 'neet' },
    { name: 'NTA JEE Mains', slug: 'jee-mains' },
    { name: 'IBPS PO', slug: 'ibps-po' },
  ];

  for (const exam of exams) {
    await prisma.examCategory.upsert({
      where: { slug: exam.slug },
      update: {},
      create: {
        name: exam.name,
        slug: exam.slug,
      },
    });
  }
  console.log('✅ Exam categories seeded.');

  // 2. Create Admin User
  const adminEmail = 'admin@pyq.com';
  const hashedPassword = await bcrypt.hash('Admin@123', 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'System Admin',
      password: hashedPassword,
      role: 'ADMIN',
      plan: 'PRO',
    },
  });
  console.log('👑 Admin user created: admin@pyq.com / Admin@123');

  console.log('🍀 Seeding complete.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
