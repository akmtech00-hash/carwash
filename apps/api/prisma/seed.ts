import { hash } from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@carwash.com' },
    update: {},
    create: {
      email: 'admin@carwash.com',
      phone: '+1234567890',
      passwordHash: adminPassword,
      role: 'SUPER_ADMIN',
      isVerified: true,
      profile: {
        create: { firstName: 'Admin', lastName: 'User' },
      },
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create service packages
  const services = [
    {
      name: 'Basic Wash',
      description: 'Exterior wash with soap, rinse, and dry. Includes window cleaning.',
      basePrice: 25.00,
      duration: 30,
      vehicleTypes: '["SEDAN","HATCHBACK","MOTORCYCLE"]',
    },
    {
      name: 'Standard Wash',
      description: 'Exterior + interior vacuum, dashboard wipe, and tire shine.',
      basePrice: 45.00,
      duration: 60,
      vehicleTypes: '["SEDAN","SUV","HATCHBACK"]',
    },
    {
      name: 'Premium Wash',
      description: 'Full exterior + interior deep clean, wax coating, and air freshener.',
      basePrice: 75.00,
      duration: 90,
      vehicleTypes: '["SEDAN","SUV","HATCHBACK","TRUCK","VAN"]',
    },
    {
      name: 'Detailing Package',
      description: 'Complete detailing: paint correction, ceramic coating, leather conditioning.',
      basePrice: 150.00,
      duration: 180,
      vehicleTypes: '["SEDAN","SUV","HATCHBACK","TRUCK","VAN"]',
    },
  ];

  for (const service of services) {
    await prisma.servicePackage.upsert({
      where: { id: service.name.toLowerCase().replace(/\s/g, '-') },
      update: service,
      create: { id: service.name.toLowerCase().replace(/\s/g, '-'), ...service },
    });
  }
  console.log('✅ Service packages created');

  // Create demo customer
  const customerPassword = await hash('Customer123!', 12);
  const customer = await prisma.user.upsert({
    where: { email: 'customer@demo.com' },
    update: {},
    create: {
      email: 'customer@demo.com',
      phone: '+1987654321',
      passwordHash: customerPassword,
      role: 'CUSTOMER',
      isVerified: true,
      profile: {
        create: { firstName: 'John', lastName: 'Doe', address: '123 Main St' },
      },
    },
  });
  console.log('✅ Demo customer created:', customer.email);

  // Create demo worker user
  const workerPassword = await hash('Worker123!', 12);
  const workerUser = await prisma.user.upsert({
    where: { email: 'worker@demo.com' },
    update: {},
    create: {
      email: 'worker@demo.com',
      phone: '+1555123456',
      passwordHash: workerPassword,
      role: 'WORKER',
      isVerified: true,
      profile: {
        create: { firstName: 'Mike', lastName: 'Smith' },
      },
    },
  });

  await prisma.worker.upsert({
    where: { userId: workerUser.id },
    update: {},
    create: {
      userId: workerUser.id,
      employeeId: 'W001',
      isAvailable: true,
      currentLat: 40.7128,
      currentLng: -74.006,
      rating: 4.8,
      totalJobs: 150,
    },
  });
  console.log('✅ Demo worker created:', workerUser.email);

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
