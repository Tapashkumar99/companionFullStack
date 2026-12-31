// CustomText.js
import React from 'react';
import {Text, StyleSheet} from 'react-native';
import {Color, FontFamily} from '../GlobalStyles';

const BodyText = ({style, ...props}) => {
  return <TranslatedText style={[styles.text, style]} {...props} />;
};

const styles = StyleSheet.create({
  text: {
    fontFamily: FontFamily.body, // Set your default font family
    fontSize: 16, // Set a default font size (optional)
    color: Color.project11, // Set a default text color (optional)
  },
});

export default BodyText;
