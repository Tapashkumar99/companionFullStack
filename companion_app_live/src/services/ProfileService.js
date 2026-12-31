import axios from 'axios'
import { BACKEND_API } from '@env';
console.log('BACKsEND', BACKEND_API)

const Profile_API = {
    saveProfile: async function (payload, token) {
        return axios.request({
            method: 'post',
            url: `${BACKEND_API}save-profile`,
            data: payload,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },

    updateProfile: async function (id, payload, token) {
        return axios.request({
            method: 'put',
            url: `${BACKEND_API}update-profile/${id}`,
            data: payload,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },
    getUserProfile: function (id, token) {
        return axios.request({
            method: 'get',
            url: `${BACKEND_API}get-user-detail/${id}`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },
}

export default Profile_API