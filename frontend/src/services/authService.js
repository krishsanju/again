import axios from 'axios';

const API_URL = '/api';

/**
 * Registers a new user.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 * @returns {Promise} - The axios promise.
 */
const register = (email, password) => {
  return axios.post(`${API_URL}/register`, {
    email,
    password,
  });
};

const authService = {
  register,
};

export default authService;