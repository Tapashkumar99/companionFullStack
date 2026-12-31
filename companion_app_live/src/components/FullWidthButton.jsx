import {View, Text, TouchableOpacity} from 'react-native';
import React from 'react';
import {Color, FontFamily} from '../GlobalStyles';
import {translateText} from '../helper/translateText';
import TranslatedText from './TranslatedText';

const FullWidthButton = ({title, onPress}) => {
  return (
    <TouchableOpacity
      style={{
        backgroundColor: Color.primaryBlue,
        padding: 14,
        borderRadius: 33,
      }}
      onPress={onPress}>
      <TranslatedText
        style={{
          textAlign: 'center',
          color: Color.white,
          fontFamily: FontFamily.poppinsMedium,
        }}
        text={title}></TranslatedText>
    </TouchableOpacity>
  );
};

export default FullWidthButton;
