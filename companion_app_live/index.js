/**
 * @format
 */

import { AppRegistry, useColorScheme, TextInput, Platform } from 'react-native';
import { App } from './App';
import { name as appName } from './app.json';
import { Provider } from 'react-redux';
import { store } from './redux/Store';
import { BACKEND_API } from '@env';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from './src/components/Providers/ToastProvider';

if (BACKEND_API == undefined) {
    BACKEND_API = 'https://home.companion.com.co/public/';
}
TextInput.defaultProps = {
    style: { height: 40 }
}

let tempAppName = appName;

if (Platform.OS === 'ios') {
    tempAppName = 'companion_app';
}

const Root = () => {
    return (
        <SafeAreaProvider>
            <Provider store={store}>
                <ToastProvider>
                    <App />
                </ToastProvider>
            </Provider>
        </SafeAreaProvider>)
}

AppRegistry.registerComponent(tempAppName, () => Root);
