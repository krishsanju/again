import React, { useState, useContext } from 'react';
import { SocketContext } from '../context/SocketContext';
import { useCrypto } from '../hooks/useCrypto';
import chatService from '../services/chatService';
import cryptoService from '../services/cryptoService';
import './MessageInput.css';

function MessageInput({ receiverId, room, onMessageSent }) {
  const [message, setMessage] = useState('');
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);
  const { socket } = useContext(SocketContext);
  const { keyPair } = useCrypto();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || !socket || !receiverId || !keyPair || sending) return;

    setSendError('');
    setSending(true);

    try {
      const sharedKey = await chatService.getSharedKey(keyPair.privateKey, receiverId);
      if (!sharedKey) {
        setSendError(
          'Unable to start encrypted chat — this colleague has not published an encryption key yet.'
        );
        return;
      }

      const encryptedMessage = await cryptoService.encryptMessage(sharedKey, message);

      const sentMessageData = {
        room,
        receiverId,
        message: encryptedMessage,
      };

      socket.emit('sendMessage', sentMessageData);
      onMessageSent(message);
      setMessage('');
    } catch (error) {
      console.error('Failed to send encrypted message:', error);
      setSendError('Could not encrypt and send your message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="message-input-wrapper">
      {sendError && (
        <div className="message-input-error" role="alert">
          {sendError}
        </div>
      )}
      <form className="message-input-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="message-input-field"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={keyPair ? 'Write an encrypted message...' : 'Initializing encryption keys...'}
          autoComplete="off"
          disabled={!keyPair || sending}
        />
        <button
          type="submit"
          className="message-send-button"
          disabled={!keyPair || !message.trim() || sending}
          aria-label="Send message"
        >
          <span>Send</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </form>
    </div>
  );
}

export default MessageInput;
