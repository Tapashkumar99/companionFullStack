import { createSlice } from '@reduxjs/toolkit';
import i18n from '../../src/helper/i18n';

const initialState = {
    language: 'en', // Default language
};

const languageSlice = createSlice({
    name: 'language',
    initialState,
    reducers: {
        setLanguage: (state, action) => {
            const lang = action.payload;
            state.language = lang;
            i18n.changeLanguage(lang); // Update i18n language
        },
    },
});

export const { setLanguage } = languageSlice.actions;
export default languageSlice.reducer;