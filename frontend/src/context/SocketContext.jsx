import React, { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

export const SocketContext = createContext();

export const useSocket = () => {
  return useContext(SocketContext);
};

const getSocketUrl = () => {
  const configuredUrl = import.meta.env.VITE_API_URL;
  if (!configuredUrl) return undefined;

  if (typeof window !== 'undefined') {
    const pageHost = window.location.hostname;
    const isPageLocal = pageHost === 'localhost' || pageHost === '127.0.0.1';
    try {
      const configuredHost = new URL(configuredUrl).hostname;
      const isConfiguredLocal =
        configuredHost === 'localhost' || configuredHost === '127.0.0.1';
      // When accessed from another host/device, use same-origin (/socket.io proxy) instead of localhost.
      if (!isPageLocal && isConfiguredLocal) {
        return undefined;
      }
    } catch {
      return undefined;
    }
  }

  return configuredUrl;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { isAuthenticated, token } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setSocket(null);
      setIsConnected(false);
      return;
    }

    const newSocket = io(getSocketUrl(), {
      auth: {
        token,
      },
    });

    const handleConnect = () => {
      console.log('WebSocket connected:', newSocket.id);
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    };

    const handleConnectError = (err) => {
      console.error('WebSocket connection error:', err.message);
      setIsConnected(false);
    };

    newSocket.on('connect', handleConnect);
    newSocket.on('disconnect', handleDisconnect);
    newSocket.on('connect_error', handleConnectError);

    setSocket(newSocket);
    setIsConnected(newSocket.connected);

    return () => {
      newSocket.off('connect', handleConnect);
      newSocket.off('disconnect', handleDisconnect);
      newSocket.off('connect_error', handleConnectError);
      newSocket.disconnect();
      setSocket(null);
      setIsConnected(false);
    };
  }, [isAuthenticated, token]);

  const value = {
    socket,
    isConnected,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};