const admin = require('firebase-admin');

// Load your service account key
const serviceAccount = require('../configs/companion-849a7-firebase-adminsdk-9q0i8-490c8a948b.json');

// Initialize Firebase Admin SDK
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: `https://companion-849a7.firebaseio.com/`
});

exports.sendFCMMessage = async (fcmToken, notification, res) => {
    if (!Array.isArray(fcmToken) || fcmToken.length === 0) {
        console.log('Error: tokens must be a non-empty array');
        return;
    }

    Object.keys(notification).forEach(ele => {
        if (notification[ele] === null) {
            delete notification[ele];
        } else if (typeof notification[ele] === 'object') {
            // Recursively convert object to string if needed
            notification[ele] = JSON.stringify(notification[ele]);
        }
    });

    const message = {
        tokens: fcmToken, // The device's FCM token
        notification: {
            title: notification.title, // Notification title
            body: notification.body,   // Notification body
            image: notification.imageUrl
        },
        data: notification,      // Optional custom data
    };

    try {
        const response = await admin.messaging().sendEachForMulticast(message);
        if (response.failureCount > 0) {
            const failedTokens = response.responses
                .filter(res => !res.success)
                .map((res, idx) => fcmToken[idx]);

            return res.status(200).json({ message: `Failed tokens: ${failedTokens}` })
        }
        return res.status(200).json({ message: `Successfully sended notification to all students` })
    } catch (error) {
        console.log('Error sending message:', error);
        return res.status(404).json({ message: `Something went wrong` })
    }
};