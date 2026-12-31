import { SOCKET_API } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import io from 'socket.io-client';

let socket;

export const initializeSocket = () => {
    socket = io('https://companion.com.co', {
        path: '/wsapp/',
    });
    // socket = io('https://companion99.onrender.com', {
    //     path: '/wsapp/',
    // });
    // https://companion99.onrender.com
    // socket = io('http://192.168.147.20:5000')

    return socket;
};

export const getSocketInstance = () => {
    return socket;
};


export const notification = (socket, dispatch) => {
    try {
        socket.on('newNotification', async (data) => {
            if (data) {
                const oldNotification = await AsyncStorage.getItem('newNotification');
                const oldNotificationCount = await AsyncStorage.getItem('notificationCount');
                if (oldNotification && oldNotification.length > 0) {
                    await AsyncStorage.setItem('newNotification', JSON.stringify([data, ...JSON.parse(oldNotification)]))

                } else {
                    await AsyncStorage.setItem('newNotification', JSON.stringify([data]))

                }
                if (oldNotificationCount) {
                    let count = parseInt(oldNotificationCount);
                    count += 1
                    await AsyncStorage.setItem('notificationCount', JSON.stringify(count))
                } else {
                    await AsyncStorage.setItem('notificationCount', '1')
                }

            }
        })
    } catch (error) {
        console.log(error)
    }
}