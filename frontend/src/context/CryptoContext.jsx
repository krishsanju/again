import React, { createContext, useState, useEffect } from 'react';
import cryptoService from '../services/cryptoService';
import profileService from '../services/profileService';
import { useAuth } from './AuthContext';

export const CryptoContext = createContext();

export const CryptoProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [keyPair, setKeyPair] = useState(null);
  const [status, setStatus] = useState('initializing');

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setStatus('idle');
      setKeyPair(null);
      return;
    }

    const initializeCrypto = async () => {
      setStatus('initializing');
      try {
        const keys = await cryptoService.getOrGenerateKeys();
        setKeyPair(keys);

        // Fetch user profile to check if public key needs to be published
        const { data: profile } = await profileService.getProfile();
        const exportedPublicKey = await cryptoService.exportPublicKey(keys.publicKey);

        if (!profile.public_key || profile.public_key !== exportedPublicKey) {
          console.log('Publishing public key...');
          await profileService.updateProfile({ public_key: exportedPublicKey });
        }
        
        setStatus('ready');
      } catch (error) {
        // Handle 404 if profile doesn't exist yet
        if (error.response && error.response.status === 404) {
          try {
            const keys = await cryptoService.getOrGenerateKeys();
            setKeyPair(keys);
            const exportedPublicKey = await cryptoService.exportPublicKey(keys.publicKey);
            console.log('Profile not found, creating with public key...');
            await profileService.updateProfile({ public_key: exportedPublicKey });
            setStatus('ready');
          } catch (e) {
             console.error('Failed to create profile with public key:', e);
             setStatus('error');
          }
        } else {
          console.error('Crypto initialization failed:', error);
          setStatus('error');
        }
      }
    };

    initializeCrypto();
  }, [isAuthenticated, user]);

  const value = { keyPair, status };

  return (
    <CryptoContext.Provider value={value}>
      {children}
    </CryptoContext.Provider>
  );
};