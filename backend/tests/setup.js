const mongoose = require('mongoose');

// Load environment variables for testing
require('dotenv').config({ path: '.env.test' });

// Increase timeout for all tests
jest.setTimeout(30000);

// Global beforeAll hook
beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_TEST_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  }
});

// Global afterAll hook
afterAll(async () => {
  await mongoose.connection.close();
});

// Global beforeEach hook
beforeEach(async () => {
  // Clear all collections
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});