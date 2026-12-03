import api from './api';

/**
 * Registers a new user.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 * @returns {Promise} - The axios promise.
 */
const register = (email, password) => {
  return api.post('/register', {
    email,
    password,
  });
};

/**
 * Logs in a user.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 * @returns {Promise} - The axios promise containing the auth token.
 */
const login = (email, password) => {
  return api.post('/login', {
    email,
    password,
  });
};

const authService = {
  register,
  login,
};

export default authService;