import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    loading: false,
    saving: false,
    noInternet: false,
}

export const AnimationSlice = createSlice({
    name: 'animation',
    initialState,
    reducers: {
        setIsLoading: (state, action) => {
            state.loading = action.payload;
        },
        setIsSaving: (state, action) => {
            state.saving = action.payload
        },
        setIsInternet: (state, action) => {
            state.noInternet = action.payload;
        },

    }
})

export const { setIsInternet, setIsLoading, setIsSaving } = AnimationSlice.actions;

export default AnimationSlice.reducer;