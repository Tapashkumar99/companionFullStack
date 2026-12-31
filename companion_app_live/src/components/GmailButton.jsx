import React, {useEffect, useState} from 'react';
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import logo from '../assets/google_logo.png';
import {Color, FontFamily} from '../GlobalStyles';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import {useDispatch} from 'react-redux';
import {setToken, setUserInfo} from '../../redux/Reducers/UserSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import USER_API from '../services/UserService';
import {navigate} from '../services/NavigationService';
import BodyText from './BodyText';
import {Routes} from '../Navigation/Routes';
import FastImage from 'react-native-fast-image';
import TranslatedText from './TranslatedText';

const GmailButton = ({loginType, isValid, demoLogin}) => {
  const demoUserInfo = {
    idToken:
      'eyJhbGciOiJSUzI1NiIsImtpZCI6ImQ5NzQwYTcwYjA5NzJkY2NmNzVmYTg4YmM1MjliZDE2YTMwNTczYmQiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20iLCJhenAiOiI2MDc1MTY0MjU0NzMta2Juc3BmdnRoaDFjY3VmYnNhYzdtOWwzMDA5bXMyN2YuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJhdWQiOiI2MDc1MTY0MjU0NzMtYmQ4bW1hcjVtZXZmNWYxbmRqcnZ0a3J1N2gycmRjazEuYXBwcy5nb29nbGV1c2VyY29udGVudC5jb20iLCJzdWIiOiIxMTc3MDg0OTYzOTMwNjkyMTczODYiLCJlbWFpbCI6ImJoYXJhdGt1bWF3YXQ4MDk5QGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJhdF9oYXNoIjoiZ0VUWVhTNG1QYXBlXzVtdFJfS1NlQSIsIm5vbmNlIjoiaVVXTVNDNk05aGEzeGtlLTZOUW9adDhGY2Zxb3Y4R0xmbDJIMEx6QkFaMCIsIm5hbWUiOiJCaGFyYXQga3VtYXdhdCIsInBpY3R1cmUiOiJodHRwczovL2xoMy5nb29nbGV1c2VyY29udGVudC5jb20vYS9BQ2c4b2NMZHhZWWFRWVczbjZ1NEd4Qi1rVHpRQm1ZZTBiYXJpdF9xVC1LUVJsdDQwZV9acGdOZHh3PXM5Ni1jIiwiZ2l2ZW5fbmFtZSI6IkJoYXJhdCIsImZhbWlseV9uYW1lIjoia3VtYXdhdCIsImlhdCI6MTczMjM1MTY0NiwiZXhwIjoxNzMyMzU1MjQ2fQ.AWVQmm1rpeF1Wml6L9Hl_k-YaD16R92ykaMo1RIubqZZAPMgFgOTNslYLMjwMQZ1GQ4DZR6BwIN3reHntfOfUUexAVyhLfXe9JJLk59wK5XLWhfhS1T-qWLFZAW2uw6umLsosYfBpsYLPeSK1GLGwMvIp82ObQVuuJfpAAQqC8RzrTXidPkIHae7qYhCwjtw8ltVxPjXDPbtFhivqXsmE3lMwy5_rMeNhLZiwPmAUYkNJUH46RR9jyXyC4CJ2dNJAyhquaxXcwsTyUpWWC2F8v_AuINlehH6D1Yp5w6UtargInypdjgIxdE1DyiM22hg0usdgNV6bC0cG2gOQWXBgg',
    scopes: [
      'openid',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
    ],
    serverAuthCode:
      '4/0AeanS0bbKTHpFOgOnlnAgN1V-uKdirkil-Xn6TAby5ntUEzpxTtkLZD3RIk80blI7TsHnA',
    user: {
      email: 'bharatkumawat8099@gmail.com',
      familyName: 'kumawat',
      givenName: 'Bharat',
      id: '117708496393069217386',
      name: 'Bharat kumawat',
      photo:
        'https://lh3.googleusercontent.com/a/ACg8ocLdxYYaQYW3n6u4GxB-kTzQBmYe0barit_qT-KQRlt40e_ZpgNdxw=s120',
    },
  };

  const dispatch = useDispatch();

  const handleGoogleSignIn = async () => {
    if (!isValid()) return;
    try {
      let userInfo = null;
      if (!demoLogin) {
        if (Platform.OS === 'android') {
          await GoogleSignin.hasPlayServices();
        }
        userInfo = await GoogleSignin.signIn();
      } else {
        userInfo = demoUserInfo;
      }
      // console.log(userInfo);
      if (userInfo) {
        const payload = {
          name: userInfo.user.name,
          token: userInfo.idToken,
          email: userInfo.user.email,
          image: userInfo.user.photo,
          loginType: loginType.value,
        };
        const user = await USER_API.googleLogin(payload);
        if (user.status === 200) {
          dispatch(setUserInfo(user.data));
          await AsyncStorage.setItem('user-token', user.data.token);
          await AsyncStorage.setItem('user-detail', JSON.stringify(user.data));
          dispatch(setToken(user.data.token));
          // if (user.data.loginType == 'Parent') {
          //   navigate(Routes.NewsScreen);
          // } else if (user.data.profileCompleted == 2) {
          //   navigate(Routes.CompleteProfile);
          // }
        }
      }
    } catch (error) {
      console.log(error);
      switch (error.code) {
        case statusCodes.SIGN_IN_CANCELLED:
          alert('sign in cancled');
          break;
        case statusCodes.IN_PROGRESS:
          alert('sign in IN_PROGRESS');
          break;
        case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
          alert('sign in PLAY_SERVICES_NOT_AVAILABLE');
          break;
        default:
          console.log(error);
          alert(JSON.stringify(error));
      }
    }
  };

  return (
    <TouchableOpacity style={styles.gmailButton} onPress={handleGoogleSignIn}>
      {/* <Image
        style={[{width: 24, height: 24}]}
        resizeMode="contain"
        source={logo}
      /> */}
      <TranslatedText
        style={[
          {
            textAlign: 'center',
            color: Color.white,
            fontSize: 14,
            fontFamily: FontFamily.poppinsRegular,
            flexDirection: 'row',
            gap: 8,
            alignItems: 'center',
          },
        ]}
        text={'Continue with Google'}></TranslatedText>
      <FastImage
        source={require('../assets/google_logo.png')} // Your video file path
        style={[{width: 20, height: 20, borderRadius: 100}]}
        controls={true} // Adds video controls
        resizeMode={FastImage.resizeMode.contain}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  gmailButton: {
    width: '80%',
    borderRadius: 24,
    alignItems: 'center',
    backgroundColor: Color.primaryBlue,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    padding: 10,
    alignSelf: 'center',
  },
});

export default GmailButton;
