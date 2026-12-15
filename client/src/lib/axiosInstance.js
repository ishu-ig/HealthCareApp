import axios from "axios";

const baseURL =
    process.env.NEXT_PUBLIC_API_URL ||
    `${(process.env.NEXT_PUBLIC_BACKEND_SERVER || 'http://localhost:8000').replace(/\/+$/, '')}/api`;

const api = axios.create({
    baseURL,
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
});

// Attach the token saved by AuthModal to every request
api.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
        const token = localStorage.getItem("token");
        if (token && token !== "null" && token !== "undefined") {
            config.headers.Authorization = token;
        }
    }
    return config;
});

export default api;
