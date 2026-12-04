import api from './api';
import cryptoService from './cryptoService';
import profileService from './profileService';

const sharedKeyCache = new Map();
const pendingSharedKeyRequests = new Map();

const getCacheKey = (ownUserId, otherUserId) => `${ownUserId || 'anon'}:${otherUserId}`;

const clearSharedKeyCache = () => {
  sharedKeyCache.clear();
  pendingSharedKeyRequests.clear();
};

const invalidateSharedKey = (otherUserId, ownUserId = '') => {
  sharedKeyCache.delete(getCacheKey(ownUserId, otherUserId));
};

const getSharedKey = async (
  ownPrivateKey,
  otherUserId,
  { forceRefresh = false, ownUserId = '' } = {}
) => {
  if (!ownPrivateKey || !otherUserId) {
    return null;
  }

  const cacheKey = getCacheKey(ownUserId, otherUserId);
  if (forceRefresh) {
    sharedKeyCache.delete(cacheKey);
  } else if (sharedKeyCache.has(cacheKey)) {
    return sharedKeyCache.get(cacheKey);
  }

  if (pendingSharedKeyRequests.has(cacheKey)) {
    return pendingSharedKeyRequests.get(cacheKey);
  }

  const requestPromise = (async () => {
    try {
      const { data: peerProfile } = await profileService.getProfileByUserId(otherUserId);
      if (!peerProfile.public_key) {
        throw new Error(`User ${otherUserId} has no public key.`);
      }

      const peerPublicKey = await cryptoService.importPublicKey(peerProfile.public_key);
      if (!peerPublicKey) {
        throw new Error(`Could not import public key for user ${otherUserId}.`);
      }

      const sharedKey = await cryptoService.deriveSharedSecret(ownPrivateKey, peerPublicKey);
      sharedKeyCache.set(cacheKey, sharedKey);
      return sharedKey;
    } catch (error) {
      console.error('Failed to derive shared key:', error);
      return null;
    } finally {
      pendingSharedKeyRequests.delete(cacheKey);
    }
  })();

  pendingSharedKeyRequests.set(cacheKey, requestPromise);
  return requestPromise;
};

const getChatHistory = async (userId) => {
  return api.get(`/chats/${userId}`);
};

const chatService = {
  getChatHistory,
  getSharedKey,
  invalidateSharedKey,
  clearSharedKeyCache,
};

export default chatService;