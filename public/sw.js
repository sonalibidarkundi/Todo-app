self.addEventListener('push', function(event) {
  console.log('Push message received:', event);

  if (event.data) {
    try {
      const data = event.data.json();
      console.log('Push data:', data);

      const options = {
        body: data.body,
        icon: data.icon || '/icon-192x192.png',
        badge: data.badge || '/badge-72x72.png',
        data: data.data,
        actions: data.actions || [],
        requireInteraction: true,
        tag: data.data?.todoId || 'todo-reminder'
      };

      event.waitUntil(
        self.registration.showNotification(data.title, options)
      );
    } catch (error) {
      console.error('Error processing push event:', error);

      // Fallback notification
      event.waitUntil(
        self.registration.showNotification('Todo Reminder', {
          body: 'You have a pending todo item',
          icon: '/icon-192x192.png',
          badge: '/badge-72x72.png'
        })
      );
    }
  } else {
    console.log('Push event but no data');
  }
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();

  if (event.action === 'view') {
    // Handle view action
    event.waitUntil(
      clients.openWindow('/')
    );
  } else if (event.action === 'complete') {
    // Handle complete action
    event.waitUntil(
      clients.openWindow('/')
    );
  } else {
    // Handle default click
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Handle background sync (optional)
self.addEventListener('sync', function(event) {
  if (event.tag === 'background-sync') {
    event.waitUntil(
      // Perform background tasks
      console.log('Background sync triggered')
    );
  }
});

// Handle message from main thread
self.addEventListener('message', function(event) {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
