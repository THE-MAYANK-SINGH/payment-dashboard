import axios from 'axios';

// 🔁 Change this to your computer’s IP for real device testing
const BASE_URL = 'https://payment-backend-production-22f3.up.railway.app';

export const api = axios.create({
  baseURL: BASE_URL,
});
