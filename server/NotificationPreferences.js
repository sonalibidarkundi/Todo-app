import mongoose from "mongoose";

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

const NotificationPreferences = mongoose.model("NotificationPreferences", notificationPreferencesSchema);

export default NotificationPreferences;
