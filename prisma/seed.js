require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Memulai seeding database...');

  // ========================
  // BUAT OWNER
  // ========================
  const ownerPassword = await bcrypt.hash('owner123', 12);
  const owner = await prisma.user.upsert({
    where: { email: 'owner@ecommerce.com' },
    update: {},
    create: {
      name: 'Owner Utama',
      email: 'owner@ecommerce.com',
      password: ownerPassword,
      role: 'OWNER',
    },
  });
  console.log('✅ Owner dibuat:', owner.email);

  // ========================
  // BUAT STAFF
  // ========================
  const staffPassword = await bcrypt.hash('staff123', 12);
  const staff = await prisma.user.upsert({
    where: { email: 'staff@ecommerce.com' },
    update: {},
    create: {
      name: 'Staff Satu',
      email: 'staff@ecommerce.com',
      password: staffPassword,
      role: 'STAFF',
    },
  });
  console.log('✅ Staff dibuat:', staff.email);

  // ========================
  // BUAT PRODUK
  // ========================
  const products = [
    { name: 'Nasi Goreng Spesial', description: 'Nasi goreng dengan telur dan ayam', price: 25000, stock: 50 },
    { name: 'Mie Ayam Bakso', description: 'Mie ayam dengan bakso sapi', price: 20000, stock: 30 },
    { name: 'Soto Ayam', description: 'Soto ayam kuah bening', price: 18000, stock: 25 },
    { name: 'Es Teh Manis', description: 'Minuman segar es teh', price: 5000, stock: 100 },
    { name: 'Ayam Geprek', description: 'Ayam goreng geprek sambel', price: 22000, stock: 40 },
  ];

  for (const productData of products) {
    const product = await prisma.product.upsert({
      where: { id: products.indexOf(productData) + 1 },
      update: {},
      create: productData,
    });
    console.log('✅ Produk dibuat:', product.name);
  }

  // ========================
  // BUAT BUNDLE
  // ========================
  const bundle = await prisma.bundle.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Paket Hemat Makan Siang',
      description: 'Nasi Goreng + Es Teh Manis dengan harga spesial',
      price: 27000,
    },
  });
  console.log('✅ Bundle dibuat:', bundle.name);

  // Tambahkan item ke bundle
  await prisma.bundleItem.upsert({
    where: { id: 1 },
    update: {},
    create: { bundleId: 1, productId: 1, quantity: 1 },
  });
  await prisma.bundleItem.upsert({
    where: { id: 2 },
    update: {},
    create: { bundleId: 1, productId: 4, quantity: 1 },
  });

  console.log('\n🎉 Seeding selesai!');
  console.log('\n📋 Akun Login:');
  console.log('   Owner  → owner@ecommerce.com  / owner123');
  console.log('   Staff  → staff@ecommerce.com  / staff123');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
