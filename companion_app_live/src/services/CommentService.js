import axios from 'axios'
import { BACKEND_API } from '@env';

export const COMMENT_API = {
    allComments: async function (token, id, page) {
        return axios.request({
            method: 'get',
            url: `${BACKEND_API}all-comments/${id}/${page}`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },
    addComment: async function (token, payload) {
        return axios.request({
            method: 'post',
            url: `${BACKEND_API}add-comment`,
            data: payload,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },
    deleteComment: function (token, id) {
        return axios.request({
            method: 'delete',
            url: `${BACKEND_API}delete-comment/${id}`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    }
}