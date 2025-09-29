import mongoose from 'mongoose';
import User from './User.js';
import connectDB from './conn.mjs';

async function createTestUser() {
  try {
    await connectDB();
    console.log('Connected to database');

    // Check if test user exists
    const existingUser = await User.findOne({ email: 'test@example.com' });
    if (existingUser) {
      console.log('Test user already exists:', existingUser.email);
      process.exit(0);
    }

    // Create test user
    const testUser = new User({
      email: 'test@example.com',
      password: 'test123',
      name: 'Test User'
    });

    await testUser.save();
    console.log('Test user created successfully');
    console.log('Email: test@example.com');
    console.log('Password: test123');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

createTestUser();
