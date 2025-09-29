# 📡 API Documentation

## Overview

The Todo Application API provides REST endpoints for todo management and push notifications, along with real-time Socket.IO events for collaborative features.

## Base URL

- Development: `http://localhost:5000`
- Production: Configure according to your deployment

## Authentication

Currently, the API uses a simple user-based system with a default user ID. For production, implement proper authentication (JWT, OAuth, etc.).

## REST API Endpoints

### Health Check

#### GET /
Check if the server is running.

**Response:**
```json
{
  "message": "Todo API Server - Todo application backend"
}
```

### Legacy Endpoint

#### POST /neeli
Legacy endpoint for user registration (MongoDB version).

**Request Body:**
```json
{
  "fname": "string",
  "lname": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "message": "Endpoint available - MongoDB version"
}
```

### Push Notifications

#### POST /api/subscribe
Subscribe a user to push notifications.

**Request Body:**
```json
{
  "userId": "string (optional, defaults to 'default-user')",
  "subscription": {
    "endpoint": "string",
    "keys": {
      "p256dh": "string",
      "auth": "string"
    }
  }
}
```

**Response:**
```json
{
  "message": "Subscription stored successfully"
}
```

#### POST /api/unsubscribe
Unsubscribe a user from push notifications.

**Request Body:**
```json
{
  "userId": "string (optional, defaults to 'default-user')"
}
```

**Response:**
```json
{
  "message": "Subscription removed successfully"
}
```

#### GET /api/notification-preferences/:userId?
Get notification preferences for a user.

**Parameters:**
- `userId` (optional) - User ID, defaults to 'default-user'

**Response:**
```json
{
  "userId": "default-user",
  "pushNotifications": true,
  "reminderMinutes": 15,
  "quietHours": {
    "enabled": false,
    "start": "22:00",
    "end": "08:00"
  },
  "soundEnabled": true,
  "vibrationEnabled": true
}
```

#### PUT /api/notification-preferences/:userId?
Update notification preferences for a user.

**Parameters:**
- `userId` (optional) - User ID, defaults to 'default-user'

**Request Body:**
```json
{
  "pushNotifications": true,
  "reminderMinutes": 15,
  "quietHours": {
    "enabled": false,
    "start": "22:00",
    "end": "08:00"
  },
  "soundEnabled": true,
  "vibrationEnabled": true
}
```

**Response:**
```json
{
  "userId": "default-user",
  "pushNotifications": true,
  "reminderMinutes": 15,
  "quietHours": {
    "enabled": false,
    "start": "22:00",
    "end": "08:00"
  },
  "soundEnabled": true,
  "vibrationEnabled": true
}
```

#### POST /api/test-notification
Send a test push notification.

**Request Body:**
```json
{
  "userId": "string (optional, defaults to 'default-user')",
  "title": "string (optional, defaults to 'Test Notification')",
  "body": "string (optional, defaults to 'This is a test notification from your Todo app!')"
}
```

**Response:**
```json
{
  "message": "Test notification sent successfully"
}
```

#### GET /api/vapid-public-key
Get the VAPID public key for frontend subscription.

**Response:**
```json
{
  "publicKey": "BLp2p-ZGSpFOyIquWs44AxjziCZePxE2Vu2uqVx78J31_CXSmZiKmFDPSY9TNOybw2RgV201PS-B_o27WQdznQU"
}
```

## Socket.IO Events

### Connection Events

#### Client → Server

##### connection
Emitted when a client connects to the server.

**Data:** None

##### disconnect
Emitted when a client disconnects from the server.

**Data:** None

### Todo Management Events

#### Client → Server

##### addTodo
Add a new todo item.

**Data:**
```json
{
  "id": "number",
  "text": "string",
  "completed": "boolean",
  "status": "string",
  "priority": "string",
  "createdAt": "string",
  "reminderEnabled": "boolean",
  "reminderTime": "string",
  "notificationPreferences": "object"
}
```

##### toggleTodo
Toggle the completion status of a todo.

**Data:**
```json
{
  "id": "number"
}
```

##### updateStatus
Update the status of a todo (for Kanban board).

**Data:**
```json
{
  "id": "number",
  "status": "string"
}
```

##### deleteTodo
Delete a todo item.

**Data:**
```json
{
  "id": "number"
}
```

#### Server → Client

##### loadTodos
Send initial todos to a newly connected client.

**Data:**
```json
[
  {
    "id": "number",
    "text": "string",
    "completed": "boolean",
    "status": "string",
    "priority": "string",
    "createdAt": "string",
    "reminderEnabled": "boolean",
    "reminderTime": "string",
    "notificationPreferences": "object"
  }
]
```

##### todoAdded
Notify all clients when a new todo is added.

**Data:**
```json
{
  "id": "number",
  "text": "string",
  "completed": "boolean",
  "status": "string",
  "priority": "string",
  "createdAt": "string",
  "reminderEnabled": "boolean",
  "reminderTime": "string",
  "notificationPreferences": "object"
}
```

##### todoUpdated
Notify all clients when a todo is updated.

**Data:**
```json
{
  "id": "number",
  "text": "string",
  "completed": "boolean",
  "status": "string",
  "priority": "string",
  "createdAt": "string",
  "reminderEnabled": "boolean",
  "reminderTime": "string",
  "notificationPreferences": "object"
}
```

##### todoDeleted
Notify all clients when a todo is deleted.

**Data:**
```json
{
  "id": "number"
}
```

## Error Handling

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `500` - Internal Server Error

### Error Response Format

```json
{
  "error": "Error message describing what went wrong"
}
```

## Rate Limiting

Currently, no rate limiting is implemented. Consider adding rate limiting for production deployments to prevent abuse.

## CORS Configuration

The API allows requests from:
- `http://localhost:3000`
- `http://localhost:3001`
- `http://localhost:3002`
- `http://localhost:3003`

For production, update the CORS configuration to match your frontend domain.

## WebSocket Configuration

Socket.IO is configured with:
- CORS enabled for frontend origins
- JSON message format
- Automatic reconnection enabled on client side

## Testing the API

### Using cURL

#### Test Health Check
```bash
curl http://localhost:5000/
```

#### Test Todo Addition (via Socket.IO)
```bash
# Connect to Socket.IO and emit addTodo event
# This requires a Socket.IO client
```

#### Test Push Notification Subscription
```bash
curl -X POST http://localhost:5000/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user",
    "subscription": {
      "endpoint": "https://example.com/push",
      "keys": {
        "p256dh": "test-key",
        "auth": "test-auth"
      }
    }
  }'
```

### Using Postman

1. Import the API endpoints
2. Set the base URL to `http://localhost:5000`
3. Use the request examples above for testing

## Security Considerations

1. **HTTPS Required**: Push notifications require HTTPS in production
2. **Input Validation**: Always validate input data
3. **Rate Limiting**: Implement rate limiting for production
4. **Authentication**: Add proper authentication for multi-user scenarios
5. **VAPID Keys**: Keep VAPID private keys secure and never expose them

## Performance Tips

1. **Database Indexing**: Add indexes on frequently queried fields
2. **Connection Pooling**: Configure MongoDB connection pooling
3. **Caching**: Consider adding Redis for caching frequently accessed data
4. **Monitoring**: Add logging and monitoring for API performance
