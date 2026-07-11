import axios from 'axios';
// import { Platform } from 'react-native';

// // Platform-specific API base URLs
// const getBaseURL = () => {
//   if (Platform.OS === 'android') {
//     return 'http://10.0.2.2:5000/api'; // Android emulator
//   } else if (Platform.OS === 'ios') {
//     return 'http://127.0.0.1:5000/api'; // iOS simulator
//   }
//   return 'http://localhost:5000/api'; // Fallback
// };

export const API = axios.create({
  baseURL: 'https://finwallet-backend.onrender.com/api',
});
