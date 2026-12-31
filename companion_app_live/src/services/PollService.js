import axios from 'axios'
import { BACKEND_API } from '@env';


const POLL_API = {
    getAllPoll: async function (token) {
        return axios.request({
            method: 'get',
            url: `${BACKEND_API}all-polls`,
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
    },
}

export default POLL_API 