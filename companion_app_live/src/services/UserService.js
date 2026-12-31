import axios from 'axios'
import { BACKEND_API } from '@env';
// console.log('BACKEND_API', process.env)

const USER_API = {
    googleLogin: function (payload) {
        // console.log('payload', BACKEND_API)
        return axios.request({
            method: 'post',
            url: `${BACKEND_API}user-google-login`,
            data: payload
        })
    },
    login: function (payload) {
        // console.log('payload', BACKEND_API)

        return axios.request({
            method: 'post',
            url: `${BACKEND_API}user-login`,
            data: payload
        })
    },
    signUp: function (payload) {
        return axios.request({
            method: 'post',
            url: `${BACKEND_API}user-signup`,
            data: payload
        })
    },

    updateImage: function (payload, token, id) {
        return axios.request({
            method: 'put',
            url: `${BACKEND_API}update-image/${id}`,
            data: payload,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },

}

export default USER_API