import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import { CryptoProvider } from './context/CryptoContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CryptoProvider>
          <SocketProvider>
            <App />
          </SocketProvider>
        </CryptoProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);