// frontend/src/services/authService.js

import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const saveAuthData = (data, fallbackUsername = '', fallbackEmail = '') => {
  if (data?.access) {
    localStorage.setItem('access', data.access);
  }

  if (data?.refresh) {
    localStorage.setItem('refresh', data.refresh);
  }

  const username =
    data?.username ||
    data?.user?.username ||
    fallbackUsername ||
    '';

  const email =
    data?.email ||
    data?.user?.email ||
    fallbackEmail ||
    '';

  if (username) {
    localStorage.setItem('username', username);
  }

  if (email) {
    localStorage.setItem('email', email);
  }
};

// Gemini is no longer used in the current HealthMate flow.
// AI plan generation is handled by Puter.js in the frontend pages.
// This function is kept only to avoid breaking old imports if any file still imports it.
export const callGeminiAPI = async () => {
  throw new Error(
    'Gemini API is not used anymore. HealthMate now uses Puter.js for AI generation.'
  );
};

// Function for login
export const loginUser = async (username, password) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/accounts/login/`, {
      username,
      password,
    });

    saveAuthData(response.data, username);

    return response.data;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};

// Function for registration
export const registerUser = async (
  username,
  email,
  password,
  confirm_password
) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/accounts/register/`, {
      username,
      email,
      password,
      confirm_password,
    });

    saveAuthData(response.data, username, email);

    return {
      ...response.data,
      username: response.data?.username || response.data?.user?.username || username,
      email: response.data?.email || response.data?.user?.email || email,
    };
  } catch (error) {
    console.error('Registration failed:', error);
    throw error;
  }
};

// Function for logout
export const logoutUser = () => {
  localStorage.removeItem('access');
  localStorage.removeItem('refresh');
  localStorage.removeItem('username');
  localStorage.removeItem('email');
};