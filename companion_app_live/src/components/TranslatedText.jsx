import {View, Text} from 'react-native';
import React, {useEffect} from 'react';
import i18n from '../helper/i18n';
import {translateText} from '../helper/translateText';
import {useSelector} from 'react-redux';

const TranslatedText = ({style, text, numberOfLines, extraText}) => {
  const language = useSelector(state => state.language.language);

  const getTranslatedText = async () => {
    if (language == 'hi') {
      const response = await translateText(text, language);
    }
  };

  useEffect(() => {
    getTranslatedText();
  }, [language]);

  return (
    <Text style={style} numberOfLines={numberOfLines}>
      {language == 'hi' ? i18n.t(text) : text}
      {extraText}
    </Text>
  );
};

export default TranslatedText;
