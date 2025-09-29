import connectDB from "./conn.mjs";
import Todo from "./Todo.js";

async function testDatabase() {
  try {
    // Connect to MongoDB
    await connectDB();

    console.log("Testing MongoDB connection and operations...");

    // Create a test todo
    const testTodo = {
      id: Date.now(),
      text: "Test todo from database script",
      completed: false
    };

    console.log("Adding test todo:", testTodo);

    // Save to database
    await Todo.findOneAndUpdate(
      { id: testTodo.id },
      { text: testTodo.text, completed: testTodo.completed },
      { upsert: true, new: true }
    );

    console.log("Todo saved to database");

    // Read back from database
    const savedTodo = await Todo.findOne({ id: testTodo.id });
    console.log("Retrieved todo from database:", savedTodo);

    // List all todos
    const allTodos = await Todo.find().sort({ id: 1 });
    console.log("All todos in database:", allTodos.length);
    allTodos.forEach(todo => {
      console.log(`- ID: ${todo.id}, Text: ${todo.text}, Completed: ${todo.completed}`);
    });

    // Clean up test todo
    await Todo.findOneAndDelete({ id: testTodo.id });
    console.log("Test todo cleaned up");

    console.log("✅ Database test completed successfully!");

  } catch (error) {
    console.error("❌ Database test failed:", error);
  } finally {
    process.exit(0);
  }
}

testDatabase();
