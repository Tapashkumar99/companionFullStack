import AsyncStorage from "@react-native-async-storage/async-storage";
import messaging from '@react-native-firebase/messaging'
import PushNotification from 'react-native-push-notification';
import { navigate } from "../services/NavigationService";
import { Routes } from "../Navigation/Routes";

export const requestUserPermission = async () => {
    const authStatus = await messaging().requestPermission();
    const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    if (enabled) {
        try {
            await messaging().setAutoInitEnabled(true)
            let fcmToken = await AsyncStorage.getItem('fcmToken');

            // If no token exists, generate a new one and store it
            if (!fcmToken) {
                fcmToken = await messaging().getToken();
                if (fcmToken) {
                    await AsyncStorage.setItem('fcmToken', fcmToken);
                    // Optionally, send this token to your server
                    // await sendTokenToServer(fcmToken);
                    console.log('Generated new FCM token:', fcmToken);
                }
            } else {
                console.log('Existing FCM token:', fcmToken);
            }

            // Handle token refresh (in case it changes)
            messaging().onTokenRefresh(async newToken => {
                console.log('FCM Token refreshed:', newToken);
                await AsyncStorage.setItem('fcmToken', newToken);
                fcmToken = newToken;
                // Optionally, update this new token on your server
                // await sendTokenToServer(newToken);
            });

            return fcmToken;
        } catch (error) {
            console.log(error);
            return false;
        }
    }
}

export const NotificationService = async () => {

    PushNotification.createChannel(
        {
            channelId: "news-updates", // Another unique ID
            channelName: "News Updates",
            channelDescription: "Notifications for news and updates",
            importance: 4,
            vibrate: true,
        },
        (created) => console.log(`Channel '${created}' created`)
    );
    // This will be called when a notification is received while the app is in the foreground
    const unsubscribeOnMessage = messaging().onMessage(async remoteMessage => {
        // console.log('Notification received in foreground:', remoteMessage);
        // Handle the foreground notification here, e.g., show an alert or update the UI
        PushNotification.localNotification({
            channelId: "news-updates",
            title: remoteMessage.notification?.title,
            message: remoteMessage.notification?.body,
        });

        if (remoteMessage?.data?.screen) {
            // console.log(remoteMessage?.data?.screen);
            // Navigate to specific screen
            if (remoteMessage?.data?.id && remoteMessage?.data?.screen == 'NewsDetails') {
                navigate(Routes.NewsDetails, { newsId: remoteMessage.data.id, routeFrom: 'newsComp' });
            } else {
                navigate(remoteMessage.data.screen);
            }

        }
    });

    // This will be called when a notification is opened from the background
    const unsubscribeOnNotificationOpenedApp = messaging().onNotificationOpenedApp(remoteMessage => {
        // console.log('Notification caused app to open from background state:', remoteMessage);
        // Handle the notification that opened the app from background
        if (remoteMessage?.data?.screen) {
            // Navigate to specific screen
            if (remoteMessage?.data?.id && remoteMessage?.data?.screen == 'NewsDetails') {
                console.log(remoteMessage?.data?.screen, remoteMessage?.data?.id);
                navigate(Routes.NewsDetails, { newsId: remoteMessage?.data?.id, routeFrom: 'newsComp' });
            } else {
                navigate(remoteMessage.data.screen);
            }
        }
    });

    

    // Cleanup the listeners when not needed
    return () => {
        unsubscribeOnMessage();
        unsubscribeOnNotificationOpenedApp();
    };
}