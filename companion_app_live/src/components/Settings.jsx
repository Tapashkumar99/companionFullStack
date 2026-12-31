import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {useDispatch, useSelector} from 'react-redux';
import {Color, FontFamily, FontSize} from '../GlobalStyles';
import {navigate} from '../services/NavigationService';
import {Routes} from '../Navigation/Routes';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {setToken, setUserInfo} from '../../redux/Reducers/UserSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {launchImageLibrary} from 'react-native-image-picker';
import uuid from 'react-native-uuid';
import {uploadImage} from '../helper/s3Bucket';
import USER_API from '../services/UserService';
import Entypo from 'react-native-vector-icons/Entypo';
import RNFetchBlob from 'rn-fetch-blob';
import Share from 'react-native-share';
import {Linking} from 'react-native';
import TranslatedText from './TranslatedText';
import LanguageSwitchSettings from './LanguageSwitcher';

const Settings = () => {
  const {userInfo, token} = useSelector(state => state.user);
  const dispatch = useDispatch();
  const [imageUri, setImageUri] = useState(null);
  const uniqueId = uuid.v4();

  const handleShare = async () => {
    let imagePath = null;
    let appLink = '';
    RNFetchBlob.config({
      fileCache: true,
    })
      .fetch(
        'GET',
        `https://companion-7656.s3.ap-south-1.amazonaws.com/news_logo+(Custom).png`,
      )
      // the image is now dowloaded to device's storage
      .then(resp => {
        // the image path you can use it directly with Image component
        imagePath = resp.path();
        return resp.readFile('base64');
      })
      .then(async base64Data => {
        var base64Data = `data:image/png;base64,` + base64Data;
        appLink =
          Platform.OS === 'android'
            ? 'https://play.google.com/store/apps/details?id=com.companion_app_a' // Replace with your Android app's link
            : 'https://apps.apple.com/in/app/companion-app/id6738088705';
        // here's base64 encoded image
        const shareOptions = {
          title:
            'Confused about your career? Let Companion guide you. Download now!',
          message: `${'To get latest updated personalize educational news '}\n\n👉 Download from here: ${appLink}`, // Awareness + News title + Link
          url: base64Data, // S3 image URL
        };
        try {
          await Share.open(shareOptions);
        } catch (error) {
          console.log(error);
          // Alert.alert('Error', 'Could not share the app.');
        }

        // remove the file from storage
        // return fs.unlink(imagePath);
      })
      .catch(err => {
        // Alert.alert('Error', 'Could not share the app.');
        console.error('Error sharing news:', err);
      });
  };

  const handleRate = () => {
    const openAppRating = () => {
      // App store URLs
      const androidPackageName = 'com.companion_app_a'; // Get this from your build.gradle
      const iOSAppId = '6738088705'; // Get this from App Store Connect

      if (Platform.OS === 'android') {
        // Try to open in Play Store app first
        Linking.openURL(`market://details?id=${androidPackageName}`).catch(
          () => {
            // If Play Store app is not installed, open in browser
            Linking.openURL(
              `https://play.google.com/store/apps/details?id=${androidPackageName}`,
            );
          },
        );
      } else if (Platform.OS === 'ios') {
        // For iOS 13+ use modern URL scheme
        Linking.openURL(
          `itms-apps://apps.apple.com/app/id${iOSAppId}?action=write-review`,
        ).catch(() => {
          // Fallback URL
          Linking.openURL(
            `https://apps.apple.com/app/id${iOSAppId}?action=write-review`,
          );
        });
      }
    };

    openAppRating();
  };

  const pickImage = async () => {
    const options = {
      mediaType: 'photo',
      includeBase64: true,
    };

    launchImageLibrary(options, async response => {
      if (response.assets) {
        const key = `profile/${uniqueId}.${
          response.assets[0].fileName.split('.').reverse()[0]
        }`;
        const contentType = response.assets[0].type;
        const uploadImg = await uploadImage(
          response.assets[0].uri,
          key,
          contentType,
        );
        const payload = {key: uploadImg};
        try {
          const res = await USER_API.updateImage(payload, token, userInfo._id);
          if (res.status === 200) {
            dispatch(setUserInfo(res.data));
            await AsyncStorage.setItem('user-token', res.data.token);
            await AsyncStorage.setItem('user-detail', JSON.stringify(res.data));
            dispatch(setToken(res.data.token));
          }
          setImageUri(uploadImg);
        } catch (error) {
          console.log(error);
        }
      }
    });
  };

  const handleLogout = async () => {
    try {
      await GoogleSignin.revokeAccess(); // Revokes access, recommended to call before signing out
      await GoogleSignin.signOut(); // Sign out from Google
      dispatch(setToken(''));
      dispatch(setUserInfo({}));
      await AsyncStorage.removeItem('user-token');
      await AsyncStorage.removeItem('user-detail');
      console.log('User signed out');
    } catch (error) {
      console.error(error);
    }
  };

  const handleNavigate = ele => {
    navigate(ele);
  };

  const MenuItem = ({icon, text, press}) => (
    <TouchableOpacity style={styles.menuItem} onPress={press}>
      <MaterialIcons name={icon} size={24} color="gray" />
      <TranslatedText style={styles.menuText} text={text}></TranslatedText>
      <Entypo name="chevron-right" size={24} color="gray" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.menuContainer}>
        {userInfo.loginType !== 'Parent' && (
          <MenuItem
            icon="edit"
            text="Edit Profile"
            press={() => handleNavigate(Routes.EditProfileScreen)}
          />
        )}
        <LanguageSwitchSettings />
        <MenuItem
          icon="gavel"
          text="Terms & Conditions"
          press={() => handleNavigate(Routes.TermsAndCondition)}
        />
        <MenuItem
          icon="lock"
          text="Privacy Policy"
          press={() => handleNavigate(Routes.PrivacyPolicyScreen)}
        />
        <MenuItem icon="star" text="Rate This App" press={handleRate} />
        <MenuItem icon="share" text="Share" press={() => handleShare()} />
      </View>
      <TouchableOpacity style={styles.btnBlue} onPress={handleLogout}>
        <TranslatedText
          style={{
            color: Color.white,
            fontFamily: FontFamily.poppinsRegular,
            fontSize: 17,
          }}
          text={'Logout'}></TranslatedText>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Color.colorDimgray,
    gap: 24,
  },
  menuContainer: {
    marginTop: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuText: {
    fontSize: 16,
    marginLeft: 10,
    flex: 1,
    color: Color.black,
  },
  btnBlue: {
    backgroundColor: Color.primaryBlue,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
    paddingVertical: 8,
  },
});

export default Settings;
