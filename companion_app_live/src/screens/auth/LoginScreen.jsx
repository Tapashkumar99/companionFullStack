import {
  StyleSheet,
  Text,
  Image,
  View,
  TouchableOpacity,
  useWindowDimensions,
  Alert,
} from 'react-native';
import React, {useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import GmailButton from '../../components/GmailButton';
import BodyText from '../../components/BodyText';
import {Color, FontFamily, FontSize} from '../../GlobalStyles';
import {useSelector} from 'react-redux';
import {navigate} from '../../services/NavigationService';
import {Routes} from '../../Navigation/Routes';
import Carousel from 'react-native-reanimated-carousel';
import FastImage from 'react-native-fast-image';
import TranslatedText from '../../components/TranslatedText';

const LoginScreen = () => {
  const {userInfo, token} = useSelector(state => state.user);
  const userData = useSelector(state => state.profile);
  const {height, width} = useWindowDimensions();
  const [demoLogin, setDemoLogin] = useState(false);
  const [demoCount, setDemoCount] = useState(0);
  const [loginType, setLoginType] = useState({
    label: '',
    name: 'loginType',
    value: '',
    type: 'toggleGroup',
    options: ['Educator', 'Parent', 'Student'],
    isValid: true,
    error: 'Please select Login Type',
  });

  const onChange = (name, value) => {
    // console.log("value", value)
    if (demoCount == 10) {
      Alert.alert("Are you sure you want to login with demo account?", "", [
        {
          text: "Cancel",
          onPress: () => setDemoCount(0),
          style: "cancel"
        },
        { text: "OK", onPress: () => {
          setDemoLogin(true)
        }}
      ]);
    } else {
      setDemoCount(demoCount + 1);
    }
    setLoginType(prev => ({...prev, value: value, isValid: value != ''}));
  };

  const isValidCheck = () => {
    if (loginType.value == '') {
      setLoginType(prev => ({...prev, isValid: loginType.value != ''}));
      return false;
    }
    setLoginType(prev => ({...prev, isValid: loginType.value != ''}));
    return true;
  };

  const logo1 = require('../../assets/login_1.png');
  const logo2 = require('../../assets/login_2.png');
  const logo3 = require('../../assets/login_3.png');

  return (
    <View style={styles.container}>
      {/* Header Image */}
      <View style={{width: width, height: height / 2.2, marginBottom: 8}}>
        <Carousel
          loop
          width={width}
          autoPlay={true}
          data={[logo1, logo2, logo3]}
          scrollAnimationDuration={3000}
          onSnapToItem={index => ''}
          renderItem={({item, index}) => (
            <Image source={item} style={[styles.headerImage]} />
          )}
        />
      </View>

      {/* Title and Subtitle */}
      <TranslatedText
        style={styles.title}
        text={'The Smart Career Guide for Your Journey'}></TranslatedText>
      <TranslatedText
        style={styles.subtitle}
        text={
          'Stay informed, stay ahead, and choose wisely your career with Companion'
        }></TranslatedText>

      {/* parent / student login */}
      <View
        style={{
          flexDirection: 'row',
          gap: 8,
          paddingBottom: 12,
          alignItems: 'center',
        }}>
        {loginType.options.map((ele, idx) => (
          <TouchableOpacity
            onPress={() => onChange('loginType', ele)}
            style={[
              loginType.value == ele
                ? {
                    backgroundColor: Color.primaryBlue,
                  }
                : {backgroundColor: Color.white},
              {
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 50,
                flexDirection: 'row',
                gap: 2,
                alignItems: 'center',
              },
            ]}
            key={idx + 1}>
            {idx + 1 == 1 && (
              <FastImage
                source={
                  loginType.value == ele
                    ? require('../../assets/educator_white.png')
                    : require('../../assets/educator_blue.png')
                }
                style={[{width: 20, height: 20, marginVertical: 4}]}
              />
            )}
            {idx + 1 == 2 && (
              <FastImage
                source={
                  loginType.value == ele
                    ? require('../../assets/parent_logo_white.png')
                    : require('../../assets/parent_logo_blue.png')
                }
                style={[{width: 30, height: 30}]}
              />
            )}
            {idx + 1 == 3 && (
              <FastImage
                source={
                  loginType.value == ele
                    ? require('../../assets/student_logo_white.png')
                    : require('../../assets/student_logo_blue.png')
                }
                style={[{width: 30, height: 30}]}
              />
            )}
            <TranslatedText
              style={[
                loginType.value == ele
                  ? {color: Color.white}
                  : {color: Color.black},
                {fontFamily: FontFamily.poppinsRegular},
              ]}
              text={ele}></TranslatedText>
          </TouchableOpacity>
        ))}
      </View>

      {!loginType.isValid && (
        <View>
          <TranslatedText
            className="text-red-500 text-center py-2"
            text={loginType.error}></TranslatedText>
        </View>
      )}

      {/* Google Sign-In Button */}
      <GmailButton
        loginType={loginType}
        isValid={isValidCheck}
        demoLogin={demoLogin}
      />

      {/* Privacy Policy and Terms */}
      <View style={styles.footer}>
        <TouchableOpacity onPress={() => navigate(Routes.PrivacyPolicyScreen)}>
          <TranslatedText
            style={styles.footerText}
            text={'Privacy Policy'}></TranslatedText>
        </TouchableOpacity>
        <Text style={styles.footerText}>|</Text>
        <TouchableOpacity onPress={() => navigate(Routes.TermsAndCondition)}>
          <TranslatedText
            style={styles.footerText}
            text={'Terms & Conditions'}></TranslatedText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Color.colorDimgray,
    paddingHorizontal: 10,
  },
  headerImage: {
    width: '100%',
    height: '100%',
    marginBottom: 30,
    resizeMode: 'cover',
    borderRadius: 10,
  },
  title: {
    fontSize: FontSize.fs_22,
    width: '90%',
    textAlign: 'center',
    color: Color.black,
    fontFamily: FontFamily.poppinsMedium,
    marginBottom: 20,
  },
  subtitle: {
    fontSize: FontSize.fs_14,
    width: '90%',
    textAlign: 'center',
    color: Color.black,
    marginBottom: 20,
    fontFamily: FontFamily.poppinsRegular,
  },

  footer: {
    marginTop: 20,
    flexDirection: 'row',
    gap: 4,
  },
  footerText: {
    color: Color.black,
    fontSize: FontSize.fs_12,
    textAlign: 'center',
    fontFamily: FontFamily.poppinsRegular,
  },
});
