import React, { useState, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import { useCrypto } from '../hooks/useCrypto';
import chatService from '../services/chatService';
import cryptoService from '../services/cryptoService';
import './MessageInput.css';

function MessageInput({ receiverId, room, onMessageSent }) {
  const [message, setMessage] = useState('');
  const { socket } = useContext(SocketContext);
  const { keyPair } = useCrypto();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || !socket || !receiverId || !keyPair) return;

    try {
      // 1. Get shared key
      const sharedKey = await chatService.getSharedKey(keyPair.privateKey, receiverId);
      if (!sharedKey) {
        alert("Could not establish a secure connection with this user. They may not have published their encryption key.");
        return;
      }

      // 2. Encrypt message
      const encryptedMessage = await cryptoService.encryptMessage(sharedKey, message);

      const sentMessageData = {
        room,
        receiverId,
        message: encryptedMessage,
      };

      // 3. Send encrypted message
      socket.emit('sendMessage', sentMessageData);
      
      // 4. Optimistically update UI with the plaintext message
      onMessageSent(message);

      setMessage('');
    } catch (error) {
      console.error("Failed to send encrypted message:", error);
      alert("An error occurred while encrypting your message. Please try again.");
    }
  };

  return (
    <form className="message-input-form" onSubmit={handleSubmit}>
      <input
        type="text"
        className="message-input-field"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message..."
        autoComplete="off"
        disabled={!keyPair}
      />
      <button type="submit" className="message-send-button" disabled={!keyPair}>
        Send
      </button>
    </form>
  );
}

export default MessageInput;