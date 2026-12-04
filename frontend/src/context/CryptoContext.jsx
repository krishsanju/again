import React, { createContext, useState, useEffect } from 'react';
import cryptoService from '../services/cryptoService';
import profileService from '../services/profileService';
import chatService from '../services/chatService';
import { useAuth } from './AuthContext';

export const CryptoContext = createContext();

export const CryptoProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [keyPair, setKeyPair] = useState(null);
  const [status, setStatus] = useState('initializing');

  useEffect(() => {
    chatService.clearSharedKeyCache();

    if (!isAuthenticated || !user?.sub) {
      setStatus('idle');
      setKeyPair(null);
      return;
    }

    let cancelled = false;

    const initializeCrypto = async () => {
      setStatus('initializing');
      setKeyPair(null);

      try {
        let profile = null;
        try {
          const { data } = await profileService.getProfile();
          profile = data;
        } catch (error) {
          if (!error.response || error.response.status !== 404) {
            throw error;
          }
        }

        const keys = await cryptoService.getOrGenerateKeys(user.sub, profile?.public_key);
        const exportedPublicKey = await cryptoService.exportPublicKey(keys.publicKey);

        if (!profile?.public_key || profile.public_key !== exportedPublicKey) {
          console.log('Publishing public key...');
          await profileService.updateProfile({ public_key: exportedPublicKey });
        }

        if (!cancelled) {
          setKeyPair(keys);
          setStatus('ready');
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Crypto initialization failed:', error);
          setKeyPair(null);
          setStatus('error');
        }
      }
    };

    initializeCrypto();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.sub]);

  const value = { keyPair, status };

  return (
    <CryptoContext.Provider value={value}>
      {children}
    </CryptoContext.Provider>
  );
};