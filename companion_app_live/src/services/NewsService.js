import axios from 'axios'
import { BACKEND_API } from '@env';

// console.log('BACKEND_API', process.env)

const NEWS_API = {
    getAllNews: async function (token, payload) {
        return axios.request({
            method: 'post',
            url: `${BACKEND_API}all-news`,
            data: payload,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },

    saveLikedNews: async function (token, payload) {
        return axios.request({
            method: 'put',
            url: `${BACKEND_API}liked-news/${payload}`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },

    saveComments: async function (token, payload) {
        return axios.request({
            method: 'post',
            url: `${BACKEND_API}save-comment`,
            data: payload,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },

    getTags: async (token, page) => {
        return axios.request({
            method: 'get',
            url: `${BACKEND_API}get-tags/${page}`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },

    bookmarkNews: async (token, id) => {
        return axios.request({
            method: 'put',
            url: `${BACKEND_API}bookmark-news/${id}`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },

    allBookmarkedNews: async (page, token) => {
        return axios.request({
            method: 'get',
            url: `${BACKEND_API}all-bookmark-news/${page}`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },

    getSingleNews: async (token, id) => {
        return axios.request({
            method: 'get',
            url: `${BACKEND_API}single-news/${id}`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    }
}

export default NEWS_API