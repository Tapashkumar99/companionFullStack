import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    userInfo: {},
    token: '',
    college_name: null,
    degree_name: null,
    all_interest: null,
    branch_name: null,
    year_in: null,
    stream_name: null,
    edu_level: null,
    socketInstance: null,
    notificationBadge: 0,
    tags: [],
}

export const UserSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setUserInfo: (state, action) => {
            state.userInfo = action.payload
        },
        setToken: (state, action) => {
            state.token = action.payload
        },
        setSocketInstance: (state, action) => {
            state.socketInstance = action.payload;
        },
        addUnreadNotification: (state, action) => {
            state.notificationBadge += action.payload;
        },
        resetUnreadNotification: (state, action) => {
            state.notificationBadge = 0;
        },
        setAllTags: (state, action) => {
            state.tags = action.payload;
        }
    }
})

export const { setUserInfo, setToken, setSocketInstance, addUnreadNotification, resetUnreadNotification, setAllTags } = UserSlice.actions;

export default UserSlice.reducer;