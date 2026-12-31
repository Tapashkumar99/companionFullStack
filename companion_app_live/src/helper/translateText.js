import i18n from './i18n';
import { TRANSLATOR_API } from '../services/textTranslatorService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const translateText = async (text, targetLanguage) => {
    try {
        targetLanguage = 'hi'
        const localTranslation = i18n.t(text, { lng: targetLanguage, defaultValue: null });
        const existTranslation = i18n.exists(text, { lng: targetLanguage, defaultValue: null });

        if (existTranslation) {
            // If local translation is available and not the same as the input text
            // console.log('Using local translation:', localTranslation);
            return localTranslation;
        }
        const response = await TRANSLATOR_API.translator(text, targetLanguage);
        const translatedText = response.data[0].translations[0].text;

        // Update translations dynamically
        const currentTranslations = i18n.getResourceBundle(targetLanguage, 'translation');


        i18n.addResourceBundle(targetLanguage, 'translation', {
            ...currentTranslations,
            text: translatedText,
        });

        addAndSaveTranslation(targetLanguage, text, translatedText)
        i18n.changeLanguage(targetLanguage);
    } catch (error) {
        console.error('Translation Error:', error);
    }
};

export const saveTranslationToStorage = async (language, translations) => {
    try {
        await AsyncStorage.setItem(language, JSON.stringify(translations));
    } catch (error) {
        console.error('Error saving translation:', error);
    }
};

// Function to load translations from AsyncStorage
export const loadTranslationFromStorage = async (language) => {
    try {
        const storedTranslations = await AsyncStorage.getItem(language);
        if (storedTranslations) {
            return JSON.parse(storedTranslations);
        }
        return null;
    } catch (error) {
        console.error('Error loading translation:', error);
        return null;
    }
};

// Example of adding translations and saving them
export const addAndSaveTranslation = async (language, key, translation) => {
    // Adding translation to i18n
    i18n.addResourceBundle(language, 'translation', { [key]: translation }, true, true);

    // Save the updated translations to AsyncStorage
    const translations = i18n.getResourceBundle(language, 'translation');
    // console.log('alltranslations', translations);

    await saveTranslationToStorage(language, translations);
};

// Load translations on app start
export const loadTranslations = async (language) => {
    const storedTranslations = await loadTranslationFromStorage(language);
    if (storedTranslations) {
        i18n.addResourceBundle(language, 'translation', storedTranslations, true, true);
    }
};
