import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation} from '@react-navigation/native';
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Image} from 'react-native';
import {Routes} from '../../Navigation/Routes';
import i18n from '../../helper/i18n';
import {useDispatch, useSelector} from 'react-redux';
import {setLanguage} from '../../../redux/Reducers/languageSlice';

const LanguageSelectionScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const language = useSelector(state => state.language.language);

  const selectLanguage = async language => {
    // Replace with your language change logic
    dispatch(setLanguage(language));
    await AsyncStorage.setItem('language', language);
    i18n.changeLanguage(language);
    navigation.navigate(Routes.Login);
    // Example: Navigate to the next screen
    // navigation.navigate('NextScreen');
  };

  return (
    <View style={styles.container}>
      {/* Logo or Language Icon */}
      <View style={styles.logoContainer}>
        <Image
          source={require('../../assets/language.png')}
          style={{width: 100, height: 100}}
          //   resizeMode={FastImage.resizeMode.contain}
        />
      </View>

      {/* Title */}
      <Text style={styles.title}>Select Language</Text>

      {/* Language Options */}
      <View style={styles.languageContainer}>
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => selectLanguage('en')}>
          <Text style={styles.languageIcon}>A</Text>
          <Text style={styles.languageText}>English</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => selectLanguage('hi')}>
          <Text style={styles.languageIcon}>अ</Text>
          <Text style={styles.languageText}>हिंदी (Hindi)</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Image
          source={require('../../assets/companion_logo.png')}
          style={{width: 200, height: 40, objectFit: 'cover'}}
          //   resizeMode={FastImage.resizeMode.contain}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    position: 'relative',
  },
  logoContainer: {
    marginBottom: 10,
  },
  logoText: {
    fontSize: 60,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 40,
  },
  languageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
  },
  languageButton: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 10,
    width: '45%',
    paddingVertical: 20,
    alignItems: 'center',
  },
  languageIcon: {
    fontSize: 30,
    color: '#0057B8',
    marginBottom: 10,
  },
  languageText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
  },
  footer: {
    position: 'absolute',
    bottom: 50,
  },
  footerText: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default LanguageSelectionScreen;
