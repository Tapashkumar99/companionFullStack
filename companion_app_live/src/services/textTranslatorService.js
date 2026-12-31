import axios from 'axios'
import { API_KEY, API_ENDPOINT, LOCATION } from '@env';
import uuid from 'react-native-uuid';


export const TRANSLATOR_API = {
    translator: async function (text, targetLanguage) {

        return axios.request({
            method: 'post',
            baseURL: API_ENDPOINT,
            url: `translate`,
            headers: {
                'Ocp-Apim-Subscription-Key': API_KEY,
                'Ocp-Apim-Subscription-Region': LOCATION,
                'Content-Type': 'application/json',
                'X-ClientTraceId': uuid.v4(),
            },
            params: {
                'api-version': '3.0',
                'from': 'en', // Source language (English)
                'to': targetLanguage, // Target language (e.g., Hindi)
            },
            data: [
                {
                    text: text, // The text to be translated
                },
            ],
            responseType: 'json',
        });
    },
}