import axios from 'axios';

// 개발: Vite 프록시로 '/api' → localhost:5000
// 배포: VITE_API_URL(예: https://앱이름.herokuapp.com) 기준으로 호출
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const instance = axios.create({
  baseURL,
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default instance;
