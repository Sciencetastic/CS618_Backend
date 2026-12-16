export const backendUrl = import.meta.env.DEV
  ? import.meta.env.SSR
    ? 'http://127.0.0.1:3000/api/v1'
    : '/api/v1'
  : import.meta.env.VITE_BACKEND_URL
