# 🛠️ Development Guide

## Overview

This guide provides comprehensive instructions for setting up the development environment, understanding the codebase, and contributing to the Todo Application project.

## Development Environment Setup

### Prerequisites

#### Required Software
- **Node.js**: Version 18.x or higher
- **npm**: Version 8.x or higher (comes with Node.js)
- **Git**: Version 2.x or higher
- **MongoDB**: Version 6.x or higher (local installation or MongoDB Atlas)

#### Optional Tools
- **Visual Studio Code**: Recommended IDE
- **Postman**: For API testing
- **MongoDB Compass**: For database management
- **Docker**: For containerized development

### Installation Steps

#### 1. Clone the Repository
```bash
git clone https://github.com/your-username/todo-application.git
cd todo-application
```

#### 2. Backend Setup
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

#### 3. Frontend Setup
```bash
# Navigate to client directory
cd ../client

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Edit .env.local with your configuration
nano .env.local
```

#### 4. Database Setup
```bash
# Option 1: Local MongoDB
sudo systemctl start mongodb

# Option 2: MongoDB Atlas
# Create account at https://www.mongodb.com/atlas
# Get connection string and add to .env files
```

### Environment Configuration

#### Backend Environment Variables
```env
# Development
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/todoapp
PORT=5000
CLIENT_URL=http://localhost:3000

# Optional: Redis for session storage
REDIS_URL=redis://localhost:6379

# Optional: JWT for authentication
JWT_SECRET=your_jwt_secret_here
```

#### Frontend Environment Variables
```env
# Development
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_ENVIRONMENT=development

# Optional: Analytics
REACT_APP_GOOGLE_ANALYTICS_ID=your_ga_id
```

## Development Workflow

### Starting Development Servers

#### Backend Development
```bash
cd server
npm run dev
```

#### Frontend Development
```bash
cd client
npm start
```

#### Both Servers (using concurrently)
```bash
# Install concurrently globally
npm install -g concurrently

# Add to package.json scripts
"scripts": {
  "dev": "concurrently \"npm run server\" \"npm run client\"",
  "server": "cd server && npm run dev",
  "client": "cd client && npm start"
}

# Run both servers
npm run dev
```

### Code Organization

#### Backend Structure
```
server/
├── src/
│   ├── controllers/     # Route controllers
│   ├── models/         # Database models
│   ├── services/       # Business logic
│   ├── middleware/     # Custom middleware
│   ├── utils/          # Utility functions
│   └── config/         # Configuration files
├── tests/              # Test files
├── server.mjs         # Main server file
└── package.json
```

#### Frontend Structure
```
client/src/
├── components/         # Reusable components
├── pages/             # Page components
├── hooks/             # Custom React hooks
├── utils/             # Utility functions
├── services/          # API services
├── styles/            # Global styles
├── assets/            # Images and fonts
└── App.js             # Main component
```

### Development Best Practices

#### Code Style
- Use ESLint and Prettier for consistent formatting
- Follow Airbnb JavaScript style guide
- Use meaningful variable and function names
- Add JSDoc comments for complex functions

#### Git Workflow
```bash
# Create feature branch
git checkout -b feature/amazing-feature

# Make changes and commit
git add .
git commit -m "Add amazing feature"

# Push to remote
git push origin feature/amazing-feature

# Create pull request
```

#### Commit Conventions
```
feat: add new user authentication
fix: resolve memory leak in notification service
docs: update API documentation
style: improve component styling
refactor: optimize database queries
test: add unit tests for todo service
chore: update dependencies
```

## Testing

### Backend Testing

#### Unit Tests
```bash
cd server
npm test

# Run specific test file
npm test -- tests/todo.test.js

# Run tests in watch mode
npm run test:watch
```

#### Integration Tests
```bash
# Test API endpoints
npm run test:integration

# Test database operations
npm run test:database
```

#### Test Setup
```javascript
// tests/setup.js
const mongoose = require('mongoose');

// Connect to test database
beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_TEST_URI);
});

// Clean up after each test
afterEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

// Close connection after all tests
afterAll(async () => {
  await mongoose.connection.close();
});
```

### Frontend Testing

#### Unit Tests
```bash
cd client
npm test

# Run tests with coverage
npm run test:coverage
```

#### Component Testing
```javascript
// src/components/TodoForm.test.js
import { render, screen, fireEvent } from '@testing-library/react';
import TodoForm from './TodoForm';

test('renders todo form', () => {
  render(<TodoForm onAddTodo={jest.fn()} />);

  const input = screen.getByPlaceholderText('Add a new todo...');
  expect(input).toBeInTheDocument();
});

test('calls onAddTodo when form is submitted', () => {
  const onAddTodo = jest.fn();
  render(<TodoForm onAddTodo={onAddTodo} />);

  const input = screen.getByPlaceholderText('Add a new todo...');
  const button = screen.getByText('Add Todo');

  fireEvent.change(input, { target: { value: 'Test todo' } });
  fireEvent.click(button);

  expect(onAddTodo).toHaveBeenCalledWith('Test todo', 'medium');
});
```

#### E2E Testing
```bash
# Install Cypress
npm install cypress --save-dev

# Run E2E tests
npm run cypress:open
```

## Debugging

### Backend Debugging

#### Using Console Logs
```javascript
// Add debug logging
console.log('Server starting on port:', PORT);
console.log('Database connected to:', MONGODB_URI);

// Debug database queries
mongoose.set('debug', true);
```

#### Using Node.js Debugger
```bash
# Start server in debug mode
node --inspect server.mjs

# Use Chrome DevTools to debug
# Open chrome://inspect in Chrome
```

#### Using VS Code Debugger
```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Server",
      "program": "${workspaceFolder}/server/server.mjs",
      "env": {
        "NODE_ENV": "development"
      }
    }
  ]
}
```

### Frontend Debugging

#### React DevTools
```bash
# Install React DevTools
npm install -g react-devtools

# Start React DevTools
react-devtools
```

#### Browser DevTools
1. Open browser developer tools (F12)
2. Go to Console tab for JavaScript errors
3. Go to Network tab for API requests
4. Go to Application tab for local storage

#### VS Code Debugger for React
```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Debug React App",
      "url": "http://localhost:3000",
      "webRoot": "${workspaceFolder}/client/src"
    }
  ]
}
```

## API Development

### Adding New Endpoints

#### Backend Route
```javascript
// server/routes/todos.js
import express from 'express';
import Todo from '../models/Todo.js';

const router = express.Router();

// GET /api/todos/search?q=keyword
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    const todos = await Todo.find({
      text: { $regex: q, $options: 'i' }
    });
    res.json(todos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
```

#### Frontend API Service
```javascript
// client/src/services/todoService.js
class TodoService {
  async searchTodos(query) {
    try {
      const response = await fetch(`/api/todos/search?q=${query}`);
      if (!response.ok) {
        throw new Error('Search failed');
      }
      return await response.json();
    } catch (error) {
      console.error('Search error:', error);
      throw error;
    }
  }
}

export default new TodoService();
```

### Socket.IO Development

#### Adding New Socket Events
```javascript
// server/server.mjs
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // New custom event
  socket.on('customEvent', (data) => {
    console.log('Received custom event:', data);
    // Process the event
    socket.emit('customResponse', { result: 'processed' });
  });
});
```

#### Frontend Socket Integration
```javascript
// client/src/hooks/useSocket.js
import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export const useSocket = (eventHandlers) => {
  const socketRef = useRef();

  useEffect(() => {
    socketRef.current = io('http://localhost:5000');

    // Register event handlers
    Object.entries(eventHandlers).forEach(([event, handler]) => {
      socketRef.current.on(event, handler);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [eventHandlers]);

  return socketRef.current;
};
```

## Database Development

### Adding New Models

#### Model Creation
```javascript
// server/models/Category.js
import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  color: {
    type: String,
    default: '#007bff'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

export default mongoose.model('Category', categorySchema);
```

#### Migration Script
```javascript
// server/migrations/add_categories.js
import mongoose from 'mongoose';
import Category from '../models/Category.js';

export const up = async () => {
  // Add default categories
  await Category.create([
    { name: 'Work', color: '#ff6b6b' },
    { name: 'Personal', color: '#4ecdc4' },
    { name: 'Shopping', color: '#45b7d1' }
  ]);
};

export const down = async () => {
  // Remove categories
  await Category.deleteMany({});
};
```

### Database Queries

#### Complex Queries
```javascript
// Find todos with statistics
const todoStats = await Todo.aggregate([
  {
    $match: {
      createdAt: {
        $gte: new Date('2023-01-01'),
        $lt: new Date('2024-01-01')
      }
    }
  },
  {
    $group: {
      _id: {
        month: { $month: '$createdAt' },
        year: { $year: '$createdAt' }
      },
      count: { $sum: 1 },
      completed: {
        $sum: { $cond: ['$completed', 1, 0] }
      }
    }
  }
]);
```

#### Optimized Queries
```javascript
// Use projection to select only needed fields
const todos = await Todo.find(
  { completed: false },
  'id text priority createdAt'
).sort({ priority: -1, createdAt: -1 });

// Use lean queries for read-only operations
const todoCount = await Todo.find().lean().countDocuments();
```

## Performance Optimization

### Frontend Performance

#### Code Splitting
```javascript
// client/src/App.js
import { lazy, Suspense } from 'react';

const KanbanBoard = lazy(() => import('./components/KanbanBoard'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <KanbanBoard />
    </Suspense>
  );
}
```

#### Memoization
```javascript
// client/src/components/TodoList.jsx
import { memo, useMemo } from 'react';

const TodoList = memo(({ todos, filter }) => {
  const filteredTodos = useMemo(() => {
    return todos.filter(todo => {
      if (filter === 'active') return !todo.completed;
      if (filter === 'completed') return todo.completed;
      return true;
    });
  }, [todos, filter]);

  return (
    <ul>
      {filteredTodos.map(todo => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
});
```

### Backend Performance

#### Caching
```javascript
// server/middleware/cache.js
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 600 }); // 10 minutes

export const cacheMiddleware = (req, res, next) => {
  const key = req.originalUrl;
  const cachedResponse = cache.get(key);

  if (cachedResponse) {
    res.json(cachedResponse);
    return;
  }

  res.sendResponse = res.json;
  res.json = (body) => {
    cache.set(key, body);
    res.sendResponse(body);
  };

  next();
};
```

#### Database Indexing
```javascript
// Add indexes for better performance
await Todo.collection.createIndex({ status: 1, priority: 1 });
await Todo.collection.createIndex({ createdAt: -1 });
await Todo.collection.createIndex({ completed: 1, updatedAt: -1 });
```

## Security Development

### Input Validation
```javascript
// server/middleware/validation.js
import Joi from 'joi';

const todoSchema = Joi.object({
  text: Joi.string().min(1).max(500).required(),
  priority: Joi.string().valid('low', 'medium', 'high').required(),
  completed: Joi.boolean().optional(),
  status: Joi.string().valid('todo', 'in-progress', 'completed').optional()
});

export const validateTodo = (req, res, next) => {
  const { error } = todoSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  next();
};
```

### Authentication Middleware
```javascript
// server/middleware/auth.js
import jwt from 'jsonwebtoken';

export const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied' });
  }

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid token' });
  }
};
```

## Error Handling

### Global Error Handler
```javascript
// server/middleware/errorHandler.js
export const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID format' });
  }

  res.status(500).json({ error: 'Something went wrong!' });
};
```

### Frontend Error Boundaries
```javascript
// client/src/components/ErrorBoundary.jsx
import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong.</h1>;
    }

    return this.props.children;
  }
}
```

## Contributing Guidelines

### Code Review Checklist
- [ ] Code follows project style guidelines
- [ ] Tests are included for new functionality
- [ ] Documentation is updated
- [ ] No linting errors
- [ ] Performance considerations addressed
- [ ] Security implications considered

### Pull Request Process
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Update documentation
6. Submit pull request with description

### Issue Reporting
```markdown
## Bug Report

### Description
[Clear description of the bug]

### Steps to Reproduce
1. Step one
2. Step two
3. Step three

### Expected Behavior
[What should happen]

### Actual Behavior
[What actually happens]

### Environment
- OS: [Windows/Mac/Linux]
- Browser: [Chrome/Firefox/Safari]
- Node.js version: [18.x]
- React version: [18.x]

### Additional Context
[Any additional information]
```

## Additional Resources

### Documentation
- [React Documentation](https://reactjs.org/docs)
- [Node.js Documentation](https://nodejs.org/docs)
- [MongoDB Documentation](https://docs.mongodb.com)
- [Socket.IO Documentation](https://socket.io/docs)

### Tools
- [ESLint](https://eslint.org/) - JavaScript linting
- [Prettier](https://prettier.io/) - Code formatting
- [Jest](https://jestjs.io/) - Testing framework
- [Supertest](https://github.com/visionmedia/supertest) - API testing

### Communities
- [React Reddit](https://www.reddit.com/r/reactjs/)
- [Node.js Reddit](https://www.reddit.com/r/node/)
- [MongoDB Community](https://community.mongodb.com/)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/reactjs)

---

**For additional help, please refer to the troubleshooting section or contact the development team.**
