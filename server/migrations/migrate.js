const { sequelize } = require('../models');
const seedDatabase = require('../seeds/seedDatabase');

async function migrate() {
  try {
    console.log('Starting database migration...');

    // Test connection
    await sequelize.authenticate();
    console.log('Database connection established.');

    // Sync all models
    await sequelize.sync({ alter: true });
    console.log('Database models synchronized.');

    // Seed default data
    await seedDatabase();

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate().then(() => {
  process.exit(0);
});
