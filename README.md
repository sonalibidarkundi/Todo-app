# 📝 Todo Application

A modern, full-stack Todo application built with React and Node.js, featuring real-time collaboration, push notifications, and a beautiful Kanban board interface.

## 🚀 Features

- **Real-time Collaboration**: Multiple users can work on todos simultaneously with live updates
- **Kanban Board View**: Visual task management with drag-and-drop functionality
- **Push Notifications**: Mobile and desktop notifications for reminders
- **Priority Management**: Organize tasks by priority levels (low, medium, high)
- **Status Tracking**: Track todo progress through different stages
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **MongoDB Integration**: Persistent data storage with Mongoose ODM
- **Socket.IO Integration**: Real-time bidirectional communication

## 🏗️ Architecture

### Frontend (React)
- **Framework**: React 19.1.0
- **Build Tool**: Create React App (react-scripts)
- **Real-time**: Socket.IO client
- **Styling**: CSS with custom components
- **State Management**: React Hooks (useState, useEffect)

### Backend (Node.js)
- **Runtime**: Node.js with ES modules
- **Framework**: Express.js
- **Real-time**: Socket.IO server
- **Database**: MongoDB with Mongoose ODM
- **Notifications**: Web Push API integration

## 📁 Project Structure

```
todo-app/
├── client/                 # React frontend
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── TodoApp.jsx
│   │   │   ├── TodoForm.jsx
│   │   │   ├── KanbanBoard.jsx
│   │   │   └── ...
│   │   ├── App.js         # Main application component
│   │   └── index.js       # Application entry point
│   └── package.json       # Frontend dependencies
├── server/                # Node.js backend
│   ├── Todo.js           # Todo model
│   ├── NotificationPreferences.js
│   ├── notificationService.js
│   ├── server.mjs        # Main server file
│   └── package.json      # Backend dependencies
└── README.md             # This file
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

### Backend Setup

1. **Navigate to server directory:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Create a `.env` file in the server directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/todoapp
   PORT=5000
   NODE_ENV=development
   ```

4. **Start MongoDB:**
   Make sure MongoDB is running on your system or update the connection string.

5. **Start the server:**
   ```bash
   npm start
   ```

   The server will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to client directory:**
   ```bash
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

   The application will open in your browser at `http://localhost:3000`

## 🔌 API Documentation

### REST Endpoints

#### Todo Management
- `GET /` - Server status check
- `POST /neeli` - Legacy endpoint (MongoDB version)

#### Notification Endpoints
- `POST /api/subscribe` - Subscribe to push notifications
- `POST /api/unsubscribe` - Unsubscribe from push notifications
- `GET /api/notification-preferences/:userId?` - Get notification preferences
- `PUT /api/notification-preferences/:userId?` - Update notification preferences
- `POST /api/test-notification` - Send test notification
- `GET /api/vapid-public-key` - Get VAPID public key for frontend

### Socket.IO Events

#### Client to Server Events
- `connection` - User connected
- `addTodo` - Add new todo
- `toggleTodo` - Toggle todo completion
- `updateStatus` - Update todo status
- `deleteTodo` - Delete todo
- `disconnect` - User disconnected

#### Server to Client Events
- `loadTodos` - Send initial todos to client
- `todoAdded` - Notify clients of new todo
- `todoUpdated` - Notify clients of todo update
- `todoDeleted` - Notify clients of todo deletion

## 🗄️ Database Schema

### Todo Model
```javascript
{
  id: Number (required, unique),
  text: String (required),
  completed: Boolean (default: false),
  status: String (default: 'todo'),
  priority: String (default: 'medium', enum: ['low', 'medium', 'high']),
  createdAt: Date (default: Date.now),
  reminderEnabled: Boolean (default: false),
  reminderTime: Date (default: null),
  notificationPreferences: {
    pushNotifications: Boolean (default: true),
    reminderMinutes: Number (default: 15, enum: [5, 15, 30, 60, 120, 1440])
  }
}
```

### NotificationPreferences Model
```javascript
{
  userId: String (required, unique, default: 'default-user'),
  pushNotifications: Boolean (default: true),
  reminderMinutes: Number (default: 15, enum: [5, 15, 30, 60, 120, 1440]),
  quietHours: {
    enabled: Boolean (default: false),
    start: String (default: '22:00'),
    end: String (default: '08:00')
  },
  soundEnabled: Boolean (default: true),
  vibrationEnabled: Boolean (default: true)
}
```

## 🎨 Components Documentation

### TodoApp Component
Main application component that manages:
- Todo state management
- Socket.IO connection handling
- View switching (list/kanban)
- Filtering (all/active/completed)

**Props:** None
**State:**
- `todos` - Array of todo objects
- `view` - Current view mode ('list' or 'kanban')
- `filter` - Current filter mode ('all', 'active', 'completed')

### TodoForm Component
Form component for adding new todos with priority selection.

**Props:**
- `onAddTodo` - Function to handle new todo creation

### KanbanBoard Component
Visual board component for drag-and-drop task management.

**Props:**
- `todos` - Array of todo objects
- `onToggle` - Function to toggle todo completion
- `onDelete` - Function to delete todo
- `onStatusChange` - Function to update todo status

## 🚀 Deployment

### Frontend Deployment
1. Build the production version:
   ```bash
   cd client
   npm run build
   ```

2. Deploy the `build` folder to your hosting service (Netlify, Vercel, etc.)

### Backend Deployment
1. Set production environment variables
2. Deploy to hosting service (Heroku, DigitalOcean, etc.)
3. Update MongoDB connection string for production

## 🔧 Development

### Available Scripts

#### Frontend
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

#### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload

### Code Style
- Use ES6+ syntax
- Follow React functional component patterns
- Use meaningful variable and function names
- Add comments for complex logic

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Ensure MongoDB is running
   - Check connection string in environment variables
   - Verify network connectivity

2. **Socket.IO Connection Issues**
   - Check if backend server is running on port 5000
   - Verify CORS configuration
   - Check browser console for connection errors

3. **Push Notifications Not Working**
   - Ensure HTTPS in production
   - Check browser notification permissions
   - Verify VAPID keys configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Support

For support, please contact the development team or create an issue in the repository.

---

**Built with ❤️ using React, Node.js, MongoDB, and Socket.IO**
