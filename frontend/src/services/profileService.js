import api from './api';

/**
 * Fetches the authenticated user's profile.
 * @returns {Promise} - The axios promise.
 */
const getProfile = () => {
  return api.get('/profile/me');
};

/**
 * Creates or updates the authenticated user's profile.
 * @param {object} profileData - The profile data to update.
 * @returns {Promise} - The axios promise.
 */
const updateProfile = (profileData) => {
  return api.put('/profile/me', profileData);
};

const profileService = {
  getProfile,
  updateProfile,
};

export default profileService;