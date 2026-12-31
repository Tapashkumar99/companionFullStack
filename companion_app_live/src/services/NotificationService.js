import axios from "axios"
import { BACKEND_API } from '@env';

export const NOTIFICATION_API = {
    allNotification: (token, page) => {
        return axios.request({
            method: 'get',
            url: `${BACKEND_API}all-notification/${page}`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    }
}