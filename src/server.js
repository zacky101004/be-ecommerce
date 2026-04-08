require('dotenv').config();
const app = require('./app');
const prisma = require('./prisma/client');

const PORT = process.env.PORT || 3000;

// Tes koneksi database sebelum server jalan
async function startServer() {
  try {
    await prisma.$connect();
    console.log('✅ Database terhubung!');

    app.listen(PORT, () => {
      console.log(`\n🚀 Server berjalan di: http://localhost:${PORT}`);
      console.log(`📖 Mode: ${process.env.NODE_ENV || 'development'}`);
      console.log(`\n📌 Endpoint tersedia:`);
      console.log(`   → http://localhost:${PORT}/api/auth`);
      console.log(`   → http://localhost:${PORT}/api/products`);
      console.log(`   → http://localhost:${PORT}/api/orders`);
      console.log(`   → http://localhost:${PORT}/api/reports`);
      console.log(`   → http://localhost:${PORT}/api/bundles`);
      console.log(`   → http://localhost:${PORT}/api/users`);
      console.log(`   → http://localhost:${PORT}/api/ratings`);
      console.log(`   → http://localhost:${PORT}/api/dashboard\n`);
    });
  } catch (error) {
    console.error('❌ Gagal terhubung ke database:', error.message);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Server dihentikan...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

startServer();
