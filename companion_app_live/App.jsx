import React, {useEffect, useState} from 'react';
import AuthStack from './src/Navigation/AuthStack';
import AppStack from './src/Navigation/AppStack';
import {useDispatch, useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {setToken, setUserInfo} from './redux/Reducers/UserSlice';
import {useNetInfo} from '@react-native-community/netinfo';
import {setIsInternet} from './redux/Reducers/AnimationSlice';
import NoInternet from './src/components/NoInternet';
import {NotificationService} from './src/helper/PushNotification';
import InitialScreen from './src/screens/app/InitialScreen';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import Profile_API from './src/services/ProfileService';
import {
  getPathFromState,
  getStateFromPath,
  NavigationContainer,
} from '@react-navigation/native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {navigationRef} from './src/services/NavigationService';
import VersionCheck from 'react-native-version-check';
import {Linking} from 'react-native';
import {I18nextProvider} from 'react-i18next';
import i18n from './src/helper/i18n';
import {loadTranslations} from './src/helper/translateText';
import {setLanguage} from './redux/Reducers/languageSlice';

export const linking = {
  prefixes: ['companion://'],
  config: {
    screens: {
      NewsScreen: 'news',
      NewsDetails: {path: 'news/:newsId/:routeFrom', exact: true},
      ProfileScreen: 'profile',
    },
  },
  getStateFromPath: (path, options) => {
    // Return a state object here
    // You can also reuse the default logic by importing `getStateFromPath` from `@react-navigation/native`
    return getStateFromPath(path, options);
  },
  getPathFromState: (state, config) => {
    // Return a path string here
    // You can also reuse the default logic by importing `getPathFromState` from `@react-navigation/native`
    return getPathFromState(state, config);
  },
};

export const App = () => {
  const [isAuthenticate, setIsAuthenticate] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const news = useSelector(state => state.news);
  const {noInternet} = useSelector(state => state.animation);
  const {isConnected} = useNetInfo();

  const dispatch = useDispatch();
  const {token, userInfo} = useSelector(state => state.user);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId:
        '607516425473-bd8mmar5mevf5f1ndjrvtkru7h2rdck1.apps.googleusercontent.com',
      iosClientId:
        '607516425473-kbnspfvthh1ccufbsac7m9l3009ms27f.apps.googleusercontent.com',
    });
  }, []);

  useEffect(() => {
    VersionCheck.getCountry().then(country => console.log(country));

    VersionCheck.needUpdate().then(async res => {
      console.log(res.isNeeded); // true
      if (res.isNeeded) {
        Linking.openURL(res.storeUrl); // open store if update is needed.
      }
    });

    const initializeLanguage = async () => {
      const existingLanguage = await AsyncStorage.getItem('language');
      if (existingLanguage) {
        await loadTranslations(existingLanguage);
        dispatch(setLanguage(existingLanguage));
      }
    };

    initializeLanguage();
  }, []);

  // Handle Internet Connection State
  useEffect(() => {
    if (isConnected !== null) {
      dispatch(setIsInternet(!isConnected));
    }
  }, [isConnected]);

  // Initial Token and User Setup
  useEffect(() => {
    const initializeApp = async () => {
      const token = await tokenSet();
      const user = await userSet();

      setTimeout(() => {
        setIsLoading(false);
      }, 1000);

      if (token && token.length > 0 && Object.keys(user).length > 0) {
        try {
          const res = await Profile_API.getUserProfile(user._id, token);
          if (res.status === 200) {
            dispatch(setToken(res.data.token));
            dispatch(setUserInfo(res.data));
            await AsyncStorage.setItem('user-token', res.data.token);
            await AsyncStorage.setItem('user-detail', JSON.stringify(res.data));
          }
        } catch (error) {
          console.log(error);
          setIsAuthenticate(false);
        }
      }
    };
    initializeApp();
  }, []);

  useEffect(() => {
    if (token && token.length > 0) {
      setIsAuthenticate(true);
    } else {
      setIsAuthenticate(false);
    }
  }, [token]);

  // Functions to Handle Token and User Info Storage
  const tokenSet = async () => {
    const userToken = await AsyncStorage.getItem('user-token');
    if (userToken) {
      dispatch(setToken(userToken));
      return userToken;
    }
    return '';
  };

  const userSet = async () => {
    const userDetail = await AsyncStorage.getItem('user-detail');

    if (userDetail && Object.keys(userDetail).length > 0) {
      dispatch(setUserInfo(JSON.parse(userDetail)));
      return JSON.parse(userDetail);
    }
    return {};
  };

  // console.log(isAuthenticate);

  // Notifications Setup
  useEffect(() => {
    // Call NotificationService to set up all notification listeners
    const notificationListeners = async () => {
      const unsubscribe = await NotificationService(); // Call your notification service here
      return unsubscribe;
    };

    // Run notificationListeners when component mounts
    notificationListeners();

    // Cleanup notification listeners when component unmounts
    return () => {
      notificationListeners();
    };
  }, []);

  if (noInternet) {
    return <NoInternet />;
  }

  if (isLoading) {
    return <InitialScreen />;
  }

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <I18nextProvider i18n={i18n}>
        <NavigationContainer ref={navigationRef} linking={linking}>
          {isAuthenticate ? <AppStack /> : <AuthStack />}
        </NavigationContainer>
      </I18nextProvider>
    </GestureHandlerRootView>
  );
};
