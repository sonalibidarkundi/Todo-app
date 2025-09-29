import mongoose from 'mongoose';
import User from './User.js';
import Todo from './Todo.js';
import connectDB from './conn.mjs';

async function testAuthFlow() {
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

    // Check todos for this user
    const userTodos = await Todo.find({ userId: user._id });
    console.log('Todos for user:', userTodos.length);

    // Check all todos (without user filter)
    const allTodos = await Todo.find({});
    console.log('All todos in database:', allTodos.length);

    allTodos.forEach((todo, index) => {
      console.log(`Todo ${index + 1}: ID=${todo.id}, UserId=${todo.userId}, Text='${todo.text}'`);
    });

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testAuthFlow();
