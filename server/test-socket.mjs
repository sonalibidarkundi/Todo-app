import io from 'socket.io-client';
import connectDB from "./conn.mjs";
import Todo from "./Todo.js";

async function testSocketAndDB() {
  try {
    // Connect to MongoDB
    await connectDB();

    console.log("Testing Socket.IO and database integration...");

    // Connect to Socket.IO server
    const socket = io('http://localhost:5000');

    socket.on('connect', () => {
      console.log('Connected to server via Socket.IO');

      // Add a test todo
      const testTodo = {
        id: Date.now(),
        text: "Socket.IO test todo",
        completed: false
      };

      console.log("Adding todo via Socket.IO:", testTodo);
      socket.emit('addTodo', testTodo);

      // Wait a bit for the server to process
      setTimeout(async () => {
        // Check if todo was saved to database
        const savedTodo = await Todo.findOne({ id: testTodo.id });
        console.log("Retrieved todo from database:", savedTodo);

        if (savedTodo && savedTodo.text === testTodo.text) {
          console.log("✅ Socket.IO and database integration working!");
        } else {
          console.log("❌ Todo not found in database");
        }

        // Clean up
        await Todo.findOneAndDelete({ id: testTodo.id });
        console.log("Test todo cleaned up");

        socket.disconnect();
        process.exit(0);
      }, 1000);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error);
      process.exit(1);
    });

  } catch (error) {
    console.error("❌ Test failed:", error);
    process.exit(1);
  }
}

testSocketAndDB();
