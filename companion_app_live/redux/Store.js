import { configureStore } from '@reduxjs/toolkit'
import UserSlice from './Reducers/UserSlice'
import ProfileSlice from './Reducers/ProfileSlice'
import AnimationSlice from './Reducers/AnimationSlice'
import NewsSlice from './Reducers/NewsSlice';
import languageSlice from './Reducers/languageSlice'

export const store = configureStore({
    reducer: {
        user: UserSlice,
        userProfile: ProfileSlice,
        animation: AnimationSlice,
        news: NewsSlice,
        language: languageSlice
    },
})