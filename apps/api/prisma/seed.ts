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

  // ─── CMS Seed ────────────────────────────────────────────────

  // Hero
  await prisma.landingHero.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      headline: 'Your car deserves better than a drive-through',
      subtitle: 'Professional mobile car wash. We come to you — home, office, wherever. Eco-friendly products, trained technicians, spotless results every time.',
      ctaPrimaryLabel: 'Book a Wash',
      ctaPrimaryHref: '/register',
      ctaSecondaryLabel: 'See Pricing',
      ctaSecondaryHref: '/services',
      trustItems: JSON.stringify(['Eco-friendly products', 'Insured & bonded', '100% satisfaction guarantee']),
      stats: JSON.stringify([
        { value: '12,400+', label: 'Cars washed' },
        { value: '4.9', label: 'Average rating' },
        { value: '35 min', label: 'Average time' },
      ]),
    },
  });

  // Features
  const features = [
    { icon: 'Clock', title: 'Book in 30 seconds', desc: 'Pick a service, choose your time, done. No apps to download, no phone calls to make.', sortOrder: 0 },
    { icon: 'MapPin', title: 'We come to you', desc: 'Home, office, parking lot — we wash your car wherever it\'s parked. You don\'t have to move a thing.', sortOrder: 1 },
    { icon: 'Shield', title: 'Fully insured', desc: 'Every wash is backed by our damage protection policy. Your car is in safe, trained hands.', sortOrder: 2 },
    { icon: 'Leaf', title: 'Eco-friendly', desc: 'Biodegradable soaps, waterless wash options, zero runoff. Clean car, clean conscience.', sortOrder: 3 },
    { icon: 'CreditCard', title: 'Pay after the wash', desc: 'No upfront payment required. Pay securely through the app once you\'re satisfied with the results.', sortOrder: 4 },
    { icon: 'Star', title: 'Rated 4.9/5', desc: 'Over 2,000 five-star reviews from real customers. Consistent quality, every single wash.', sortOrder: 5 },
  ];
  for (const f of features) {
    const existing = await prisma.landingFeature.findFirst({ where: { title: f.title } });
    if (!existing) await prisma.landingFeature.create({ data: f });
  }

  // Steps
  const steps = [
    { num: '01', title: 'Choose your service', desc: 'Select from Basic, Standard, Premium, or Detailing. Each package is tailored to different needs and budgets.', sortOrder: 0 },
    { num: '02', title: 'Pick a time & place', desc: 'Tell us when and where. We service homes, offices, and commercial lots across the metro area.', sortOrder: 1 },
    { num: '03', title: 'Sit back & relax', desc: 'Our technician arrives on time, washes your car with care, and sends you a notification when it\'s done.', sortOrder: 2 },
  ];
  for (const s of steps) {
    const existing = await prisma.landingStep.findFirst({ where: { title: s.title } });
    if (!existing) await prisma.landingStep.create({ data: s });
  }

  // Testimonials
  const testimonials = [
    { name: 'Sarah Chen', role: 'Marketing Director', text: "I've been using CarWash Pro for 6 months. The convenience of having my car washed at the office while I'm in meetings is unbeatable. The team is professional and my car always looks spotless.", rating: 5, avatar: 'SC', sortOrder: 0 },
    { name: 'Marcus Williams', role: 'Real Estate Agent', text: "As someone who's constantly driving clients around, a clean car makes all the difference. CarWash Pro keeps my vehicle looking client-ready without me having to think about it.", rating: 5, avatar: 'MW', sortOrder: 1 },
    { name: 'Priya Patel', role: 'Software Engineer', text: "The booking process is incredibly smooth. I scheduled my first wash in under a minute. The eco-friendly products are a big plus — no chemical runoff in my driveway.", rating: 5, avatar: 'PP', sortOrder: 2 },
    { name: 'David Kim', role: 'Restaurant Owner', text: "We use CarWash Pro for our delivery fleet. They handle 8 vehicles every week without fail. Reliable, consistent, and they work around our schedule.", rating: 5, avatar: 'DK', sortOrder: 3 },
  ];
  for (const t of testimonials) {
    const existing = await prisma.testimonial.findFirst({ where: { name: t.name } });
    if (!existing) await prisma.testimonial.create({ data: t });
  }

  // CTA
  await prisma.landingCta.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      headline: 'Ready for a cleaner car?',
      subtitle: "Join thousands of customers who've ditched the drive-through. Your first wash is just a few taps away.",
      ctaLabel: 'Get Started Free',
      ctaHref: '/register',
    },
  });

  // Footer
  const footerData = [
    {
      title: 'Services',
      sortOrder: 0,
      links: [
        { label: 'Basic Wash', href: '/services', sortOrder: 0 },
        { label: 'Standard Wash', href: '/services', sortOrder: 1 },
        { label: 'Premium Wash', href: '/services', sortOrder: 2 },
        { label: 'Detailing', href: '/services', sortOrder: 3 },
      ],
    },
    {
      title: 'Company',
      sortOrder: 1,
      links: [
        { label: 'About Us', href: '/about', sortOrder: 0 },
        { label: 'Careers', href: '/careers', sortOrder: 1 },
        { label: 'Blog', href: '/blog', sortOrder: 2 },
        { label: 'Press', href: '/about', sortOrder: 3 },
      ],
    },
    {
      title: 'Support',
      sortOrder: 2,
      links: [
        { label: 'Help Center', href: '/help', sortOrder: 0 },
        { label: 'Contact Us', href: '/contact', sortOrder: 1 },
        { label: 'FAQ', href: '/faq', sortOrder: 2 },
        { label: 'Privacy Policy', href: '/privacy', sortOrder: 3 },
      ],
    },
    {
      title: 'Legal',
      sortOrder: 3,
      links: [
        { label: 'Terms of Service', href: '/terms', sortOrder: 0 },
        { label: 'Privacy Policy', href: '/privacy', sortOrder: 1 },
        { label: 'Cookie Policy', href: '/privacy', sortOrder: 2 },
      ],
    },
  ];

  const existingSections = await prisma.footerSection.count();
  if (existingSections === 0) {
    for (const section of footerData) {
      await prisma.footerSection.create({
        data: {
          title: section.title,
          sortOrder: section.sortOrder,
          links: { create: section.links },
        },
      });
    }
  }

  // Static pages
  const pages = [
    {
      slug: 'about',
      title: 'About CarWash Pro',
      metaDescription: 'Learn about CarWash Pro — the mobile car wash platform that brings professional car cleaning to your doorstep.',
      content: `<h2>Our Story</h2><p>CarWash Pro started with a simple frustration: sitting in a car wash line on a Saturday morning, watching two hours of my weekend disappear. There had to be a better way.</p><p>Founded in 2023, we built a platform that connects car owners with professional mobile detailers. No more drive-throughs, no more waiting rooms — just a clean car delivered to your doorstep.</p><h2>What We Do</h2><p>We're not a car wash — we're a car wash platform. Think of us as the bridge between you and top-tier car cleaning professionals. Every technician on our platform is background-checked, insured, and trained to our quality standards.</p><h2>Our Mission</h2><p>To make professional car care accessible, convenient, and sustainable. We believe you shouldn't have to choose between a clean car and a productive day.</p>`,
    },
    {
      slug: 'contact',
      title: 'Contact Us',
      metaDescription: 'Get in touch with CarWash Pro. We\'re here to help with bookings, partnerships, and general inquiries.',
      content: `<h2>Get in Touch</h2><p>Whether you have a question about your booking, want to partner with us, or just want to say hello — we'd love to hear from you.</p><h2>Email</h2><p>support@carwashpro.com</p><h2>Phone</h2><p>(555) 123-4567 — Mon-Fri, 8am-6pm</p><h2>Address</h2><p>123 Innovation Drive, Suite 400<br>San Francisco, CA 94105</p><h2>Partnerships</h2><p>Interested in bringing CarWash Pro to your fleet or workplace? Email partnerships@carwashpro.com</p>`,
    },
    {
      slug: 'faq',
      title: 'Frequently Asked Questions',
      metaDescription: 'Find answers to common questions about CarWash Pro services, bookings, and payments.',
      content: `<h2>General</h2><p>Find answers to the most common questions about our platform and services.</p>`,
    },
    {
      slug: 'privacy',
      title: 'Privacy Policy',
      metaDescription: 'CarWash Pro privacy policy — how we collect, use, and protect your personal information.',
      content: `<h2>Privacy Policy</h2><p>Last updated: January 2024</p><h2>Information We Collect</h2><p>We collect information you provide directly: name, email, phone number, payment details, and service addresses. We also collect device information and usage data to improve our platform.</p><h2>How We Use Your Information</h2><p>To provide and improve our services, process payments, communicate with you about bookings, and send service-related notifications. We do not sell your personal information to third parties.</p><h2>Data Security</h2><p>We use industry-standard encryption and security measures. Payment data is processed through PCI-compliant providers and never stored on our servers.</p><h2>Your Rights</h2><p>You can access, update, or delete your account data at any time through the app settings or by contacting support@carwashpro.com.</p>`,
    },
    {
      slug: 'terms',
      title: 'Terms of Service',
      metaDescription: 'CarWash Pro terms of service — the rules and guidelines for using our platform.',
      content: `<h2>Terms of Service</h2><p>Last updated: January 2024</p><h2>Acceptance</h2><p>By using CarWash Pro, you agree to these terms. If you don't agree, please don't use our platform.</p><h2>Service</h2><p>CarWash Pro is a platform connecting car owners with mobile car wash professionals. We don't directly provide car wash services — we facilitate the connection.</p><h2>Payments</h2><p>Payments are processed through our secure payment system. You're charged after the service is completed and you're satisfied with the results.</p><h2>Cancellations</h2><p>You can cancel a booking up to 1 hour before the scheduled time at no charge. Late cancellations may incur a fee.</p>`,
    },
    {
      slug: 'help',
      title: 'Help Center',
      metaDescription: 'CarWash Pro help center — guides, tutorials, and support for using the platform.',
      content: `<h2>Help Center</h2><p>Everything you need to know about using CarWash Pro.</p><h2>Getting Started</h2><p>Creating an account takes less than a minute. Download the app or sign up on our website. You'll need a valid email and phone number.</p><h2>Booking a Wash</h2><p>Select a service, choose your vehicle type, pick a date and time, and confirm your location. You'll receive a confirmation within seconds.</p><h2>During the Wash</h2><p>You'll receive real-time notifications when your technician is on the way, has arrived, and has completed the service.</p><h2>Payment</h2><p>We accept all major credit cards and debit cards. Payment is processed automatically after the wash is complete.</p><h2>Issues & Support</h2><p>If something isn't right, contact us through the app or email support@carwashpro.com. We respond within 2 hours during business hours.</p>`,
    },
    {
      slug: 'careers',
      title: 'Careers at CarWash Pro',
      metaDescription: 'Join the CarWash Pro team. We\'re hiring across engineering, operations, and customer support.',
      content: `<h2>Join Our Team</h2><p>We're building the future of car care, and we're looking for people who want to do the same.</p><h2>Open Positions</h2><p><strong>Mobile Developer (React Native)</strong> — Build the app that thousands of customers use daily to book and manage their car washes.</p><p><strong>Backend Engineer (NestJS)</strong> — Scale our platform to handle millions of bookings across multiple cities.</p><p><strong>Operations Manager</strong> — Oversee our network of mobile detailers and ensure consistent service quality.</p><p><strong>Customer Support Lead</strong> — Help us maintain the high standards our customers expect.</p><h2>Why CarWash Pro?</h2><p>Competitive salary, equity options, flexible work arrangements, and the chance to work on a product people actually use and love.</p><p>Send your resume to careers@carwashpro.com</p>`,
    },
  ];

  for (const page of pages) {
    await prisma.staticPage.upsert({
      where: { slug: page.slug },
      update: page,
      create: { ...page, isPublished: true },
    });
  }

  // Blog categories
  const blogCategories = [
    { name: 'Car Care Tips', slug: 'car-care-tips' },
    { name: 'Industry News', slug: 'industry-news' },
    { name: 'Company Updates', slug: 'company-updates' },
    { name: 'Sustainability', slug: 'sustainability' },
  ];
  for (const cat of blogCategories) {
    await prisma.blogCategory.upsert({ where: { slug: cat.slug }, update: {}, create: cat });
  }

  // Blog posts
  const carCareCategory = await prisma.blogCategory.findUnique({ where: { slug: 'car-care-tips' } });
  const sustainabilityCategory = await prisma.blogCategory.findUnique({ where: { slug: 'sustainability' } });

  if (carCareCategory) {
    await prisma.blogPost.upsert({
      where: { slug: 'how-often-should-you-wash-your-car' },
      update: {},
      create: {
        title: 'How Often Should You Wash Your Car?',
        slug: 'how-often-should-you-wash-your-car',
        excerpt: 'The answer depends on where you live, how you drive, and what your car is exposed to.',
        content: `<h2>The Short Answer</h2><p>Most experts recommend washing your car every two weeks. But that number can change based on several factors.</p><h2>Environmental Factors</h2><p>If you live near the coast, salt air accelerates paint damage. In winter, road salt is equally corrosive. Rainy seasons bring mud and road grime. In these conditions, weekly washing may be necessary.</p><h2>Driving Habits</h2><p>Highway driving exposes your car to more bugs and debris. City driving means more dust and bird droppings. If you park under trees, sap and leaves are constant threats.</p><h2>The Bottom Line</h2><p>Check your car weekly. If it looks dirty, it probably is. A quick wash now prevents expensive paint correction later.</p>`,
        categoryId: carCareCategory.id,
        isPublished: true,
        publishedAt: new Date('2024-01-15'),
      },
    });

    await prisma.blogPost.upsert({
      where: { slug: 'waterless-car-wash-guide' },
      update: {},
      create: {
        title: 'The Complete Guide to Waterless Car Washes',
        slug: 'waterless-car-wash-guide',
        excerpt: 'Waterless washes save up to 50 gallons per wash. Here\'s how they work and why they\'re just as effective.',
        content: `<h2>What Is a Waterless Wash?</h2><p>A waterless car wash uses specialized lubricating sprays and microfiber towels to clean your car without a single drop of water. The spray encapsulates dirt particles, allowing them to be wiped away safely.</p><h2>Does It Actually Work?</h2><p>Yes — when done correctly. The key is using enough product to lift dirt before wiping. Never dry-wipe a car. The spray does the heavy lifting; the towel just picks it up.</p><h2>Environmental Impact</h2><p>A traditional car wash uses 80-140 gallons of water. A waterless wash uses about 2-3 gallons of product. That's a 97% reduction in water usage.</p><h2>When to Use It</h2><p>Waterless washes are perfect for lightly dirty cars, apartments without hose access, and anyone who wants to reduce their environmental footprint.</p>`,
        categoryId: carCareCategory.id,
        isPublished: true,
        publishedAt: new Date('2024-02-10'),
      },
    });
  }

  if (sustainabilityCategory) {
    await prisma.blogPost.upsert({
      where: { slug: 'our-carbon-neutral-commitment' },
      update: {},
      create: {
        title: 'Our Commitment to Carbon-Neutral Operations',
        slug: 'our-carbon-neutral-commitment',
        excerpt: 'How CarWash Pro is reducing its environmental footprint, one wash at a time.',
        content: `<h2>Why It Matters</h2><p>The car wash industry uses billions of gallons of water annually. Most of that water, laden with chemicals, ends up in storm drains and waterways. We set out to change that.</p><h2>What We've Done</h2><p>Biodegradable products across all service tiers. Water reclamation systems on our mobile units. Carbon offset partnerships for our fleet vehicles. And a waterless wash option that saves 50+ gallons per wash.</p><h2>What's Next</h2><p>We're piloting electric service vehicles in three cities by end of year. Our goal: fully carbon-neutral operations by 2026.</p>`,
        categoryId: sustainabilityCategory.id,
        isPublished: true,
        publishedAt: new Date('2024-03-05'),
      },
    });
  }

  // FAQ
  const faqItems = [
    { question: 'How do I book a car wash?', answer: 'Create an account, select a service, choose your vehicle type, pick a date and time, and confirm your location. The whole process takes under a minute.', category: 'general', sortOrder: 0 },
    { question: 'What payment methods do you accept?', answer: 'We accept all major credit cards and debit cards. Payment is processed securely after the wash is completed. No upfront payment required.', category: 'general', sortOrder: 1 },
    { question: 'Can I cancel or reschedule my booking?', answer: 'Yes. You can cancel or reschedule up to 1 hour before your scheduled time at no charge. Late cancellations may incur a small fee.', category: 'bookings', sortOrder: 2 },
    { question: 'What if I\'m not satisfied with the wash?', answer: 'Contact us within 24 hours and we\'ll send a technician back to address any issues at no extra charge. Your satisfaction is our priority.', category: 'support', sortOrder: 3 },
    { question: 'Do you wash cars in the rain?', answer: 'Light rain: yes. Heavy storms: we\'ll reschedule at no charge. Our technicians can work under covered areas like garages and carports.', category: 'general', sortOrder: 4 },
    { question: 'What areas do you service?', answer: 'We currently service the greater metropolitan area. Enter your zip code during booking to see if you\'re in our coverage zone.', category: 'general', sortOrder: 5 },
    { question: 'Are your products safe for my car\'s paint?', answer: 'Absolutely. We use pH-neutral, biodegradable soaps and microfiber towels. Our products are tested and approved for all paint types, including clear coats and ceramic coatings.', category: 'general', sortOrder: 6 },
    { question: 'How long does a wash take?', answer: 'Basic: ~30 minutes. Standard: ~60 minutes. Premium: ~90 minutes. Detailing: ~3 hours. Times may vary based on vehicle size and condition.', category: 'general', sortOrder: 7 },
  ];
  for (const faq of faqItems) {
    const existing = await prisma.fAQItem.findFirst({ where: { question: faq.question } });
    if (!existing) await prisma.fAQItem.create({ data: faq });
  }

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
