import mongoose from "mongoose";

const todoSchema = new mongoose.Schema({
  id: {
    type: Number,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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

const Todo = mongoose.model("Todo", todoSchema);

export default Todo;
