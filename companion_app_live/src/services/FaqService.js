import axios from 'axios'
import { BACKEND_API } from '@env';


const FAQ_API = {
    askQuestion: async function (token, payload) {
        return axios.request({
            method: 'post',
            url: `${BACKEND_API}ask-question`,
            data: payload,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },
    replyQuestion: async function (token, payload) {
        return axios.request({
            method: 'post',
            url: `${BACKEND_API}reply-question`,
            data: payload,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },
    getAllQuestion: async function (token) {
        return axios.request({
            method: 'get',
            url: `${BACKEND_API}get-all-question`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },
    replyLikes: async function (token, payload) {
        return axios.request({
            method: 'post',
            url: `${BACKEND_API}reply-likes`,
            data: payload,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },
    getQuestion: (token, payload) => {
        return axios.request({
            method: 'post',
            url: `${BACKEND_API}get-question`,
            data: payload,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    }
}

export default FAQ_API;