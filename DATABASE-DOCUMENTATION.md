# 🗄️ Database Documentation

## Overview

This document provides detailed information about the database schema, models, and data relationships used in the Todo Application.

## Database Technology

- **Database**: MongoDB
- **ODM**: Mongoose (Node.js object modeling tool)
- **Connection**: MongoDB driver with connection pooling

## Connection Configuration

### Development
```javascript
MONGODB_URI=mongodb://localhost:27017/todoapp
```

### Production
```javascript
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/todoapp
```

## Database Models

### Todo Model

#### Description
Represents individual todo items with all their properties and metadata.

#### File Location
`server/Todo.js`

#### Schema Definition
```javascript
const todoSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  text: {
    type: String,
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    default: 'todo'
  },
  priority: {
    type: String,
    default: 'medium',
    enum: ['low', 'medium', 'high']
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  // Reminder fields for mobile notifications
  reminderEnabled: {
    type: Boolean,
    default: false
  },
  reminderTime: {
    type: Date,
    default: null
  },
  notificationPreferences: {
    pushNotifications: {
      type: Boolean,
      default: true
    },
    reminderMinutes: {
      type: Number,
      default: 15, // minutes before due time
      enum: [5, 15, 30, 60, 120, 1440] // 5min, 15min, 30min, 1hr, 2hr, 1day
    }
  }
}, {
  timestamps: true
});
```

#### Field Descriptions

##### Core Fields
- `id` (Number, Required, Unique): Unique identifier for the todo
- `text` (String, Required): The main content/description of the todo
- `completed` (Boolean, Default: false): Completion status
- `status` (String, Default: 'todo'): Current status in workflow
- `priority` (String, Default: 'medium'): Priority level

##### Temporal Fields
- `createdAt` (Date, Default: Date.now): When the todo was created
- `updatedAt` (Date, Auto): When the todo was last modified (Mongoose timestamp)

##### Reminder Fields
- `reminderEnabled` (Boolean, Default: false): Whether reminders are enabled
- `reminderTime` (Date, Default: null): When the reminder should trigger

##### Notification Preferences
- `notificationPreferences.pushNotifications` (Boolean, Default: true): Enable push notifications
- `notificationPreferences.reminderMinutes` (Number, Default: 15): Minutes before reminder

#### Indexes
```javascript
// Default index on _id (MongoDB ObjectId)
// Consider adding compound indexes for common queries:
// todoSchema.index({ status: 1, priority: 1 });
// todoSchema.index({ completed: 1, createdAt: -1 });
```

#### Methods

##### Instance Methods
```javascript
// Check if todo is overdue
todo.isOverdue = function() {
  return this.reminderTime && this.reminderTime < new Date();
};

// Get days since creation
todo.daysSinceCreation = function() {
  const diffTime = Math.abs(new Date() - this.createdAt);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};
```

##### Static Methods
```javascript
// Find todos by priority
Todo.findByPriority = function(priority) {
  return this.find({ priority: priority });
};

// Find completed todos
Todo.findCompleted = function() {
  return this.find({ completed: true });
};
```

### NotificationPreferences Model

#### Description
Stores user notification preferences and settings.

#### File Location
`server/NotificationPreferences.js`

#### Schema Definition
```javascript
const notificationPreferencesSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
    default: 'default-user' // For single-user applications
  },
  pushNotifications: {
    type: Boolean,
    default: true
  },
  reminderMinutes: {
    type: Number,
    default: 15,
    enum: [5, 15, 30, 60, 120, 1440] // 5min, 15min, 30min, 1hr, 2hr, 1day
  },
  quietHours: {
    enabled: {
      type: Boolean,
      default: false
    },
    start: {
      type: String,
      default: '22:00' // 10 PM
    },
    end: {
      type: String,
      default: '08:00' // 8 AM
    }
  },
  soundEnabled: {
    type: Boolean,
    default: true
  },
  vibrationEnabled: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});
```

#### Field Descriptions

##### User Identification
- `userId` (String, Required, Unique): Unique identifier for the user

##### Notification Settings
- `pushNotifications` (Boolean, Default: true): Enable/disable push notifications
- `reminderMinutes` (Number, Default: 15): Default reminder time before events

##### Quiet Hours Configuration
- `quietHours.enabled` (Boolean, Default: false): Enable quiet hours
- `quietHours.start` (String, Default: '22:00'): Quiet hours start time (HH:MM)
- `quietHours.end` (String, Default: '08:00'): Quiet hours end time (HH:MM)

##### Device Settings
- `soundEnabled` (Boolean, Default: true): Enable notification sounds
- `vibrationEnabled` (Boolean, Default: true): Enable vibration

#### Indexes
```javascript
// Index on userId for fast lookups
notificationPreferencesSchema.index({ userId: 1 });
```

## Data Relationships

### One-to-Many
- **User → Todos**: One user can have many todos
- **User → NotificationPreferences**: One user has one set of notification preferences

### Embedded vs Referenced
- **Notification Preferences**: Embedded in Todo model for quick access
- **User Preferences**: Separate collection for complex notification settings

## Database Operations

### CRUD Operations

#### Create Todo
```javascript
const newTodo = new Todo({
  id: Date.now(),
  text: "Complete project documentation",
  priority: "high",
  reminderEnabled: true,
  reminderTime: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
});

await newTodo.save();
```

#### Read Todos
```javascript
// Find all todos
const todos = await Todo.find().sort({ createdAt: -1 });

// Find todos by status
const activeTodos = await Todo.find({ status: 'in-progress' });

// Find todos by priority
const highPriorityTodos = await Todo.find({ priority: 'high' });
```

#### Update Todo
```javascript
// Update single todo
await Todo.findOneAndUpdate(
  { id: todoId },
  { completed: true, status: 'completed' },
  { new: true }
);

// Bulk update todos
await Todo.updateMany(
  { priority: 'low' },
  { $set: { priority: 'medium' } }
);
```

#### Delete Todo
```javascript
// Delete single todo
await Todo.findOneAndDelete({ id: todoId });

// Delete completed todos
await Todo.deleteMany({ completed: true });
```

### Aggregation Operations

#### Todo Statistics
```javascript
const stats = await Todo.aggregate([
  {
    $group: {
      _id: null,
      total: { $sum: 1 },
      completed: {
        $sum: { $cond: [{ $eq: ['$completed', true] }, 1, 0] }
      },
      byPriority: {
        $push: '$priority'
      }
    }
  }
]);
```

#### Priority Distribution
```javascript
const priorityStats = await Todo.aggregate([
  {
    $group: {
      _id: '$priority',
      count: { $sum: 1 }
    }
  }
]);
```

## Database Optimization

### Indexes Strategy

#### Current Indexes
- `_id` (default MongoDB index)
- `userId` on NotificationPreferences (explicit)

#### Recommended Indexes
```javascript
// Compound index for common queries
todoSchema.index({ status: 1, priority: 1 });

// Index for date-based queries
todoSchema.index({ createdAt: -1 });

// Index for reminder queries
todoSchema.index({ reminderTime: 1, reminderEnabled: 1 });
```

### Query Optimization

#### Efficient Queries
```javascript
// Use projection to select only needed fields
const todos = await Todo.find({}, 'id text completed priority');

// Use lean() for read-only operations
const todoCount = await Todo.find().lean().countDocuments();
```

#### Pagination
```javascript
const pageSize = 20;
const page = 1;

const todos = await Todo.find()
  .sort({ createdAt: -1 })
  .limit(pageSize)
  .skip((page - 1) * pageSize);
```

## Data Validation

### Schema-Level Validation
- Required fields validation
- Enum validation for priority and reminder minutes
- Type validation for all fields

### Application-Level Validation
```javascript
// Custom validation function
const validateTodoData = (data) => {
  const errors = [];

  if (!data.text || data.text.trim().length === 0) {
    errors.push('Todo text is required');
  }

  if (data.text && data.text.length > 500) {
    errors.push('Todo text cannot exceed 500 characters');
  }

  if (data.reminderTime && data.reminderTime < new Date()) {
    errors.push('Reminder time cannot be in the past');
  }

  return errors;
};
```

## Backup and Recovery

### MongoDB Backup
```bash
# Create backup
mongodump --db todoapp --out backup/

# Restore backup
mongorestore --db todoapp backup/todoapp
```

### Automated Backups
Consider implementing automated backup solutions:
- MongoDB Atlas automated backups
- Custom backup scripts with cron jobs
- Database replication for high availability

## Monitoring and Analytics

### Database Metrics
- Collection sizes and growth rates
- Query performance statistics
- Index usage statistics
- Connection pool metrics

### Application Metrics
- CRUD operation counts
- Query response times
- Error rates by operation type

## Security Considerations

### Data Protection
- Input sanitization before database operations
- Parameterized queries to prevent injection
- Data validation at schema and application levels

### Access Control
- Database user roles and permissions
- Network access restrictions
- Encrypted connections (SSL/TLS)

## Performance Benchmarks

### Query Performance
- Simple find operations: < 10ms
- Complex aggregations: < 50ms
- Bulk operations: < 100ms for 1000 records

### Connection Management
- Connection pool size: 10-50 connections
- Connection timeout: 30 seconds
- Max idle time: 30 minutes

## Troubleshooting

### Common Issues

#### Slow Queries
1. Check query execution plan with `.explain()`
2. Verify indexes are being used
3. Consider adding compound indexes

#### Connection Issues
1. Verify MongoDB server is running
2. Check network connectivity
3. Validate connection string format

#### Data Inconsistency
1. Check for duplicate IDs
2. Verify data validation rules
3. Review transaction logs

### Debug Mode
Enable MongoDB debug logging:
```javascript
mongoose.set('debug', true);
```

## Migration Strategy

### Schema Changes
1. Create new schema version
2. Implement data migration scripts
3. Update application code
4. Deploy changes in sequence

### Version Control
- Track schema changes in migrations folder
- Use semantic versioning for schema versions
- Document all breaking changes

## Best Practices

### Database Design
1. **Normalization**: Keep data normalized but consider read performance
2. **Indexing**: Index frequently queried fields
3. **Validation**: Implement validation at multiple levels
4. **Documentation**: Document all schemas and relationships

### Performance
1. **Query Optimization**: Use efficient queries and aggregations
2. **Connection Pooling**: Configure appropriate pool sizes
3. **Monitoring**: Track performance metrics regularly
4. **Caching**: Implement caching for frequently accessed data

### Maintenance
1. **Regular Backups**: Implement automated backup procedures
2. **Index Maintenance**: Monitor and optimize indexes regularly
3. **Data Archival**: Archive old data to improve performance
4. **Security Updates**: Keep database software updated
