import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    name: '',
    mobileNumber: '',
    schoolName: '',
    schoolCity: '',
    studentBelongsTo: '',
    studyingIn: '',
    percentageTenth: '',
    percentageTwelfth: '',
    passingYearTenth: '',
    passingYearTwelfth: '',
    collegeName: '',
    collegeCity: '',
    degreeName: '',
    degreeBranch: '',
    completionYear: '',
    listOfInterest: [],
    gender: '',
    category: '',
    dob: '',
    profileCompleted: 2,
    eduCollegeName: '',
    eduCollegeCity: ''
}

export const ProfileSlice = createSlice({
    name: 'userProfile',
    initialState,
    reducers: {
        setProfileDetails: (state, action) => {
            if (action.payload) {
                state.name = action.payload.name ?? '';
                state.studentBelongsTo = action.payload.studentBelongsTo ?? '';
                state.mobileNumber = action.payload.mobileNumber ?? '';
                state.gender = action.payload.gender ?? '';
                state.category = action.payload.category ?? '';
                state.dob = action.payload.dob ?? '';
            }
        },

        setEducationDetail: (state, action) => {
            if (action.payload) {
                state.schoolName = action.payload.schoolName ?? '';
                state.schoolCity = action.payload.schoolCity ?? '';
                state.studyingIn = action.payload.studyingIn ?? '';
                state.percentageTenth = action.payload.percentageTenth ?? '';
                state.percentageTwelfth = action.payload.percentageTwelfth ?? '';
                state.passingYearTenth = action.payload.passingYearTenth ?? '';
                state.passingYearTwelfth = action.payload.passingYearTwelfth ?? '';
                state.collegeName = action.payload.collegeName ?? '';
                state.collegeCity = action.payload.collegeCity ?? '';
                state.degreeName = action.payload.degreeName ?? '';
                state.degreeBranch = action.payload.degreeBranch ?? '';
                state.completionYear = action.payload.completionYear ?? '';
            }
        },

        setListOfInterest: (state, action) => {
            if (action.payload && action.payload.length > 0) {
                state.listOfInterest = action.payload;
            }
        },

        setEductor: (state, action) => {
            if (action.payload) {
                state.name = action.payload.name ?? '';
                state.mobileNumber = action.payload.mobileNumber ?? '';
                state.gender = action.payload.gender ?? '';
                state.eduCollegeName = action.payload.eduCollegeName ?? '';
                state.eduCollegeCity = action.payload.eduCollegeCity ?? '';
            }
        }
    }
})

export const { setProfileDetails, setListOfInterest, setEducationDetail, setEductor } = ProfileSlice.actions;

export default ProfileSlice.reducer;