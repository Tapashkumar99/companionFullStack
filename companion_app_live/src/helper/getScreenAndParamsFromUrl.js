export const getScreenAndParamsFromUrl = (url) => {
    try {
        // Split the URL to separate the path and query string
        const [baseUrl, queryString] = url.split('?'); // Split at '?'

        // Extract the screen name from the path
        const pathParts = baseUrl.split('/'); // Split at '/'
        const screenName = pathParts[pathParts.length - 1]; // Last part is the screen name

        // Parse the query string into a params object
        const params = {};
        if (queryString) {
            queryString.split('&').forEach((param) => {
                const [key, value] = param.split('=');
                params[key] = decodeURIComponent(value);
            });
        }

        return { screenName, params };
    } catch (error) {
        console.error('Error parsing URL:', error);
        return null;
    }
};
