import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isLiked: false,
    saving: false,
    noInternet: false,
}

export const NewsSlice = createSlice({
    name: 'news',
    initialState,
    reducers: {
        setLike: (state, action) => {
            state.isLiked = action.payload
        }
    }
})

export const { setLike } = NewsSlice.actions;

export default NewsSlice.reducer;