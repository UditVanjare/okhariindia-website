import app from './app.js';
import { ENV } from './config/env.js';
import { connectDB } from './config/db.js';
import { seedDatabase } from './scripts/seed.js';

const startServer = async () => {
  try {
    const conn = await connectDB();
    if (conn) {
      // Auto seed initial products, admin user, settings and categories if empty
      await seedDatabase(false);
    }

    app.listen(ENV.PORT, () => {
      console.log(`===============================================`);
      console.log(`🌿 OKHARIINDIA API Server is running on port ${ENV.PORT}`);
      console.log(`🚀 Mode: ${ENV.NODE_ENV}`);
      console.log(`🔗 Health: http://localhost:${ENV.PORT}/api/v1/health`);
      console.log(`===============================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

