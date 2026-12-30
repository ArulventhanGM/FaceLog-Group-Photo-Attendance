const localApiUrl = 'http://localhost:5000';
const deployedApiUrl = 'https://arulventhangm-attendance-backend.hf.space';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? localApiUrl : deployedApiUrl)
).replace(/\/+$/, '');

export const apiUrl = (path) => `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
