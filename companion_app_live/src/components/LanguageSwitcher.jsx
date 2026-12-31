import React, {useEffect, useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Switch} from 'react-native';
import i18n from '../helper/i18n';
import {Color} from '../GlobalStyles';
import TranslatedText from './TranslatedText';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation} from '@react-navigation/native';
import {Routes} from '../Navigation/Routes';
import {useDispatch, useSelector} from 'react-redux';
import {setLanguage} from '../../redux/Reducers/languageSlice';

const LanguageSwitchSettings = () => {
  const dispatch = useDispatch();
  const language = useSelector(state => state.language.language);
  const navigate = useNavigation();

  const toggleLanguage = async () => {
    const newLanguage = language === 'en' ? 'hi' : 'en';
    dispatch(setLanguage(newLanguage));
    await AsyncStorage.setItem('language', newLanguage);
    i18n.changeLanguage(newLanguage);
  };

  return (
    <View style={styles.container}>
      <FontAwesome name="language" size={24} color="gray" />
      {/* <TranslatedText
        style={styles.title}
        text={'Change Language'}></TranslatedText> */}
      <View style={styles.switchContainer}>
        <Text style={styles.label}>English</Text>
        <Switch
          value={language === 'hi'}
          onValueChange={toggleLanguage}
          trackColor={{false: '#ccc', true: '#007BFF'}}
          thumbColor={language === 'hi' ? '#0056b3' : '#f4f3f4'}
        />
        <Text style={styles.label}>हिंदी</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    // backgroundColor: '#f5f5f5',
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 18,
    // fontWeight: 'bold',
    marginBottom: 20,
    color: Color.black,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  label: {
    fontSize: 16,
    color: Color.black,
  },
});

export default LanguageSwitchSettings;
