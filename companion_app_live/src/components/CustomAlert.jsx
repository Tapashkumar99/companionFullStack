import React, { useEffect } from 'react';
import { Alert, Button, View } from 'react-native';

const CustomAlert = ({ title, message, buttons, duration, onDismiss, showAlert, setModalVisible }) => {
    useEffect(() => {
        if (duration) {
            const timer = setTimeout(() => {
                handleDismiss();
            }, duration);

            return () => clearTimeout(timer); // Cleanup the timer on unmount
        }
    }, [duration]);

    const handleDismiss = () => {
        if (showAlert) {
            setModalVisible()
        }
    };

    if (showAlert) {
        Alert.alert(
            title,
            message,
            buttons.map((button) => ({
                text: button.text,
                onPress: () => {
                    button.onPress();
                    handleDismiss();
                },
            })),
            { cancelable: true }
        );
    };


};

export default CustomAlert;