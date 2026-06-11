// api/user.js
import { API } from '../services/api';

export const getProfile = async token => {
  try {
    const res = await API.get('/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  } catch (error) {
    throw error;
  }
};
