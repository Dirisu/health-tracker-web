const api = axios.create({

    baseURL: config.apiBaseUrl,

    withCredentials: true,

    timeout: 10000,

    headers: {
        "Content-Type": "application/json"
    }

});

api.interceptors.response.use(

    response => response,

    error => {

        const status = error.response?.status;
        const requestUrl = error.config?.url;

        if (status === 401 &&
            requestUrl !== "/auth/login") {

            authState.user = null;

        }

        return Promise.reject(error);
    }

);