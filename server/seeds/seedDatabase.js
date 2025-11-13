const { sequelize, ReportTemplate } = require('../models');
const reportTemplates = require('./reportTemplates');

async function seedDatabase() {
  try {
    console.log('Seeding database...');

    // Sync database
    await sequelize.sync();

    // Check if templates already exist
    const existingTemplates = await ReportTemplate.count();

    if (existingTemplates === 0) {
      // Create default report templates
      for (const template of reportTemplates) {
        await ReportTemplate.create(template);
        console.log(`Created template: ${template.name}`);
      }

      console.log('Database seeded successfully!');
    } else {
      console.log('Templates already exist, skipping seed.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase().then(() => {
    process.exit(0);
  });
}

module.exports = seedDatabase;
