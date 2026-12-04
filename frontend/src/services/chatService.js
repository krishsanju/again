import api from './api';
import cryptoService from './cryptoService';
import profileService from './profileService';

const sharedKeyCache = new Map();

const getSharedKey = async (ownPrivateKey, otherUserId) => {
  if (sharedKeyCache.has(otherUserId)) {
    return sharedKeyCache.get(otherUserId);
  }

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
    sharedKeyCache.set(otherUserId, sharedKey);
    return sharedKey;
  } catch (error) {
    console.error('Failed to derive shared key:', error);
    return null;
  }
};

const getChatHistory = async (userId) => {
  return api.get(`/chats/${userId}`);
};

const chatService = {
  getChatHistory,
  getSharedKey,
};

export default chatService;