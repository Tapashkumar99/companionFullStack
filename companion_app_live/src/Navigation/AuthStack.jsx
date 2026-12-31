import React, {useEffect} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Routes} from './Routes';
import LoginScreen from '../screens/auth/LoginScreen';
import TermsAndConditionsScreen from '../screens/app/termsAndConditionPage';
import PrivacyPolicyScreen from '../screens/app/privacyPolicyScreen';
import SafeScreen from '../components/SafeScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LanguageSelectionScreen from '../screens/app/LanguageSelectionScreen';
import {navigate} from '../services/NavigationService';
import {useDispatch} from 'react-redux';
import {setLanguage} from '../../redux/Reducers/languageSlice';

const AuthStack = () => {
  const Stack = createNativeStackNavigator();
  const dispatch = useDispatch();

  useEffect(() => {
    const checkLanguage = async () => {
      const existingLanguage = await AsyncStorage.getItem('language');
      if (existingLanguage) dispatch(setLanguage(existingLanguage));
      if (!existingLanguage) {
        navigate(Routes.LanguageSelection);
      }
    };

    checkLanguage();
  }, []);

  return (
    <Stack.Navigator
      initialRouteName={Routes.Login}
      screenOptions={{header: () => null, headerShown: false}}>
      <Stack.Screen name={Routes.Login}>
        {props => (
          <SafeScreen>
            <LoginScreen {...props} />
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
      <Stack.Screen name={Routes.LanguageSelection}>
        {props => (
          <SafeScreen>
            <LanguageSelectionScreen {...props} />
          </SafeScreen>
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

export default AuthStack;
