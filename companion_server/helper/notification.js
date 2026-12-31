function sendNotificationToUser(io, onlineUsers, userId, notificationData, redis) {
    const queueName = `notification_queue_${userId}`;

    // Check if the user is online
    if (onlineUsers[userId]) {
        const socket = io.sockets.sockets.get(onlineUsers[userId]);
        if (socket) {
            socket.emit('newNotification', notificationData) // Real-time notification
        }
    } else {
        redis.lpush(queueName, JSON.stringify(notificationData)); // Store in Redis queue if offline
    }
}

module.exports = sendNotificationToUser