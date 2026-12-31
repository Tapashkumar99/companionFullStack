import React, {useEffect} from 'react';
import {Routes} from './Routes';
import {useDispatch, useSelector} from 'react-redux';
import {PermissionsAndroid, Platform, StyleSheet, Linking} from 'react-native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import MainLayout from '../components/MainLayout';
import {requestUserPermission} from '../helper/PushNotification';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Profile_API from '../services/ProfileService';
import {setToken, setUserInfo} from '../../redux/Reducers/UserSlice';
import NewsScreen from '../screens/app/NewsScreen';
import BookmarkedNews from '../screens/app/BookmarkedNews';
import ProfileScreen from '../screens/updates/ProfileScreen';
import NotificationScreen from '../screens/app/NotificationScreen';
import NewsDetailsScreen from '../screens/app/NewsDetailsScreen';
import CompleteProfile from '../screens/app/CompleteProfile';
import TermsAndConditionsScreen from '../screens/app/termsAndConditionPage';
import PrivacyPolicyScreen from '../screens/app/privacyPolicyScreen';
import EditProfileScreen from '../screens/app/EditProfileScreen';
import BottomTabs from './BottomTabs';
import messaging from '@react-native-firebase/messaging';
import {navigate} from '../services/NavigationService';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import SafeScreen from '../components/SafeScreen';
import dynamicLinks from '@react-native-firebase/dynamic-links';
import {getScreenAndParamsFromUrl} from '../helper/getScreenAndParamsFromUrl';

const AppStack = () => {
  const Stack = createNativeStackNavigator();
  const {userInfo, token} = useSelector(state => state.user);
  const dispatch = useDispatch();

  // FCM token exist and save
  useEffect(() => {
    const checkAndStoreFcmToken = async () => {
      if (Platform.OS === 'android') {
        await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
      }
      const fcmOldToken = await AsyncStorage.getItem('fcmToken');
      // console.log('old fcmToken', fcmOldToken);
      const fcmToken = await requestUserPermission();
      // console.log('new fcmToken', fcmOldToken);

      if (
        token.length > 0 &&
        (fcmToken != fcmOldToken || fcmToken != userInfo?.fcmToken)
      ) {
        if (fcmToken && userInfo && Object.keys(userInfo) && userInfo._id) {
          try {
            const res = await Profile_API.updateProfile(
              userInfo._id,
              {
                fcmToken: fcmToken,
              },
              token,
            );
            if (res.status === 200) {
              dispatch(setToken(res.data.token));
              dispatch(setUserInfo(res.data));
              await AsyncStorage.setItem('user-token', res.data.token);
              await AsyncStorage.setItem(
                'user-detail',
                JSON.stringify(res.data),
              );
            }
          } catch (error) {
            console.log(error);
          }
        }
      }
    };

    checkAndStoreFcmToken();
  }, []); // Include dependencies such as userInfo and userToken

  const getInitialRoute = () => {
    switch (userInfo?.loginType) {
      case 'Educator':
        if (userInfo?.profileCompleted === 2) return 'BottomTab';
        return Routes.CompleteProfile;
      case 'Parent':
        return 'BottomTab';
      case 'Student':
        if (userInfo?.profileCompleted === 2) return 'BottomTab';
        return Routes.CompleteProfile;
      default:
        break;
    }
  };

  // console.log(token);
  useEffect(() => {
    const initialMessage = async () => {
      // This will be called when the app is opened from a terminated state via a notification
      const initialMessage = await messaging().getInitialNotification();
      if (initialMessage) {
        // console.log('Notification caused app to open from terminated state:', initialMessage);
        // Handle the notification that opened the app from terminated state
        if (initialMessage?.data?.screen) {
          console.log(initialMessage?.data?.screen);

          if (
            initialMessage?.data?.id &&
            initialMessage?.data?.screen == 'NewsDetails'
          ) {
            console.log(initialMessage?.data?.id);
            return navigate(Routes.NewsDetails, {
              newsId: initialMessage?.data?.id,
              routeFrom: 'newsComp',
            });
          } else {
            navigate(initialMessage.data.screen);
          }
        }
      }
    };

    initialMessage();
  }, []);

  useEffect(() => {
    // Handle app opened from a dynamic link
    const handleDynamicLink = link => {
      if (link?.url) {
        // console.log('Dynamic Link URL:', link.url);
        // Navigate based on the link.url
        const {screenName, params} = getScreenAndParamsFromUrl(link.url);

        console.log(link?.url);

        if (screenName) {
          navigate(screenName, params);
        }
      }
    };

    // Subscribe to dynamic link listener
    const unsubscribe = dynamicLinks().onLink(handleDynamicLink);

    // Check if the app was opened with a dynamic link
    dynamicLinks().getInitialLink().then(handleDynamicLink);

    // Cleanup the listener on unmount
    return () => unsubscribe();
  }, []);

  const insets = useSafeAreaInsets();

  return (
    <Stack.Navigator
      initialRouteName={getInitialRoute()}
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name={'BottomTab'} component={BottomTabs} />
      <Stack.Screen name={Routes.CompleteProfile}>
        {props => (
          <SafeScreen>
            <CompleteProfile {...props} />
          </SafeScreen>
        )}
      </Stack.Screen>
      <Stack.Screen name={Routes.NewsDetails}>
        {props => (
          <SafeScreen>
            <NewsDetailsScreen {...props} />
          </SafeScreen>
        )}
      </Stack.Screen>
      <Stack.Screen name={Routes.TermsAndCondition}>
        {props => (
          <SafeScreen>
            <TermsAndConditionsScreen {...props} />
          </SafeScreen>
        )}
      </Stack.Screen>
      <Stack.Screen name={Routes.PrivacyPolicyScreen}>
        {props => (
          <SafeScreen>
            <PrivacyPolicyScreen {...props} />
          </SafeScreen>
        )}
      </Stack.Screen>
      <Stack.Screen name={Routes.EditProfileScreen}>
        {props => (
          <SafeScreen>
            <EditProfileScreen {...props} />
          </SafeScreen>
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  labelContainer: {
    justifyContent: 'flex-start', // Aligns text to the top
    alignItems: 'center',
  },
});

export default AppStack;
