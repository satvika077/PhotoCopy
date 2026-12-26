/**
 * QuickPrint Database Seeder
 * Run: node firebase/seed.js
 *
 * Requires FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY
 * in your .env file (at the project root).
 */

require('dotenv').config({ path: '../.env' });
const admin = require('firebase-admin');

// ── Init Firebase Admin ─────────────────────────────────────────────────────
const privateKey = process.env.FIREBASE_PRIVATE_KEY
  ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  : undefined;

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey,
  }),
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
});

const db = admin.firestore();

// ── Seed Data ───────────────────────────────────────────────────────────────

const SHOPS = [
  {
    id: 'shop_central_prints',
    ownerId: 'seed_owner_1',
    name: 'Central Prints',
    description: 'Fast and affordable printing in the heart of the campus area.',
    address: '12, MG Road, Near College Gate',
    city: 'Chennai',
    pincode: '600001',
    lat: 13.0827,
    lng: 80.2707,
    phone: '+91 98765 43210',
    email: 'centralprints@example.com',
    isOpen: true,
    rating: 4.5,
    totalReviews: 28,
    totalOrders: 142,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    operatingHours: {
      monday:    { open: '08:00', close: '20:00', closed: false },
      tuesday:   { open: '08:00', close: '20:00', closed: false },
      wednesday: { open: '08:00', close: '20:00', closed: false },
      thursday:  { open: '08:00', close: '20:00', closed: false },
      friday:    { open: '08:00', close: '20:00', closed: false },
      saturday:  { open: '09:00', close: '17:00', closed: false },
      sunday:    { open: '10:00', close: '14:00', closed: true  },
    },
  },
  {
    id: 'shop_speedy_xerox',
    ownerId: 'seed_owner_2',
    name: 'Speedy Xerox & Print',
    description: 'Quick turnaround on all print jobs. Color and B&W specialists.',
    address: '45, Anna Nagar, Block B',
    city: 'Chennai',
    pincode: '600040',
    lat: 13.0878,
    lng: 80.2100,
    phone: '+91 99887 76655',
    email: 'speedyxerox@example.com',
    isOpen: true,
    rating: 4.2,
    totalReviews: 15,
    totalOrders: 89,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    operatingHours: {
      monday:    { open: '09:00', close: '21:00', closed: false },
      tuesday:   { open: '09:00', close: '21:00', closed: false },
      wednesday: { open: '09:00', close: '21:00', closed: false },
      thursday:  { open: '09:00', close: '21:00', closed: false },
      friday:    { open: '09:00', close: '21:00', closed: false },
      saturday:  { open: '09:00', close: '18:00', closed: false },
      sunday:    { open: '09:00', close: '12:00', closed: false },
    },
  },
  {
    id: 'shop_campus_copy',
    ownerId: 'seed_owner_3',
    name: 'Campus Copy Center',
    description: 'Your one-stop shop for all academic printing needs. Binding, lamination, and more.',
    address: '3/1, University Road',
    city: 'Coimbatore',
    pincode: '641046',
    lat: 11.0168,
    lng: 76.9558,
    phone: '+91 94444 55555',
    email: 'campuscopy@example.com',
    isOpen: false,
    rating: 4.8,
    totalReviews: 42,
    totalOrders: 231,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    operatingHours: {
      monday:    { open: '08:30', close: '19:30', closed: false },
      tuesday:   { open: '08:30', close: '19:30', closed: false },
      wednesday: { open: '08:30', close: '19:30', closed: false },
      thursday:  { open: '08:30', close: '19:30', closed: false },
      friday:    { open: '08:30', close: '19:30', closed: false },
      saturday:  { open: '09:00', close: '16:00', closed: false },
      sunday:    { open: '09:00', close: '12:00', closed: true  },
    },
  },
  {
    id: 'shop_quick_docs',
    ownerId: 'seed_owner_4',
    name: 'QuickDocs Print Studio',
    description: 'Premium quality printing with same-day delivery on most orders.',
    address: '78, Residency Road',
    city: 'Bangalore',
    pincode: '560025',
    lat: 12.9716,
    lng: 77.5946,
    phone: '+91 80000 11111',
    email: 'quickdocs@example.com',
    isOpen: true,
    rating: 4.6,
    totalReviews: 67,
    totalOrders: 380,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    operatingHours: {
      monday:    { open: '07:00', close: '22:00', closed: false },
      tuesday:   { open: '07:00', close: '22:00', closed: false },
      wednesday: { open: '07:00', close: '22:00', closed: false },
      thursday:  { open: '07:00', close: '22:00', closed: false },
      friday:    { open: '07:00', close: '22:00', closed: false },
      saturday:  { open: '08:00', close: '20:00', closed: false },
      sunday:    { open: '09:00', close: '16:00', closed: false },
    },
  },
];

const PRICING = {
  shop_central_prints: { bwPerPage: 1.0,  colorPerPage: 5.0,  spiralBinding: 30.0, stapling: 5.0,  doubleSidedDiscount: 0.1  },
  shop_speedy_xerox:   { bwPerPage: 1.5,  colorPerPage: 6.0,  spiralBinding: 35.0, stapling: 5.0,  doubleSidedDiscount: 0.0  },
  shop_campus_copy:    { bwPerPage: 0.75, colorPerPage: 4.5,  spiralBinding: 25.0, stapling: 3.0,  doubleSidedDiscount: 0.15 },
  shop_quick_docs:     { bwPerPage: 1.25, colorPerPage: 7.0,  spiralBinding: 40.0, stapling: 8.0,  doubleSidedDiscount: 0.1  },
};

const USERS = [
  {
    uid: 'seed_owner_1',
    email: 'owner1@quickprint.dev',
    displayName: 'Rajesh Kumar',
    role: 'shop_owner',
    phone: '+91 98765 43210',
    shopId: 'shop_central_prints',
    totalOrders: 0,
    totalSpent: 0,
    isActive: true,
    photoURL: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    uid: 'seed_owner_2',
    email: 'owner2@quickprint.dev',
    displayName: 'Priya Sundaram',
    role: 'shop_owner',
    phone: '+91 99887 76655',
    shopId: 'shop_speedy_xerox',
    totalOrders: 0,
    totalSpent: 0,
    isActive: true,
    photoURL: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    uid: 'seed_owner_3',
    email: 'owner3@quickprint.dev',
    displayName: 'Arjun Nair',
    role: 'shop_owner',
    phone: '+91 94444 55555',
    shopId: 'shop_campus_copy',
    totalOrders: 0,
    totalSpent: 0,
    isActive: true,
    photoURL: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    uid: 'seed_owner_4',
    email: 'owner4@quickprint.dev',
    displayName: 'Sneha Patel',
    role: 'shop_owner',
    phone: '+91 80000 11111',
    shopId: 'shop_quick_docs',
    totalOrders: 0,
    totalSpent: 0,
    isActive: true,
    photoURL: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    uid: 'seed_customer_1',
    email: 'student1@quickprint.dev',
    displayName: 'Arun Sharma',
    role: 'customer',
    phone: '+91 90000 12345',
    totalOrders: 3,
    totalSpent: 142.50,
    isActive: true,
    photoURL: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    uid: 'seed_customer_2',
    email: 'student2@quickprint.dev',
    displayName: 'Divya Krishnan',
    role: 'customer',
    phone: '+91 91111 22222',
    totalOrders: 1,
    totalSpent: 55.0,
    isActive: true,
    photoURL: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const SAMPLE_ORDERS = [
  {
    id: 'seed_order_1',
    orderRef: 'QP001ABC',
    customerId: 'seed_customer_1',
    customerName: 'Arun Sharma',
    customerEmail: 'student1@quickprint.dev',
    shopId: 'shop_central_prints',
    shopName: 'Central Prints',
    fileUrl: 'https://example.com/sample.pdf',
    fileName: 'assignment_chapter3.pdf',
    fileSize: 512000,
    printConfig: { copies: 2, colorMode: 'bw', sides: 'double', binding: 'spiral', pages: 25 },
    pricingSnapshot: { bwPerPage: 1.0, spiralBinding: 30.0, doubleSidedDiscount: 0.1 },
    totalAmount: 75.0,
    status: 'completed',
    statusHistory: [
      { status: 'order_placed',       timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), note: '' },
      { status: 'payment_confirmed',  timestamp: new Date(Date.now() - 86400000 * 2 + 60000).toISOString(), note: '' },
      { status: 'order_received',     timestamp: new Date(Date.now() - 86400000 * 2 + 120000).toISOString(), note: '' },
      { status: 'printing',           timestamp: new Date(Date.now() - 86400000 * 2 + 300000).toISOString(), note: '' },
      { status: 'ready_for_pickup',   timestamp: new Date(Date.now() - 86400000 * 1).toISOString(), note: '' },
      { status: 'completed',          timestamp: new Date(Date.now() - 86400000 * 0.5).toISOString(), note: '' },
    ],
    deliveryNote: 'Please spiral bind tightly',
    paymentStatus: 'paid',
    paymentId: 'pay_seed_001',
    razorpayOrderId: 'order_seed_001',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 0.5).toISOString(),
  },
  {
    id: 'seed_order_2',
    orderRef: 'QP002XYZ',
    customerId: 'seed_customer_1',
    customerName: 'Arun Sharma',
    customerEmail: 'student1@quickprint.dev',
    shopId: 'shop_speedy_xerox',
    shopName: 'Speedy Xerox & Print',
    fileUrl: 'https://example.com/project_report.pdf',
    fileName: 'project_report.pdf',
    fileSize: 1024000,
    printConfig: { copies: 1, colorMode: 'color', sides: 'single', binding: 'none', pages: 10 },
    pricingSnapshot: { colorPerPage: 6.0 },
    totalAmount: 60.0,
    status: 'printing',
    statusHistory: [
      { status: 'order_placed',      timestamp: new Date(Date.now() - 3600000).toISOString(), note: '' },
      { status: 'payment_confirmed', timestamp: new Date(Date.now() - 3540000).toISOString(), note: '' },
      { status: 'order_received',    timestamp: new Date(Date.now() - 3000000).toISOString(), note: '' },
      { status: 'printing',         timestamp: new Date(Date.now() - 1800000).toISOString(), note: '' },
    ],
    deliveryNote: '',
    paymentStatus: 'paid',
    paymentId: 'pay_seed_002',
    razorpayOrderId: 'order_seed_002',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'seed_order_3',
    orderRef: 'QP003MNO',
    customerId: 'seed_customer_2',
    customerName: 'Divya Krishnan',
    customerEmail: 'student2@quickprint.dev',
    shopId: 'shop_central_prints',
    shopName: 'Central Prints',
    fileUrl: 'https://example.com/resume.pdf',
    fileName: 'resume_2024.pdf',
    fileSize: 256000,
    printConfig: { copies: 5, colorMode: 'bw', sides: 'single', binding: 'staple', pages: 2 },
    pricingSnapshot: { bwPerPage: 1.0, stapling: 5.0 },
    totalAmount: 15.0,
    status: 'order_placed',
    statusHistory: [
      { status: 'order_placed', timestamp: new Date(Date.now() - 600000).toISOString(), note: '' },
    ],
    deliveryNote: 'Need it by 5 PM today',
    paymentStatus: 'pending',
    paymentId: null,
    razorpayOrderId: null,
    createdAt: new Date(Date.now() - 600000).toISOString(),
    updatedAt: new Date(Date.now() - 600000).toISOString(),
  },
];

const REVIEWS = [
  {
    id: 'seed_review_1',
    shopId: 'shop_central_prints',
    customerId: 'seed_customer_1',
    customerName: 'Arun Sharma',
    rating: 5,
    comment: 'Super fast service and great quality. The spiral binding was perfect!',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'seed_review_2',
    shopId: 'shop_speedy_xerox',
    customerId: 'seed_customer_1',
    customerName: 'Arun Sharma',
    rating: 4,
    comment: 'Good color quality. Slightly expensive but worth it for important prints.',
    createdAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: 'seed_review_3',
    shopId: 'shop_campus_copy',
    customerId: 'seed_customer_2',
    customerName: 'Divya Krishnan',
    rating: 5,
    comment: 'Best print shop near campus. Friendly staff and the cheapest rates around!',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

// ── Seed Runner ─────────────────────────────────────────────────────────────

async function seed() {
  console.log('🌱 Starting QuickPrint database seed...\n');
  const batch = db.batch();

  // Users
  console.log(`👤 Seeding ${USERS.length} users...`);
  for (const user of USERS) {
    batch.set(db.collection('users').doc(user.uid), user);
  }

  // Shops
  console.log(`🏪 Seeding ${SHOPS.length} shops...`);
  for (const shop of SHOPS) {
    batch.set(db.collection('shops').doc(shop.id), shop);
  }

  // Pricing
  console.log(`💰 Seeding pricing for ${Object.keys(PRICING).length} shops...`);
  for (const [shopId, pricing] of Object.entries(PRICING)) {
    batch.set(db.collection('pricing').doc(shopId), {
      ...pricing,
      shopId,
      updatedAt: new Date().toISOString(),
    });
  }

  // Orders
  console.log(`📦 Seeding ${SAMPLE_ORDERS.length} sample orders...`);
  for (const order of SAMPLE_ORDERS) {
    batch.set(db.collection('orders').doc(order.id), order);
  }

  // Reviews
  console.log(`⭐ Seeding ${REVIEWS.length} reviews...`);
  for (const review of REVIEWS) {
    batch.set(db.collection('reviews').doc(review.id), review);
  }

  await batch.commit();

  console.log('\n✅ Database seeded successfully!');
  console.log('\nTest accounts (use Firebase Auth to create passwords for these emails):');
  console.log('  Customers:    student1@quickprint.dev | student2@quickprint.dev');
  console.log('  Shop Owners:  owner1@quickprint.dev ... owner4@quickprint.dev');
  console.log('\nNote: These are Firestore profiles only. You still need to create');
  console.log('      matching Firebase Auth accounts with the same UIDs, or');
  console.log('      register via the app UI to create new live accounts.\n');

  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
