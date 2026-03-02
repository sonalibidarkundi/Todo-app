import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import connectDB from "./conn.mjs";
import Todo from "./Todo.js";
import NotificationPreferences from "./NotificationPreferences.js";
import NotificationService from "./notificationService.js";
import authRoutes, { authenticateToken } from "./auth.mjs";
import User from "./User.js";

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000", "http://localhost:3001", "http://localhost:3003"],
    methods: ["GET", "POST"]
  }
});

app.use(bodyParser.json());

const corsOptions = {
  origin: ["http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://localhost:3003"],
  methods: ["GET", "POST"],
  credentials: true
};

app.use(cors(corsOptions));

// Connect to MongoDB
connectDB();

// Initialize notification service
const notificationService = new NotificationService(io);

// Database functions for todos
async function loadTodosFromDB(userId) {
  try {
    // If no userId is provided, return empty array (todos are loaded per-user after authentication)
    if (!userId) {
      return [];
    }
    const todos = await Todo.find({ userId }).sort({ id: 1 });
    return todos.map(todo => ({
      id: todo.id,
      text: todo.text,
      completed: todo.completed,
      status: todo.status || 'todo',
      priority: todo.priority || 'medium',
      createdAt: todo.createdAt,
      reminderEnabled: todo.reminderEnabled || false,
      reminderTime: todo.reminderTime,
      notificationPreferences: todo.notificationPreferences
    }));
  } catch (error) {
    console.error('Error loading todos from DB:', error);
    return [];
  }
}

async function saveTodoToDB(todo) {
  try {
    const updatedTodo = await Todo.findOneAndUpdate(
      { id: todo.id },
      {
        text: todo.text,
        completed: todo.completed,
        status: todo.status || 'todo',
        priority: todo.priority || 'medium',
        createdAt: todo.createdAt || new Date(),
        reminderEnabled: todo.reminderEnabled || false,
        reminderTime: todo.reminderTime,
        notificationPreferences: todo.notificationPreferences
      },
      { upsert: true, new: true }
    );

    // Schedule or cancel reminder based on the updated todo
    if (todo.reminderEnabled && todo.reminderTime) {
      await notificationService.scheduleReminder(updatedTodo);
    } else {
      await notificationService.cancelReminder(todo.id);
    }

    return updatedTodo;
  } catch (error) {
    console.error('Error saving todo to DB:', error);
  }
}

async function deleteTodoFromDB(id) {
  try {
    // Cancel any scheduled reminders for this todo
    await notificationService.cancelReminder(id);

    await Todo.findOneAndDelete({ id: id });
  } catch (error) {
    console.error('Error deleting todo from DB:', error);
  }
}

// Load todos from database on startup
let todos = [];
// Wait for MongoDB connection before loading todos
mongoose.connection.once('open', async () => {
  console.log('MongoDB connection established, loading todos...');
  try {
    const loadedTodos = await loadTodosFromDB();
    todos = loadedTodos;
    console.log(`Loaded ${todos.length} todos from database`);

    // Initialize notification service after todos are loaded
    await notificationService.initialize();
  } catch (error) {
    console.error('Error during initialization:', error);
  }
});

app.get("/",(req,res)=>{
    res.send("Todo API Server - Todo application backend");
})

app.post("/neeli",async(req,res)=>{
    const {fname,lname,password}=req.body;
    try{
        // This route is for legacy MySQL functionality
        // In MongoDB version, you might want to create a User model
        res.json({message:"Endpoint available - MongoDB version"})
    }catch(error){
        console.log(error);
        res.status(500).json({error: "Server error"});
    }
})

// Notification endpoints
app.post('/api/subscribe', async (req, res) => {
  const { userId, subscription } = req.body;

  try {
    await notificationService.storeSubscription(userId || 'default-user', subscription);
    res.status(201).json({ message: 'Subscription stored successfully' });
  } catch (error) {
    console.error('Error storing subscription:', error);
    res.status(500).json({ error: 'Failed to store subscription' });
  }
});

app.post('/api/unsubscribe', async (req, res) => {
  const { userId } = req.body;

  try {
    await notificationService.removeSubscription(userId || 'default-user');
    res.status(200).json({ message: 'Subscription removed successfully' });
  } catch (error) {
    console.error('Error removing subscription:', error);
    res.status(500).json({ error: 'Failed to remove subscription' });
  }
});

app.get('/api/notification-preferences/:userId?', async (req, res) => {
  const userId = req.params.userId || 'default-user';

  try {
    const preferences = await notificationService.getNotificationPreferences(userId);
    res.json(preferences);
  } catch (error) {
    console.error('Error getting notification preferences:', error);
    res.status(500).json({ error: 'Failed to get notification preferences' });
  }
});

app.put('/api/notification-preferences/:userId?', async (req, res) => {
  const userId = req.params.userId || 'default-user';
  const preferences = req.body;

  try {
    const updatedPreferences = await notificationService.updateNotificationPreferences(userId, preferences);
    res.json(updatedPreferences);
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    res.status(500).json({ error: 'Failed to update notification preferences' });
  }
});

app.post('/api/test-notification', async (req, res) => {
  const { userId, title, body } = req.body;

  try {
    await notificationService.sendPushNotification(userId || 'default-user', {
      title: title || 'Test Notification',
      body: body || 'This is a test notification from your Todo app!',
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png'
    });

    res.json({ message: 'Test notification sent successfully' });
  } catch (error) {
    console.error('Error sending test notification:', error);
    res.status(500).json({ error: 'Failed to send test notification' });
  }
});

// Authentication routes
app.use('/api/auth', authRoutes);

// VAPID public key endpoint for frontend
app.get('/api/vapid-public-key', (req, res) => {
  try {
    // Import the VAPID keys from notificationService
    import('./notificationService.js').then(({ default: NotificationService }) => {
      // This is a simplified approach - in production, you'd want to export the keys
      const vapidPublicKey = 'BLp2p-ZGSpFOyIquWs44AxjziCZePxE2Vu2uqVx78J31_CXSmZiKmFDPSY9TNOybw2RgV201PS-B_o27WQdznQU';
      res.json({ publicKey: vapidPublicKey });
    });
  } catch (error) {
    console.error('Error getting VAPID public key:', error);
    res.status(500).json({ error: 'Failed to get VAPID public key' });
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Store user information
  let currentUserId = null;

  // Handle user authentication
  socket.on('authenticate', async (userId) => {
    console.log('User authenticated:', userId);
    currentUserId = userId;

    // Send authentication confirmation to client
    socket.emit('authenticated');

    // Load user-specific todos
    try {
      const userTodos = await loadTodosFromDB(userId);
      socket.emit('loadTodos', userTodos);
      console.log(`Sent ${userTodos.length} todos for user ${userId}`);
    } catch (error) {
      console.error('Error loading user todos:', error);
      socket.emit('loadTodos', []);
    }
  });

  // Handle adding a new todo
  socket.on('addTodo', async (todo) => {
    // Allow guest users or authenticated users
    const userId = currentUserId || 'guest';
    console.log('Received addTodo event:', todo, 'from user:', userId);
    
    const todoWithUser = { ...todo, userId: userId };
    todos.push(todoWithUser);
    await saveTodoToDB(todoWithUser);
    socket.emit('todoAdded', todoWithUser); // Only send to the user who added it
    console.log('Emitted todoAdded event for user:', userId);
  });

  // Handle toggling todo completion
  socket.on('toggleTodo', async (id) => {
    if (!currentUserId) {
      console.log('User not authenticated, rejecting toggleTodo');
      return;
    }

    console.log('Received toggleTodo event for id:', id);
    const todo = todos.find(t => t.id === id && t.userId === currentUserId);
    if (todo) {
      todo.completed = !todo.completed;
      await saveTodoToDB(todo);
      socket.emit('todoUpdated', todo); // Only send to the user who owns the todo
      console.log('Emitted todoUpdated event for user:', currentUserId);
    } else {
      console.warn('Todo not found for toggleTodo id:', id, 'user:', currentUserId);
    }
  });

  // Handle updating todo status (for Kanban)
  socket.on('updateStatus', async ({ id, status }) => {
    if (!currentUserId) {
      console.log('User not authenticated, rejecting updateStatus');
      return;
    }

    console.log('Received updateStatus event:', { id, status });
    const todo = todos.find(t => t.id === id && t.userId === currentUserId);
    if (todo) {
      todo.status = status;
      await saveTodoToDB(todo);
      socket.emit('todoUpdated', todo); // Only send to the user who owns the todo
      console.log('Emitted todoUpdated event for user:', currentUserId);
    } else {
      console.warn('Todo not found for updateStatus id:', id, 'user:', currentUserId);
    }
  });

  // Handle deleting a todo
  socket.on('deleteTodo', async (id) => {
    if (!currentUserId) {
      console.log('User not authenticated, rejecting deleteTodo');
      return;
    }

    console.log('Received deleteTodo event for id:', id);
    todos = todos.filter(t => !(t.id === id && t.userId === currentUserId));
    await deleteTodoFromDB(id);
    socket.emit('todoDeleted', id); // Only send to the user who owns the todo
    console.log('Emitted todoDeleted event for user:', currentUserId);
  });

  socket.on('disconnect', () => {
    console.log('A user disconnected:', socket.id);
  });
});

server.listen("5000",() =>{
    console.log("Todo server is running on port 5000 with mobile notification support");
})
