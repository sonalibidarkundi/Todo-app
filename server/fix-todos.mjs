import mongoose from 'mongoose';
import User from './User.js';
import Todo from './Todo.js';
import connectDB from './conn.mjs';

async function fixTodos() {
  try {
    await connectDB();
    console.log('Connected to database');

    // Find the test user
    const user = await User.findOne({ email: 'test@example.com' });
    if (!user) {
      console.log('Test user not found');
      process.exit(1);
    }

    console.log('Found user:', user.email, user._id);

    // Get all todos without userId
    const todosWithoutUser = await Todo.find({ userId: { $exists: false } });
    console.log(`Found ${todosWithoutUser.length} todos without userId`);

    // Associate them with the test user
    for (const todo of todosWithoutUser) {
      todo.userId = user._id;
      await todo.save();
      console.log(`Associated todo "${todo.text}" with user ${user.email}`);
    }

    // Verify the fix
    const userTodos = await Todo.find({ userId: user._id });
    console.log(`User now has ${userTodos.length} todos`);

    console.log('✅ Todos fixed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixTodos();
