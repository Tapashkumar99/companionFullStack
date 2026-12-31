import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Share} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {useDispatch, useSelector} from 'react-redux';
import {Color} from '../../GlobalStyles';
import {navigate} from '../../services/NavigationService';
import {Routes} from '../../Navigation/Routes';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {setToken, setUserInfo} from '../../../redux/Reducers/UserSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {launchImageLibrary} from 'react-native-image-picker';
import uuid from 'react-native-uuid';
import {uploadImage} from '../../helper/s3Bucket';
import USER_API from '../../services/UserService';
import Entypo from 'react-native-vector-icons/Entypo';
import TranslatedText from '../../components/TranslatedText';

const ProfileScreen = () => {
  const {userInfo, token} = useSelector(state => state.user);
  const dispatch = useDispatch();
  const [imageUri, setImageUri] = useState(null);
  const uniqueId = uuid.v4();

  const handleShare = async () => {
    const imagePath = require('../../assets/logo_full.png'); // Replace with your app image URL
    const appLink = 'https://example.com/app'; // Replace with your app link

    try {
      await Share.share({
        message: `🌟 Discover a world of opportunities with the Companion App! 🌟\n\nStay updated on the latest events, scholarships, and personalized news tailored just for you. Don't miss out on maximizing your potential—install the Companion App today and take your first step towards success! 🚀\n\n👉 [Install here](${appLink})`,
        title: 'Share Companion App',
        url: imagePath, // Add your app image URL here
      });
    } catch (error) {
      console.error('Error sharing the app: ', error);
    }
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
    <View style={styles.menuContainer}>
      <MenuItem
        icon="edit"
        text="Edit Profile"
        press={() => handleNavigate(Routes.EditProfileScreen)}
      />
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
      <MenuItem icon="star" text="Rate This App" press={''} />
      <MenuItem icon="share" text="Share" press={() => handleShare()} />
    </View>
  );
};

const styles = StyleSheet.create({
  menuContainer: {
    flex: 1,
    backgroundColor: Color.colorDimgray,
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
});

export default ProfileScreen;
